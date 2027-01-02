// One JSON response per invocation. No dependency bootstrap, database client,
// network requests or writes during discovery or .rayconfig parsing.
import { spawnSync } from "node:child_process";
import {
  closeSync, constants, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync,
  readdirSync, realpathSync, renameSync, rmSync, writeFileSync,
} from "node:fs";
import { homedir, userInfo } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureRuntime } from "./bootstrap.mjs";

const env = process.env;
const home = resolve(env.HOME || homedir());
const source = resolve(env.ICHORCAST_RAYCAST_HOME || home);
const target = resolve(env.ICHORCAST_HOME || join(home, ".ichorcast"));
const config = join(source, ".config/raycast");
const support = join(source, "Library/Application Support/com.raycast.macos");
const prefs = join(source, "Library/Preferences");
const apps = env.ICHORCAST_RAYCAST_APP
  ? [resolve(env.ICHORCAST_RAYCAST_APP)] : [join(source, "Applications/Raycast.app")];
if (process.platform === "darwin" && !env.ICHORCAST_RAYCAST_HOME && !env.ICHORCAST_RAYCAST_APP
    && home === userInfo().homedir) apps.unshift("/Applications/Raycast.app");
const scriptRoots = [join(config, "scripts"), join(source, "Documents/Raycast Scripts")];
const installer = fileURLToPath(new URL("./installer.mjs", import.meta.url));

const unique = values => [...new Set(values.filter(Boolean))];
const validName = name => typeof name === "string" && /^[a-z0-9_-][a-z0-9_.-]{0,199}$/i.test(name)
  && !name.endsWith(".");
const text = (...values) => values.find(value => typeof value === "string" && value.trim()) || "";
const list = value => Array.isArray(value) ? value : [];
const record = value => value && typeof value === "object" && !Array.isArray(value);
const stat = path => lstatSync(path, { throwIfNoEntry: false });
// A denied Documents permission, for example, should not hide readable
// preferences. Destination checks below use stat directly and fail closed.
function probe(path) {
  try { return stat(path); } catch { return undefined; }
}
const folder = path => probe(path)?.isDirectory();
const file = path => probe(path)?.isFile();

function entries(path) {
  try {
    if (folder(path)) return readdirSync(path).filter(n => !n.startsWith(".") && n !== "node_modules").sort();
  } catch { /* an unavailable directory does not prevent scanning the others */ }
  return [];
}

function header(path, length) {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const bytes = Buffer.alloc(length);
    return bytes.subarray(0, readSync(fd, bytes, 0, length, 0));
  } finally { closeSync(fd); }
}

function encryptedDbCount() {
  let count = 0;
  for (const name of entries(support)) {
    if (!name.endsWith(".db")) continue;
    const path = join(support, name);
    try {
      if (!file(path)) continue;
      // This is the only database read. Never open SQLite or request a key.
      const bytes = header(path, 16);
      if (bytes.length === 16 && !bytes.equals(Buffer.from("SQLite format 3\0"))) count++;
    } catch { /* unreadable files cannot be classified */ }
  }
  return count;
}

// Select only these top-level scalar values. Extension identifiers live in
// *key names*. Ignore their values, opaque data, dates and nested dictionaries.
const prefKeys = new Set(["raycastPreferredWindowMode", "raycastShouldFollowSystemAppearance",
  "raycastAppearance", "raycastUITheme", "clipboardHistory_selectedContentTypeFilter", "store_everInstalled"]);
const installedKey = "store_everInstalled";

function plist(path, info = false) {
  const values = {}, slugs = new Set();
  function wanted(key) {
    if (info) return key === "CFBundleShortVersionString";
    const match = /^command-extension_([\w-]+)\./.exec(key)
      || /^NSStatusItem Preferred Position extension_([a-z\d-]+)_/i.exec(key);
    if (match && slug(match[1])) slugs.add(slug(match[1]));
    return prefKeys.has(key);
  }
  const buf = readFileSync(path);
  if (buf.toString("ascii", 0, 8) === "bplist00") {
    binaryPlist(buf, wanted, values);
  } else {
    xmlPlist(buf.toString("utf8"), wanted, values);
  }
  return { values, slugs };
}

// Read the root dictionary's object references directly. This also works on
// Linux and Windows when inspecting a moved macOS installation. Do not walk
// referenced subtrees or deserialize the UUIDs in store_everInstalled.
function binaryPlist(buf, wanted, values) {
  const trailer = buf.length - 32;
  function uint(pos, width) {
    if (width === 8) return Number(buf.readBigUInt64BE(pos));
    return buf.readUIntBE(pos, width);
  }
  const offSize = buf[trailer + 6], refSize = buf[trailer + 7];
  const count = uint(trailer + 8, 8), root = uint(trailer + 16, 8), table = uint(trailer + 24, 8);
  if (!offSize || !refSize || table + count * offSize > trailer) throw new Error();
  function object(id) {
    if (id >= count) throw new Error();
    let pos = uint(table + id * offSize, offSize);
    if (pos >= table) throw new Error();
    const marker = buf[pos++], type = marker >> 4;
    let size = marker & 15;
    if (size === 15) {
      const width = 2 ** (buf[pos++] & 15);
      size = uint(pos, width);
      pos += width;
    }
    if (size > buf.length) throw new Error();
    return { type, pos, size };
  }
  function scalar({ type, pos, size }) {
    if (type === 0 && (size === 8 || size === 9)) return size === 9;
    if (type === 1) return uint(pos, 2 ** size);
    if (type === 5) return buf.toString("ascii", pos, pos + size);
    if (type === 6) return Buffer.from(buf.subarray(pos, pos + 2 * size)).swap16().toString("utf16le");
  }
  const { type, pos, size } = object(root);
  if (type !== 13 || pos + size * 2 * refSize > table) throw new Error();
  for (let i = 0; i < size; i++) {
    const key = scalar(object(uint(pos + i * refSize, refSize)));
    if (!wanted(key)) continue;
    const val = object(uint(pos + (size + i) * refSize, refSize));
    values[key] = key === installedKey ? (val.type === 10 ? val.size : 0) : scalar(val);
  }
}

function xmlPlist(xml, wanted, values) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  const tags = /<!--[\s\S]*?-->|<(\/?)(dict|array|key|string|integer|true|false|data|date|real)\s*(\/?)>/g;
  let depth = 0, key = "", counting = false, found = false;
  for (const match of xml.matchAll(tags)) {
    const [, closing, tag, empty] = match;
    if (!tag) continue;
    const container = tag === "dict" || tag === "array";
    if (!closing && !depth && tag === "dict") found = true;
    if (closing) {
      if (container && --depth === 1) counting = false;
      continue;
    }
    if (depth === 2 && counting && tag === "string") values[installedKey]++;
    if (depth === 1) {
      function content() {
        if (empty) return "";
        const start = match.index + match[0].length;
        return xml.slice(start, xml.indexOf("<", start)).replace(/&(amp|lt|gt|quot|apos);/g, (_, s) => entities[s]);
      }
      if (tag === "key") {
        const name = content();
        key = wanted(name) ? name : "";
      } else if (key) {
        if (key === installedKey) {
          values[key] = 0;
          counting = tag === "array" && !empty;
        } else if (tag === "string" || tag === "integer") values[key] = content();
        else if (tag === "true" || tag === "false") values[key] = tag === "true";
        key = "";
      }
    }
    if (container && !empty) depth++;
  }
  if (!found || depth) throw new Error();
}

function normalizePrefs(input) {
  const result = {};
  const compact = input.windowMode ?? input.compact ?? input.raycastPreferredWindowMode;
  if ([true, 1, "1", "compact", "true"].includes(compact)) result.compact = true;
  if ([false, 0, "0", "default", "false"].includes(compact)) result.compact = false;
  const follow = input.followSystemAppearance ?? input.raycastShouldFollowSystemAppearance;
  if ([true, false, 0, 1, "0", "1", "true", "false"].includes(follow)) {
    result.followSystemAppearance = [true, 1, "1", "true"].includes(follow);
  }
  for (const [key, value] of [
    ["appearance", input.appearance ?? input.raycastAppearance],
    ["theme", input.theme ?? input.raycastUITheme],
    ["clipboardFilter", input.clipboardFilter ?? input.clipboardHistory_selectedContentTypeFilter],
    ["baseCurrency", input.baseCurrency ?? input.fxBase],
  ]) {
    if ((typeof value === "string" || typeof value === "number") && /^[\p{L}\d _.-]{1,80}$/u.test(value)) {
      result[key] = String(value);
    }
  }
  if (Array.isArray(input.clipboardExcludedApps) || Array.isArray(input.excludedApplications)) {
    const excluded = [...list(input.clipboardExcludedApps), ...list(input.excludedApplications)];
    result.clipboardExcludedApps = unique(excluded.map(a => text(a, a?.bundleIdentifier, a?.name, a?.bundleId)));
  }
  return result;
}

function readPreferences() {
  const plistPaths = [], slugs = new Set(), values = {};
  // When keys overlap, the current app's preferences win.
  for (const name of ["com.raycast.macos.v1.plist", "com.raycast.macos.plist"]) {
    const path = join(prefs, name);
    try {
      if (!file(path)) continue;
      const data = plist(path);
      Object.assign(values, data.values);
      for (const slug of data.slugs) slugs.add(slug);
      plistPaths.push(path);
    } catch { /* skip malformed or inaccessible plists, without echoing their contents */ }
  }
  return { plistPaths, preferences: normalizePrefs(values), everInstalledCount: values[installedKey] || 0,
    discoveredStoreSlugs: [...slugs].sort() };
}

const encryptedMessage = "This .rayconfig file is password-encrypted. Please export an unencrypted .rayconfig in Raycast → Export Settings & Data.";
class MigrationError extends Error {}

function slug(value) {
  const name = text(value, value?.slug, value?.name, value?.title).trim().replace(/ +/g, "-").toLowerCase();
  return validName(name) && !name.startsWith("-") ? name : "";
}

function aliasesFrom(value) {
  const out = [];
  const add = (alias, command) => {
    if (alias && command) out.push({ alias, command });
  };
  if (record(value) || Array.isArray(value)) {
    for (const [key, item] of Object.entries(value)) {
      const id = Array.isArray(value) ? "" : key;
      if (typeof item === "string") {
        add(id, item);
      } else if (record(item)) {
        add(text(item.alias), id || text(item.command, item.target, item.name, item.commandName, item.title, item.id));
      }
    }
  }
  return out;
}

function parseRayconfig(path) {
  if (!file(path) || !/\.(?:rayconfig|json)$/i.test(path)) throw new MigrationError("Select a .rayconfig export file.");
  let json;
  try { json = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(path)).trimStart(); }
  catch (e) {
    if (e instanceof TypeError) throw new MigrationError(encryptedMessage);
    throw e;
  }
  if (!(json.startsWith("{") || json.startsWith("[")) || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(json)) {
    throw new MigrationError(encryptedMessage);
  }
  let root;
  try { root = JSON.parse(json); } catch { throw new MigrationError("Invalid .rayconfig JSON. Please export again."); }
  if (!record(root)) throw new MigrationError("Expected a Raycast .rayconfig JSON object.");
  const sections = [root];
  for (const section of sections) {
    for (const key of ["data", "configuration", "settings", "preferences"]) {
      if (record(section[key])) sections.push(section[key]);
    }
  }
  const rows = (...keys) => sections.flatMap(s => keys.flatMap(k => list(s[k])));
  const paths = key => unique(rows(key).map(v => text(v, v?.path, v?.filePath, v?.scriptPath, v?.directory, v?.directoryPath)));
  return {
    snippets: rows("snippets", "textSnippets").filter(record).map(s => ({
      name: text(s.name, s.title, s.keyword), keyword: text(s.keyword), text: text(s.text, s.content),
    })).filter(s => s.name && s.text),
    quicklinks: rows("quicklinks").filter(record).map(q => ({
      name: text(q.name, q.title), link: text(q.link, q.url), alias: text(q.alias, q.keyword),
    })).filter(q => q.name && q.link),
    notes: rows("notes", "floatingNotes").filter(record).map(n => ({
      title: text(n.title, n.name), content: text(n.content, n.text),
    })).filter(n => n.title || n.content),
    aliases: sections.flatMap(s => [
      ...aliasesFrom(s.aliases), ...aliasesFrom(s.commandAliases), ...aliasesFrom(s.commands),
    ]),
    preferences: Object.assign({}, ...sections.map(normalizePrefs)),
    storeExtensions: unique(rows("storeExtensions", "extensions").map(slug)),
    scriptDirectories: paths("scriptDirectories"), scriptCommands: paths("scriptCommands"),
  };
}

function localExtensions(extra) {
  const result = [];
  const roots = [join(config, "extensions"), join(support, "extensions"), extra];
  for (const root of unique(roots)) {
    const dirs = extra === root && file(join(root, "package.json"))
      ? [root] : entries(root).map(name => join(root, name));
    for (const dir of dirs) {
      try {
        const path = join(dir, "package.json");
        if (!folder(dir) || !file(path)) continue;
        const pkg = JSON.parse(readFileSync(path, "utf8"));
        if (!validName(pkg.name) || !list(pkg.commands).length || !pkg.commands.every(c => validName(c?.name))) continue;
        result.push({ name: pkg.name, title: text(pkg.title, pkg.name), dir, commands: pkg.commands.length });
      } catch { /* stale caches and incomplete packages aren't extensions */ }
    }
  }
  return result;
}

function scripts(data, onlyExport) {
  const dirs = onlyExport ? [] : [...scriptRoots], files = [];
  for (const value of [...list(data.scriptDirectories), ...list(data.scriptCommands)]) {
    if ((!isAbsolute(value) && !value.startsWith("~/")) || value.includes("\0")) continue;
    const path = value.startsWith("~/") ? resolve(source, value.slice(2)) : resolve(value);
    if (folder(path)) dirs.push(path);
    else if (file(path)) files.push(path);
  }
  const scriptDirs = unique(dirs).filter(folder);
  for (const dir of scriptDirs) files.push(...entries(dir).map(name => join(dir, name)));
  const scripts = unique(files).filter(path => {
    if (!/^[^.].*\.(?:sh|py|rb|js|ts|swift|zsh|bash)$/i.test(basename(path))) return false;
    try {
      return file(path) && /@raycast\.schemaVersion[ \t]+1(?:\s|$)/.test(header(path, 16384).toString("utf8"));
    } catch { return false; }
  });
  return { scriptDirs, scripts };
}

function scan(data, extra) {
  const appPath = apps.find(folder) || "";
  let appVersion = "";
  if (appPath) {
    const path = join(appPath, "Contents/Info.plist");
    try {
      if (file(path)) appVersion = text(plist(path, true).values.CFBundleShortVersionString);
    } catch { /* version is optional */ }
  }
  const settings = readPreferences();
  const found = scripts(data, false);
  return {
    detected: !!(appPath || folder(config) || folder(support) || settings.plistPaths.length || scriptRoots.some(folder)),
    appPath, appVersion, ...settings, encryptedDbCount: encryptedDbCount(),
    localExtensions: localExtensions(extra), ...found,
    discoveredStoreSlugs: unique([...settings.discoveredStoreSlugs, ...list(data.storeExtensions)]),
  };
}

// Compare canonical paths even for not-yet-created destinations. Reject
// redirected output folders, and never use a Raycast directory as a workspace.
function canonical(path) {
  if (probe(path)) return realpathSync(path);
  if (dirname(path) === path) return path;
  return join(canonical(dirname(path)), basename(path));
}

function destination(name, inputs) {
  const dir = join(target, name);
  for (const path of [target, dir]) {
    const entry = stat(path);
    if (entry && !entry.isDirectory()) throw new MigrationError("Unsafe IchorCast destination.");
  }
  const output = canonical(dir);
  for (const path of unique([config, support, prefs, ...apps, ...scriptRoots, ...inputs])) {
    const rel = relative(canonical(path), output);
    if (rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel)) {
      throw new MigrationError("The IchorCast destination overlaps a Raycast directory.");
    }
  }
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
}

function copyScripts(found) {
  const result = { copied: 0, skipped: 0, failed: 0 };
  if (!found.scripts.length) return result;
  let dir;
  try { dir = destination("scripts", found.scriptDirs); }
  catch { result.failed = found.scripts.length; return result; }
  for (const path of found.scripts) {
    // The existing script runner builds a shell command from the basename.
    const name = basename(path).replace(/[^\p{L}\p{M}\p{N}_.-]/gu, c => "_" + c.codePointAt(0).toString(16) + "_");
    const out = join(dir, name);
    try {
      if (stat(out)) { result.skipped++; continue; }
      // Exclusive creation also protects modified files and dangling symlinks.
      const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
      try { writeFileSync(out, readFileSync(fd), { flag: "wx", mode: 0o700 }); }
      finally { closeSync(fd); }
      result.copied++;
    } catch (e) {
      if (e.code === "EEXIST") result.skipped++;
      else result.failed++;
    }
  }
  return result;
}

// installer.mjs normally replaces an existing package. Stage separately so
// a Store slug that differs from package.name cannot overwrite a local edit.
function installOne(root, input, offline, runtimeDir) {
  const stage = mkdtempSync(join(root, ".migrate-"));
  try {
    // An empty cwd also keeps a bare Store slug from resolving to an
    // unrelated directory. Invoke the CLI directly and keep npm output private.
    const response = spawnSync(process.execPath, [installer, "install", input], {
      cwd: stage,
      env: {
        ...env,
        ICHORCAST_HOME: stage,
        ...(runtimeDir && { ICHORCAST_RUNTIME_DIR: runtimeDir }),
        ...(offline && { npm_config_offline: "true" }),
      },
      stdio: ["ignore", "pipe", "ignore"], encoding: "utf8", windowsHide: true, timeout: 45000,
    });
    if (response.status !== 0) return "failed";
    const { method, params } = JSON.parse(response.stdout);
    if (method !== "installed" || !validName(params?.name)) return "failed";
    const out = join(root, params.name);
    if (stat(out)) return "skipped";
    const pkg = join(stage, "raycast-extensions", params.name);
    // Both indexes use absolute asset paths. The random path component
    // contains only ASCII letters, digits and separators. JSON and native
    // TSV both double Windows backslashes.
    const segment = JSON.stringify(basename(stage) + sep + "raycast-extensions" + sep).slice(1, -1);
    for (const name of ["manifest.json", "commands.tsv"]) {
      const path = join(pkg, name);
      const contents = readFileSync(path, "utf8");
      if (contents.includes(segment)) writeFileSync(path, contents.replaceAll(segment, ""));
    }
    renameSync(pkg, out);
    return "installed";
  } finally { rmSync(stage, { recursive: true, force: true }); }
}

function emitProgress(opts, message) {
  if (opts.stream) process.stdout.write(JSON.stringify({ progress: message }) + "\n");
}

function migrateExtensions(opts, data) {
  const { only, extra, offline } = opts;
  const queue = only === "store" || only === "file" ? [] : localExtensions(extra);
  if (only !== "local") {
    const discovered = only === "file" ? [] : readPreferences().discoveredStoreSlugs;
    const names = unique([...discovered, ...list(data.storeExtensions), ...opts.slugs]);
    for (const name of names) queue.push({ name });
  }
  const result = { installed: 0, skipped: 0, failed: 0 };
  let root, runtimeDir;
  let idx = 0;
  for (const { name, dir } of queue) {
    idx++;
    if (!dir && offline) { result.skipped++; continue; }
    try {
      root ??= destination("raycast-extensions", [extra, ...queue.map(item => item.dir)]);
      if (stat(join(root, name))) {
        emitProgress(opts, `Skipping existing ${idx}/${queue.length} · ${name}`);
        result.skipped++;
        continue;
      }
      if (!runtimeDir) {
        emitProgress(opts, "Preparing extension runtime…");
        runtimeDir = ensureRuntime();
      }
      emitProgress(opts, `Installing ${idx}/${queue.length} · ${name}…`);
      result[installOne(root, dir || name, offline, runtimeDir)]++;
    } catch { result.failed++; }
  }
  return result;
}

function main([op, ...args]) {
  if (op === "parse-rayconfig" && args.length === 1) return parseRayconfig(args[0]);
  const opts = { only: "all", slugs: [], offline: env.ICHORCAST_OFFLINE === "1", stream: false };
  const invalid = new MigrationError("Invalid migration arguments.");
  while (args.length) {
    const flag = args.shift();
    if (flag === "--offline") opts.offline = true;
    else if (flag === "--scripts-only") opts.scriptsOnly = true;
    else if (flag === "--stream") opts.stream = true;
    else if (!args[0] || args[0].startsWith("--")) throw invalid;
    else if (flag === "--rayconfig") opts.path = args.shift();
    else if (flag === "--dir") opts.extra = resolve(args.shift());
    else if (flag === "--only") opts.only = args.shift();
    else if (flag === "--store-slug" && slug(args[0])) opts.slugs.push(slug(args.shift()));
    else throw invalid;
  }
  if (!["local", "store", "all", "file"].includes(opts.only)) throw invalid;
  const data = opts.path ? parseRayconfig(opts.path) : {};
  if (op === "scan") {
    emitProgress(opts, "Scanning Raycast preferences & extensions…");
    return scan(data, opts.extra);
  }
  if (op === "migrate-config") {
    emitProgress(opts, "Copying script commands & reading preferences…");
    const counts = copyScripts(scripts(data, opts.scriptsOnly && opts.path));
    if (opts.scriptsOnly) return { scripts: counts };
    return { ...data, preferences: { ...readPreferences().preferences, ...data.preferences }, scripts: counts };
  }
  if (op === "migrate-extensions") return migrateExtensions(opts, data);
  if (op === "migrate-all") {
    emitProgress(opts, "Copying script commands & reading preferences…");
    const sc = copyScripts(scripts(data, false));
    const prefsData = { ...readPreferences().preferences, ...data.preferences };
    const ext = migrateExtensions({ ...opts, only: "local" }, data);
    return { preferences: prefsData, scripts: sc, ...ext };
  }
  if (op === "migrate-file") {
    emitProgress(opts, "Copying referenced scripts…");
    const sc = copyScripts(scripts(data, true));
    const ext = migrateExtensions({ ...opts, only: "file" }, data);
    return { scripts: sc, ...ext };
  }
  throw invalid;
}

try {
  console.log(JSON.stringify(main(process.argv.slice(2))));
} catch (e) {
  const error = e instanceof MigrationError ? e.message : "Could not read the Raycast source. Check the file and permissions.";
  console.log(JSON.stringify({ error, encrypted: error === encryptedMessage }));
  process.exitCode = 1;
}
