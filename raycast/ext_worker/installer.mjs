// search/install use JSON-RPC. index/catalog/add use the native launcher wire
// format. In either case reserve stdout for one response, including on errors.
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, lstatSync, renameSync,
  rmSync, statSync, writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { installDependencies, runtimeRequire } from "./bootstrap.mjs";
import { encode } from "./native.mjs";

const home = resolve(process.env.ICHORCAST_HOME || join(homedir(), ".ichorcast"));
const extensions = join(home, "raycast-extensions");
const catalogFile = join(home, "raycast-store.json");
const repoURL = "https://api.github.com/repos/raycast/extensions/";
const treesURL = repoURL + "git/trees/";
const rawURL = "https://raw.githubusercontent.com/raycast/extensions/";
const bundled = ["advice-slip", "checklist", "html-colors", "random-color", "uuid-generator",
  "hacker-news", "kaomoji-search", "raycast-icons", "search-npm", "todo-list"];
const readJSON = path => JSON.parse(readFileSync(path, "utf8"));
const validName = /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,199}$/;

function safeName(value) {
  if (typeof value !== "string" || !validName.test(value) || value.endsWith(".")) {
    throw new Error("Invalid extension or command name: " + value);
  }
  return value;
}

function writeAtomic(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = path + "." + randomUUID();
  try {
    writeFileSync(tmp, content, { mode: 0o600, flag: "wx" });
    renameSync(tmp, path);
  } finally {
    rmSync(tmp, { force: true });
  }
}

const writeJSON = (path, value) => writeAtomic(path, JSON.stringify(value));

async function request(url, timeout = 15000) {
  const res = await fetch(url, {
    headers: { "User-Agent": "IchorCast-extension-installer" },
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(res.status + " fetching " + url);
  return res;
}

async function parallel(items, callback) {
  // Avoid opening a connection for every asset in a large icon pack.
  const queue = items.values();
  const results = await Promise.allSettled(Array.from({ length: 6 }, async () => {
    for (const item of queue) await callback(item);
  }));
  const error = results.find(r => r.status === "rejected");
  if (error) throw error.reason;
}

function summary(pkg) {
  return {
    name: pkg.name,
    title: pkg.title || pkg.name.replace(/[-_]/g, " "),
    description: pkg.description || "",
    author: typeof pkg.author === "object" ? pkg.author?.name || "" : pkg.author || "",
  };
}

// GitHub's non-recursive tree endpoint lists every extension. The contents
// endpoint omits entries after #1000 and the recursive root tree truncates.
export async function search(query = "", offline = false) {
  let cache;
  try { cache = readJSON(catalogFile); } catch { /* first run or interrupted cache write */ }
  let dirty = false;
  if (!offline && (!cache?.updated || Date.now() - cache.updated > 3600000)) {
    try {
      const data = await (await request(treesURL + "main:extensions", 8000)).json();
      if (data.truncated) throw new Error("Incomplete store index");
      const items = data.tree.filter(e => e.type === "tree" && validName.test(e.path));
      if (!items.length) throw new Error("Empty store index");
      cache = { updated: Date.now(), names: items.map(e => e.path), details: cache?.details || {} };
      dirty = true;
    } catch (error) {
      console.error("Using offline catalog:", error.message);
      offline = true;
    }
  }
  cache ??= { names: bundled, details: {} };
  const normalized = s => s.toLowerCase().replace(/[\s._-]/g, "");
  const q = normalized(query);
  const rank = name => {
    const n = normalized(name);
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.includes(q)) return 2;
    return normalized(Object.values(cache.details[name] || {}).join(" ")).includes(q) ? 3 : 4;
  };
  const names = cache.names.filter(n => rank(n) < 4).sort((a, b) => rank(a) - rank(b)).slice(0, 60);
  if (!offline) {
    await parallel(names.slice(0, 6), async name => {
      if (cache.details[name]) return;
      try {
        const res = await request(rawURL + "main/extensions/" + safeName(name) + "/package.json", 3500);
        cache.details[name] = summary(await res.json());
        dirty = true;
      } catch { /* names remain searchable if package metadata is unavailable */ }
    });
    if (dirty) writeJSON(catalogFile, cache);
  }
  return names.map(name => ({ ...summary(cache.details[name] || { name }), name }));
}

function safeRelative(path) {
  if (typeof path !== "string" || /[:\\\0]/.test(path)
      || path.split("/").some(p => !p || p === "." || p === "..")) {
    throw new Error("Invalid extension asset path: " + path);
  }
  return path;
}

async function download(name, dst) {
  safeName(name);
  // Pin both the file list and raw bodies to a single revision. Never fetch
  // other extensions' files or run git checkout in the user's repository.
  const { sha } = await (await request(repoURL + "commits/main")).json();
  if (!/^[\da-f]{40}$/.test(sha)) throw new Error("Invalid store revision");
  const treeURL = treesURL + sha + ":extensions/" + name + "?recursive=1";
  const data = await (await request(treeURL)).json();
  if (data.truncated) throw new Error("Incomplete extension tree");
  const entries = data.tree.filter(e => e.type === "blob" && e.mode !== "120000"
    && !/^(?:metadata|node_modules|\.git)\//.test(e.path));
  if (!entries.some(e => e.path === "package.json")) throw new Error("Missing extension package.json");
  await parallel(entries, async file => {
    const rel = safeRelative(file.path);
    const out = join(dst, rel);
    const url = rawURL + sha + "/extensions/" + name + "/" + rel.split("/").map(encodeURIComponent).join("/");
    const bytes = new Uint8Array(await (await request(url, 30000)).arrayBuffer());
    if (file.size !== bytes.length) throw new Error("Incomplete download: " + rel);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, bytes, { mode: file.mode === "100755" ? 0o755 : 0o644 });
  });
  return sha;
}

function entry(source, name) {
  for (const dir of ["src", "", "dist"]) {
    for (const ext of [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs"]) {
      for (const file of [name + ext, join(name, "index" + ext)]) {
        const path = join(source, dir, file);
        if (existsSync(path) && statSync(path).isFile()) return path;
      }
    }
  }
  throw new Error("No command entry point found for " + name);
}

function copyTree(src, dst) {
  // Skip symlinks and local scripts/config files which could alter npm install.
  cpSync(src, dst, {
    recursive: true,
    filter: path => ![".git", "node_modules", ".npmrc", ".env", ".yarnrc", ".bunfig.toml"].includes(basename(path))
      && !lstatSync(path).isSymbolicLink(),
  });
}

function iconPath(target, path) {
  if (!path) return "";
  if (typeof path === "object") path = path.light || path.dark;
  if (typeof path !== "string") return "";
  return join(target, "assets", safeRelative(path.replace(/^(?:\.\/)?(?:assets\/)?/, "")));
}

// Seven fields per command. The index is a single escaped record without a
// line terminator so the native launcher can read it on startup without JS.
export function writeCommands(dir, manifest, subtitles = {}, target = dir) {
  const name = safeName(manifest.name);
  const tokens = [];
  for (const command of manifest.commands) {
    const id = safeName(command.name);
    const title = command.title || id;
    const subtitle = (Object.hasOwn(subtitles, id) ? subtitles[id] : command.subtitle) ?? manifest.title ?? name;
    let icon = command.icon || manifest.icon || "";
    if (typeof icon !== "string" || !icon.startsWith("/")) icon = iconPath(target, icon);
    const keywords = [name, id, manifest.title, title, subtitle, manifest.keywords, command.keywords];
    tokens.push(name, id, title, subtitle, icon, command.mode || "view",
      [...new Set(keywords.flat().filter(Boolean))].join(" "));
  }
  writeAtomic(join(dir, "commands.tsv"), encode(...tokens));
}

function rebuildIndexes() {
  if (!existsSync(extensions)) return;
  for (const entry of readdirSync(extensions, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const dir = join(extensions, entry.name);
    const path = join(dir, "manifest.json");
    if (!existsSync(path)) continue;
    const manifest = readJSON(path);
    if (manifest.name !== entry.name) throw new Error("Invalid manifest in " + entry.name);
    const overrides = join(dir, ".subtitles.json");
    writeCommands(dir, manifest, existsSync(overrides) ? readJSON(overrides) : {});
  }
}

// Raycast normally compiles these bindings itself. Loading a command must
// still work when it imports a binding for another OS or has a JS fallback.
const nativeBindings = {
  name: "raycast-native-bindings",
  setup(build) {
    build.onResolve({ filter: /^(swift|rust):/ }, ({ path }) => ({ path, namespace: "native" }));
    build.onLoad({ filter: /.*/, namespace: "native" }, ({ path }) => {
      const message = JSON.stringify("Raycast native module " + path + " is unavailable in IchorCast");
      // esbuild's CommonJS interop copies own keys but preserves the module
      // prototype. Put the binding lookup there for static and dynamic imports.
      // Never synthesize 'then', which would turn import() into a native call.
      return { contents: `
        const unavailable = () => { throw new Error(${message}); };
        const bindings = new Proxy(Function.prototype, {
          get(target, key, receiver) {
            if (key === "then" || key === "__esModule") return undefined;
            return Reflect.has(target, key) ? Reflect.get(target, key, receiver) : unavailable;
          }
        });
        module.exports = Object.setPrototypeOf(unavailable, bindings);
      ` };
    });
  },
};

// Some projects use a dev dependency at runtime or import a package hoisted
// by their lockfile. Never install a package just because an import mentions
// it. Only retry missing bare imports with a declared registry version.
function recoverDependencies(errors, pkg, source, dependencies) {
  let packages, added = false;
  for (const { text } of errors || []) {
    const match = /^Could not resolve "((?:@[\w-][\w.-]*\/)?[\w-][\w.-]*)(?:\/[^"]*)?"$/.exec(text);
    if (!match) continue;
    const name = match[1];
    if (name === "react" || name === "@raycast/api" || name in dependencies) continue;
    if (!packages) {
      const lock = join(source, "package-lock.json");
      packages = existsSync(lock) ? readJSON(lock).packages || {} : {};
    }
    const pinned = packages["node_modules/" + name]?.version;
    const dev = pkg.devDependencies?.[name];
    const version = [pinned, dev].find(v => typeof v === "string" && /^[~^=]?\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(v));
    if (!version) continue;
    dependencies[name] = version;
    added = true;
  }
  return added;
}

async function build(source, out, revision) {
  const pkg = readJSON(join(source, "package.json"));
  const name = safeName(pkg.name);
  const target = join(extensions, name);
  if (!Array.isArray(pkg.commands) || !pkg.commands.length) throw new Error("No commands in " + name);
  const seen = new Set();
  const commands = pkg.commands.map(command => {
    const id = safeName(command.name);
    if (seen.has(id)) throw new Error("Duplicate command name: " + id);
    seen.add(id);
    return {
      ...command,
      name: id,
      mode: command.mode || "view",
      title: command.title || id,
      subtitle: command.subtitle || pkg.title || name,
      keywords: [...new Set([...(pkg.keywords || []), ...(command.keywords || [])])],
      icon: iconPath(target, command.icon || pkg.icon),
      entry: id + ".cjs",
    };
  });

  const react = pkg.dependencies?.react || pkg.devDependencies?.react || pkg.peerDependencies?.react || "";
  const manifest = {
    ...summary(pkg), icon: iconPath(target, pkg.icon), commands, revision,
    owner: pkg.owner, tools: pkg.tools || [], preferences: pkg.preferences || [], dependencies: pkg.dependencies || {},
    reactMajor: /^[~^>= v]*18(?:\.|\s|$)/.test(react) ? 18 : 19,
  };
  // Use a clean package root. Do not execute extension install/upload hooks,
  // import project .npmrc, or install a second host React or Raycast runtime.
  // Pre-built Raycast extensions (compiled .js without src/) already inline
  // their dependencies, so bundle first and only invoke npm if needed.
  const dependencies = { ...manifest.dependencies };
  delete dependencies["@raycast/api"];
  delete dependencies.react;
  const depRoot = dirname(source);
  const entryPoints = commands.map(c => ({ in: entry(source, c.name), out: c.name }));
  const prebuilt = !existsSync(join(source, "src")) && entryPoints.every(e => /\.[cm]?js$/i.test(e.in));
  let depsInstalled = false;
  function installPackages() {
    depsInstalled = true;
    writeJSON(join(depRoot, "package.json"), { private: true, dependencies });
    installDependencies(depRoot);
  }
  if (!prebuilt && Object.keys(dependencies).length) installPackages();

  const { build: bundle } = runtimeRequire()("esbuild");
  mkdirSync(out, { recursive: true });
  const assets = join(source, "assets");
  if (existsSync(assets)) copyTree(assets, join(out, "assets"));
  const options = {
    absWorkingDir: source,
    entryPoints,
    outdir: out, outExtension: { ".js": ".cjs" },
    bundle: true, platform: "node", format: "cjs", target: "node20",
    jsx: "automatic",
    // The Worker resolves these at load time to the selected reconciler and
    // its own API. Everything else (including @raycast/utils) is bundled.
    external: ["@raycast/api", "react"],
    plugins: [nativeBindings],
    loader: { ".node": "copy", ".svg": "dataurl", ".png": "dataurl", ".txt": "text", ".md": "text" },
    logLevel: "silent",
  };
  for (let attempt = 0; ; attempt++) {
    try {
      await bundle(options);
      break;
    } catch (error) {
      if (!depsInstalled && Object.keys(dependencies).length) {
        installPackages();
        continue;
      }
      if (attempt >= 2 || !recoverDependencies(error.errors, pkg, source, dependencies)) throw error;
      installPackages();
    }
  }
  // Retain original command metadata for import and audit. The normalized
  // host manifest below has absolute icons and generated bundle names.
  writeJSON(join(out, "package.json"), {
    ...summary(pkg), version: pkg.version, owner: pkg.owner, icon: pkg.icon, keywords: pkg.keywords,
    commands: pkg.commands, tools: pkg.tools, preferences: pkg.preferences, dependencies: pkg.dependencies,
  });
  writeJSON(join(out, "manifest.json"), manifest);
  writeCommands(out, manifest, {}, target);
  return manifest;
}

export async function install(input) {
  if (!input) throw new Error("Expected an extension name or local directory");
  const path = input.startsWith("~/") ? join(homedir(), input.slice(2)) : input;
  const local = existsSync(path) && statSync(path).isDirectory();
  mkdirSync(extensions, { recursive: true, mode: 0o700 });
  const stage = mkdtempSync(join(extensions, ".install-"));
  try {
    const source = join(stage, "source");
    const output = join(stage, "output");
    let revision;
    if (local) {
      if (!existsSync(join(path, "package.json"))) throw new Error("Select a directory containing package.json");
      copyTree(resolve(path), source);
    } else {
      revision = await download(input, source);
    }
    const manifest = await build(source, output, revision);
    const target = join(extensions, manifest.name);
    const previous = join(stage, "previous");
    if (existsSync(target)) renameSync(target, previous);
    try {
      renameSync(output, target);
    } catch (error) {
      if (existsSync(previous)) renameSync(previous, target);
      throw error;
    }
    return manifest;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function send(method, params) {
  process.stdout.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
}

const native = (...tokens) => process.stdout.write(encode(...tokens) + "\n");

function catalog(query, items) {
  const exact = items.findIndex(item => item.name === query);
  const selected = exact >= 0 ? exact + Number(!!query) : (query || items.length ? 0 : -1);
  const frame = ["V", "Store", 1, 0, "Raycast Store", "Search Raycast extensions or enter a local extension folder…",
    query, "Install", selected, 0, -1, "", ""];
  if (query) frame.push("R", 0, "@download", query, "Install by name or folder", query, "", 0x4e84df);
  for (const item of items) {
    frame.push("R", 0, "@store", item.title || item.name, item.description, item.name, "", 0x5e6ad2);
  }
  frame.push("A", "Install", "@download", "↵", -1, 0);
  native(...frame);
}

async function main([op, value]) {
  if (op === "search") {
    send("catalog", { items: await search(value, process.env.ICHORCAST_OFFLINE === "1") });
  } else if (op === "install") {
    const manifest = await install(value);
    send("installed", { name: manifest.name, title: manifest.title, revision: manifest.revision });
  } else if (op === "index") {
    rebuildIndexes();
    native("i");
  } else if (op === "catalog") {
    catalog(value || "", await search(value, process.env.ICHORCAST_OFFLINE === "1"));
  } else if (op === "add") {
    const manifest = await install(value);
    native("a", "Installed " + manifest.title);
  } else throw new Error("Usage: installer.mjs search <query> | install <name-or-directory>");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    const message = error.message + (error.cause?.message ? " (" + error.cause.message + ")" : "");
    if (["catalog", "index", "add"].includes(process.argv[2])) native("!", message);
    else send("error", { message });
    process.exitCode = 1;
  });
}
