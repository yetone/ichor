import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync,
  realpathSync, rmSync, statSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { encode } from "./native.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const uuid = "67372ebb-b9ef-4b1b-92f4-df2d73a66d77";
const script = "#!/bin/sh\n# @raycast.schemaVersion 1\n# @raycast.title Echo\necho ok\n";
const command = 'module.exports = () => require("@raycast/api").showHUD("Migrated command ran");';

function put(path, bytes, mode = 0o600) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes, { mode });
  return path;
}

function plist(path, fields) {
  return put(path, `<?xml version="1.0" encoding="UTF-8"?>
    <plist version="1.0"><dict>${fields}</dict></plist>`);
}

function extension(path, name) {
  put(join(path, "package.json"), JSON.stringify({
    name, title: "Echo", icon: "echo.svg", commands: [{ name: "run", title: "Run", mode: "no-view" }],
  }));
  put(join(path, "assets/echo.svg"), "<svg/>");
  put(join(path, "run.js"), command);
  return path;
}

// Include directories and link targets too. A stray cache, a replaced link,
// or chmod of a source command should be visible even when bytes match.
function snapshot(dir) {
  return Object.fromEntries(readdirSync(dir, { withFileTypes: true }).map(entry => {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) return [entry.name, readlinkSync(path)];
    const content = entry.isDirectory() ? snapshot(path) :
      createHash("sha256").update(readFileSync(path)).digest("hex");
    const { mode, mtimeMs } = statSync(path);
    return [entry.name, [mode, mtimeMs, content]];
  }));
}

function fixture(t) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "IchorCast user's migration-"));
  const source = join(root, "Raycast home");
  const app = join(source, "Applications/Raycast.app");
  const support = join(source, "Library/Application Support/com.raycast.macos");
  const prefs = join(source, "Library/Preferences");
  const config = join(source, ".config/raycast");
  const home = join(root, "Launcher home");
  const out = join(home, ".ichorcast");
  mkdirSync(source);
  mkdirSync(home);
  const env = {
    ...process.env, HOME: home, USERPROFILE: home, ICHORCAST_HOME: out, ICHORCAST_OFFLINE: "1",
    ICHORCAST_RAYCAST_HOME: source, ICHORCAST_RAYCAST_APP: app,
  };
  let before;
  t.after(() => {
    try {
      if (before) assert.deepEqual(snapshot(source), before, "Raycast source tree changed");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  function run(args, { runtime = "node", status = 0 } = {}) {
    before ??= snapshot(source);
    const result = spawnSync(runtime, [join(here, "migrate.mjs"), ...args], {
      env, cwd: home, encoding: "utf8", timeout: 60000,
    });
    assert.ifError(result.error);
    const log = result.stderr + result.stdout;
    assert.doesNotMatch(log, /PRIVATE_FIXTURE|\x1b/);
    assert.equal(result.status, status, log);
    assert.equal(result.stdout.trim().split("\n").length, 1, log);
    return JSON.parse(result.stdout);
  }
  return { source, app, support, prefs, config, home, out, env, run };
}

test("isolated home and app overrides ignore other installations", t => {
  const { home, run } = fixture(t);
  mkdirSync(join(home, ".config/raycast"), { recursive: true });
  assert.equal(run(["scan"]).detected, false);
});

test("HOME alone can locate the user's app without an explicit Raycast override", t => {
  const { env, source, app, run } = fixture(t);
  env.HOME = env.USERPROFILE = source;
  delete env.ICHORCAST_RAYCAST_HOME;
  delete env.ICHORCAST_RAYCAST_APP;
  mkdirSync(app, { recursive: true });
  assert.equal(run(["scan"]).appPath, app);
});

test("scan reads app, XML/binary prefs, DB headers, commands and valid extensions only", t => {
  const { source, app, support, prefs, config, run, out } = fixture(t);
  plist(join(app, "Contents/Info.plist"), "<key>CFBundleShortVersionString</key><string>2.1.4</string>");
  const v1 = plist(join(prefs, "com.raycast.macos.v1.plist"), `
    <key>raycastPreferredWindowMode</key><string>compact</string>
    <key>command-extension_github.search__${uuid}</key><string>PRIVATE_FIXTURE</string>
    <key>command-extension_kill-process.kill__${uuid}</key><true/>
    <key>NSStatusItem Preferred Position extension_arc_${uuid}</key><real>36.2</real>
    <key>store_everInstalled</key><array><string>${uuid}</string></array>
    <key>token</key><string>PRIVATE_FIXTURE</string>
    <key>updated</key><date>2025-12-31T19:00:00Z</date>
    <key>opaque</key><data>AAEC</data>`);
  if (process.platform === "darwin") {
    const converted = spawnSync("/usr/bin/plutil", ["-convert", "binary1", v1]);
    assert.equal(converted.status, 0, String(converted.stderr));
  } else {
    // Use the standard library as an independent binary plist writer on WSL.
    // Minimal Node-only environments can still exercise both XML dictionaries.
    const converted = spawnSync("python3", ["-c", `
import pathlib, plistlib, sys
path = pathlib.Path(sys.argv[1])
path.write_bytes(plistlib.dumps(plistlib.loads(path.read_bytes()), fmt=plistlib.FMT_BINARY))
`, v1]);
    if (converted.error?.code !== "ENOENT") assert.equal(converted.status, 0, String(converted.stderr));
  }
  const v2 = plist(join(prefs, "com.raycast.macos.plist"), `
    <key>raycastShouldFollowSystemAppearance</key><false/>
    <key>raycastAppearance</key><string>dark</string>
    <key>clipboardHistory_selectedContentTypeFilter</key><string>text</string>
    <key>account</key><dict><key>email</key><string>PRIVATE_FIXTURE</string></dict>`);
  put(join(support, "main.db"), Buffer.alloc(32, 0x8f));
  put(join(support, "settings_v2.db"), Buffer.alloc(16, 0x42));
  put(join(support, "clipboard.db"), "SQLite format 3\0PRIVATE_FIXTURE");
  const local = join(config, "extensions");
  const first = extension(join(local, uuid), "echo");
  const second = extension(join(support, "extensions/other"), "other");
  put(join(support, "extensions/com.raycast.api.cache/package.json"), '{"name":"cache"}');
  put(join(local, "empty/package.json"), '{"name":"empty","commands":[]}');
  put(join(local, "bad/package.json"), "{");
  const hidden = extension(join(local, ".hidden"), "hidden");
  symlinkSync(hidden, join(local, "node_modules"), "dir");
  symlinkSync(hidden, join(local, "linked"), "dir");
  const a = put(join(config, "scripts/echo.sh"), script, 0o755);
  const b = put(join(source, "Documents/Raycast Scripts/other.zsh"), script, 0o755);
  put(join(config, "scripts/plain.sh"), "echo unrelated");
  put(join(config, "scripts/notes.txt"), script);
  symlinkSync(b, join(config, "scripts/linked.sh"));
  const result = run(["scan"]);
  assert.equal(result.detected, true);
  assert.equal(result.appPath, app);
  assert.equal(result.appVersion, "2.1.4");
  assert.deepEqual(result.plistPaths.sort(), [v1, v2].sort());
  assert.equal(result.encryptedDbCount, 2);
  assert.deepEqual(result.preferences, {
    compact: true, followSystemAppearance: false, appearance: "dark", clipboardFilter: "text",
  });
  assert.equal(result.everInstalledCount, 1);
  assert.deepEqual(result.discoveredStoreSlugs.sort(), ["arc", "github", "kill-process"]);
  assert.deepEqual(result.localExtensions.sort((a, b) => a.name.localeCompare(b.name)), [
    { name: "echo", title: "Echo", dir: first, commands: 1 },
    { name: "other", title: "Echo", dir: second, commands: 1 },
  ]);
  assert.deepEqual(result.scriptDirs.sort(), [dirname(a), dirname(b)].sort());
  assert.deepEqual(result.scripts.sort(), [a, b].sort());
  assert.equal(existsSync(out), false);
});

test("normalize exported settings, text, aliases and Store slugs without echoing unrelated keys", t => {
  const { source, run } = fixture(t);
  const file = put(join(source, "Export.rayconfig"), JSON.stringify({
    textSnippets: [{ title: "Welcome", keyword: "hi", content: "Hello\n世界 🌍" }],
    quicklinks: [{ title: "Search", url: "https://example.com/?q={query}", keyword: "s" }],
    floatingNotes: [{ title: "Today", text: "A\tB" }],
    commandAliases: { calc: "Calculator" },
    commands: [{ name: "Clipboard History", alias: "cb" }],
    settings: {
      windowMode: "default", appearance: "light", excludedApplications: ["com.example.editor"],
      fxBase: "EUR", email: "PRIVATE_FIXTURE",
    },
    extensions: ["github", { slug: "arc" }, { name: "github" }, { title: "kill-process" }, "../bad"],
    password: "PRIVATE_FIXTURE",
  }));
  const data = run(["parse-rayconfig", file]);
  assert.deepEqual(data.snippets, [{ name: "Welcome", keyword: "hi", text: "Hello\n世界 🌍" }]);
  assert.deepEqual(data.quicklinks, [{ name: "Search", link: "https://example.com/?q={query}", alias: "s" }]);
  assert.deepEqual(data.notes, [{ title: "Today", content: "A\tB" }]);
  assert.deepEqual(data.aliases.sort((a, b) => a.alias.localeCompare(b.alias)), [
    { alias: "calc", command: "Calculator" }, { alias: "cb", command: "Clipboard History" },
  ]);
  assert.deepEqual(data.preferences, {
    compact: false, appearance: "light", clipboardExcludedApps: ["com.example.editor"], baseCurrency: "EUR",
  });
  assert.deepEqual(data.storeExtensions.sort(), ["arc", "github", "kill-process"]);
});

test("password and binary exports explain re-export and abort before any writes", t => {
  const { source, config, run, out } = fixture(t);
  const protectedFile = put(join(source, "Encrypted.rayconfig"), "Salted__PRIVATE_FIXTURE");
  const binary = put(join(source, "Binary.rayconfig"), Buffer.from([0xff, 0, 12, 127, 99]));
  const malformed = put(join(source, "Broken.rayconfig"), '{"password":"PRIVATE_FIXTURE"');
  put(join(config, "scripts/test.sh"), script, 0o755);
  for (const args of [
    ["parse-rayconfig", protectedFile], ["parse-rayconfig", binary],
    ["migrate-config", "--rayconfig", protectedFile],
    ["migrate-extensions", "--rayconfig", protectedFile, "--offline"],
  ]) {
    const failure = run(args, { status: 1 });
    assert.equal(failure.encrypted, true);
    assert.match(failure.error, /unencrypted \.rayconfig.*Export Settings & Data/);
  }
  const broken = run(["parse-rayconfig", malformed], { status: 1 });
  assert.equal(broken.encrypted, false);
  assert.match(broken.error, /invalid|malformed|JSON/i);
  assert.equal(existsSync(out), false);
});

test("configuration merges exported values over plist and never overwrites scripts", t => {
  const { source, config, prefs, run, out } = fixture(t);
  plist(join(prefs, "com.raycast.macos.plist"), `
    <key>raycastPreferredWindowMode</key><string>default</string>
    <key>raycastAppearance</key><string>dark</string>`);
  put(join(config, "scripts/echo.sh"), script, 0o755);
  put(join(source, "Documents/Raycast Scripts/keep.sh"), script, 0o755);
  const custom = put(join(source, "Custom Commands/a.bash"), script, 0o755);
  const single = put(join(source, "One command/b.sh"), script, 0o755);
  const data = {
    snippets: [{ name: "Hello", keyword: "hi", text: "Welcome" }],
    quicklinks: [{ name: "Docs", link: "https://example.org", alias: "docs" }],
    notes: [{ title: "Note", content: "A note" }],
    aliases: [{ alias: "fx", command: "Currency" }],
    preferences: { compact: true, baseCurrency: "CNY" },
    scriptDirectories: [dirname(custom)], scriptCommands: [single], storeExtensions: ["github"],
  };
  const file = put(join(source, "Settings.rayconfig"), JSON.stringify(data));
  const target = join(out, "scripts");
  const preserved = put(join(target, "keep.sh"), "Existing script");
  const args = ["migrate-config", "--rayconfig", file];
  const first = run(args);
  for (const key of ["snippets", "quicklinks", "notes", "aliases", "storeExtensions"]) {
    assert.deepEqual(first[key], data[key]);
  }
  assert.equal(first.preferences.compact, true);
  assert.equal(first.preferences.baseCurrency, "CNY");
  assert.equal(first.preferences.appearance, "dark");
  assert.deepEqual(first.scripts, { copied: 3, skipped: 1, failed: 0 });
  assert.equal(readFileSync(preserved, "utf8"), "Existing script");
  for (const name of ["echo.sh", "a.bash", "b.sh"]) {
    assert.equal(readFileSync(join(target, name), "utf8"), script);
    assert.ok(statSync(join(target, name)).mode & 0o100);
  }
  put(join(target, "echo.sh"), "Edited after import");
  const before = snapshot(target);
  assert.deepEqual(run(args).scripts, { copied: 0, skipped: 4, failed: 0 });
  assert.deepEqual(snapshot(target), before);
});

test("a linked script destination cannot redirect writes into Raycast", t => {
  const { config, support, out, run } = fixture(t);
  put(join(config, "scripts/echo.sh"), script, 0o755);
  mkdirSync(out);
  mkdirSync(support, { recursive: true });
  symlinkSync(support, join(out, "scripts"), "dir");
  assert.equal(run(["migrate-config"]).scripts.failed, 1);
});

test("a misconfigured destination inside the source cannot receive scripts or extensions", t => {
  const { env, config, run } = fixture(t);
  env.ICHORCAST_HOME = join(config, "unexpected destination");
  put(join(config, "scripts/echo.sh"), script, 0o755);
  extension(join(config, "extensions", uuid), "echo");
  assert.equal(run(["migrate-config"]).scripts.failed, 1);
  assert.equal(run(["migrate-extensions", "--only", "local", "--offline"]).failed, 1);
  assert.equal(existsSync(env.ICHORCAST_HOME), false);
});

function counts(result) {
  return [result.installed, result.skipped, result.failed];
}

test("install real compiled commands, run the worker, preserve prior installs and isolate failures", t => {
  const { source, config, out, run, env } = fixture(t);
  extension(join(config, "extensions", uuid), "echo");
  const custom = join(source, "Extra extensions");
  put(join(custom, "broken/package.json"), JSON.stringify({
    name: "broken", commands: [{ name: "missing" }],
  }));
  const args = ["migrate-extensions", "--only", "local", "--offline"];
  assert.deepEqual(counts(run(args)), [1, 0, 0]);
  const installed = join(out, "raycast-extensions");
  const index = join(installed, "echo/commands.tsv");
  const icon = join(installed, "echo/assets/echo.svg");
  const manifest = JSON.parse(readFileSync(join(installed, "echo/manifest.json"), "utf8"));
  assert.equal(manifest.icon, icon);
  assert.equal(manifest.commands[0].icon, icon);
  assert.equal(readFileSync(icon, "utf8"), "<svg/>");
  assert.deepEqual(readFileSync(index, "utf8").split("\t").slice(0, 5), ["echo", "run", "Run", "Echo", encode(icon)]);
  const worker = spawnSync("node", [join(here, "worker.mjs"), "echo", "run", "dark"], {
    env, encoding: "utf8", input: "", timeout: 15000,
  });
  assert.ifError(worker.error);
  assert.equal(worker.status, 0, worker.stderr);
  const packets = worker.stdout.trim().split("\n").map(line => JSON.parse(line));
  assert.deepEqual(packets.map(packet => packet.method), ["hud", "done"], worker.stderr);
  assert.equal(packets[0].params.title, "Migrated command ran");
  put(index, "User's local changes");
  const before = snapshot(installed);
  assert.deepEqual(counts(run(args)), [0, 1, 0]);
  assert.deepEqual(counts(run([...args, "--dir", custom])), [0, 1, 1]);
  assert.deepEqual(snapshot(installed), before);
});

test("Store import merges discoveries with export slugs, honors offline and skips existing installs", t => {
  const { source, home, prefs, env, out, run } = fixture(t);
  plist(join(prefs, "com.raycast.macos.plist"),
    `<key>command-extension_my-fixture.run__${uuid}</key><true/>`);
  const file = put(join(source, "Store.rayconfig"), JSON.stringify({
    storeExtensions: ["my-fixture", { slug: "another-fixture" }, "another-fixture"],
  }));
  // Keep the real Store installer and bundler. Only replace the GitHub HTTP
  // responses in this test's child processes, without contacting the network.
  const mock = put(join(home, "store.cjs"), `
    const sha = "a".repeat(40);
    const files = slug => ({
      "package.json": JSON.stringify({
        name: slug === "mismatch" ? "my-fixture" : slug, commands: [{ name: "run", mode: "no-view" }],
      }),
      "run.js": ${JSON.stringify(command)},
    });
    globalThis.fetch = async url => {
      const path = new URL(url).pathname;
      if (path.endsWith("/commits/main")) return Response.json({ sha });
      if (path.includes(":extensions/")) {
        const name = path.split(":extensions/")[1];
        return Response.json({ tree: Object.entries(files(name)).map(([path, data]) =>
          ({ path, type: "blob", mode: "100644", size: Buffer.byteLength(data) })) });
      }
      const [name, file] = path.split("/").slice(-2);
      if (!Object.hasOwn(files(name), file)) throw new Error("Unexpected Store URL");
      return new Response(files(name)[file]);
    };
  `);
  delete env.ICHORCAST_OFFLINE;
  env.NODE_OPTIONS = "--require=" + JSON.stringify(mock);
  const args = ["migrate-extensions", "--only", "store", "--rayconfig", file];
  assert.deepEqual(counts(run([...args, "--offline"])), [0, 2, 0]);
  assert.deepEqual(counts(run(args)), [2, 0, 0]);
  const installed = join(out, "raycast-extensions");
  assert.deepEqual(readdirSync(installed).sort(), ["another-fixture", "my-fixture"]);
  put(join(installed, "my-fixture/commands.tsv"), "Keep my edits");
  const before = snapshot(installed);
  assert.deepEqual(counts(run(args)), [0, 2, 0]);
  const collision = ["migrate-extensions", "--only", "file", "--store-slug", "mismatch"];
  assert.deepEqual(counts(run(collision)), [0, 1, 0]);
  assert.deepEqual(snapshot(installed), before);
});

// Optional native round trip. The same source snapshot covers the whole
// IchorUI flow, including two "Migrate All" runs and a file import.
if (process.env.ICHORCAST_MIGRATION_TEST_BIN) test("native HUD imports from an isolated Raycast installation", t => {
  const { config, source, prefs, support, out, env, run } = fixture(t);
  plist(join(prefs, "com.raycast.macos.plist"),
    "<key>raycastPreferredWindowMode</key><string>default</string><key>raycastAppearance</key><string>dark</string>");
  put(join(support, "main.db"), Buffer.alloc(16, 0xfa));
  extension(join(config, "extensions", uuid), "echo");
  put(join(config, "scripts/echo.sh"), script, 0o755);
  put(join(source, "Exported scripts/file.sh"), script, 0o755);
  put(join(source, "Fixture.rayconfig"), JSON.stringify({
    scriptDirectories: ["~/Exported scripts"], storeExtensions: ["github"],
  }));
  assert.equal(run(["scan"]).detected, true);
  const result = spawnSync(env.ICHORCAST_MIGRATION_TEST_BIN, [], {
    env: { ...env, ICHORUI_HEADLESS: "1", ICHORCAST_MIGRATION_FIXTURE: "1",
      ICHORCAST_WORKER_DIR: here, ICHORCAST_DB: join(env.HOME, "fixture.db") },
    encoding: "utf8", timeout: 120000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || "Ichor migration check " + result.status);
  assert.equal(readFileSync(join(out, "scripts/echo.sh"), "utf8"), script);
  assert.equal(readFileSync(join(out, "scripts/file.sh"), "utf8"), script);
  assert.deepEqual(readdirSync(join(out, "raycast-extensions")), ["echo"]);
});

test("Bun can scan and migrate the same fixture twice", {
  skip: spawnSync("bun", ["--version"]).status !== 0 && "Bun unavailable",
}, t => {
  const { config, run } = fixture(t);
  put(join(config, "scripts/test.sh"), script, 0o755);
  extension(join(config, "extensions", uuid), "echo");
  const options = { runtime: "bun" };
  assert.equal(run(["scan"], options).detected, true);
  const args = ["migrate-extensions", "--only", "all", "--offline"];
  assert.deepEqual(counts(run(args, options)), [1, 0, 0]);
  assert.deepEqual(counts(run(args, options)), [0, 1, 0]);
  assert.equal(run(["migrate-config"], options).scripts.copied, 1);
  assert.equal(run(["migrate-config"], options).scripts.skipped, 1);
});

test("migrate-all --stream emits live progress lines and bundles prebuilt extensions without npm", t => {
  const { config, prefs, env, out } = fixture(t);
  plist(join(prefs, "com.raycast.macos.plist"), "<key>raycastPreferredWindowMode</key><string>compact</string>");
  put(join(config, "scripts/hello.sh"), script, 0o755);
  const extDir = join(config, "extensions", uuid);
  // Simulate a Raycast Store pre-bundled extension whose package.json declares
  // dependencies already inlined into run.js; npm must not even be invoked.
  put(join(extDir, "package.json"), JSON.stringify({
    name: "prebuilt", title: "Prebuilt", commands: [{ name: "run", mode: "no-view" }],
    dependencies: { "@raycast/api": "^1.0.0", "nonexistent-inline-dep": "^9.9.9" },
  }));
  put(join(extDir, "run.js"), command);
  const result = spawnSync("node", [join(here, "migrate.mjs"), "migrate-all", "--stream"], {
    env, cwd: env.HOME, encoding: "utf8", timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const lines = result.stdout.trim().split("\n").map(l => JSON.parse(l));
  assert(lines.length >= 3, "expected progress lines before final result");
  assert(lines.slice(0, -1).every(l => typeof l.progress === "string" && l.progress.length > 0));
  const final = lines.at(-1);
  assert.equal(final.scripts.copied, 1);
  assert.equal(final.installed, 1);
  assert.equal(final.failed, 0);
  assert.equal(final.preferences.compact, true);
  assert.deepEqual(readdirSync(join(out, "raycast-extensions")), ["prebuilt"]);
});

test("read-only bundled ext_worker uses writable ICHORCAST_RUNTIME_DIR without mutating app bundle", t => {
  const { config, env, out } = fixture(t);
  extension(join(config, "extensions", uuid), "bundled-ok");
  const roWorker = join(env.HOME, "AppBundleWorker");
  mkdirSync(roWorker, { recursive: true });
  for (const f of ["bootstrap.mjs", "installer.mjs", "migrate.mjs", "native.mjs", "package.json", "package-lock.json"]) {
    put(join(roWorker, f), readFileSync(join(here, f)), 0o444);
  }
  // Point writable runtime cache to existing node_modules via symlink inside test HOME,
  // proving installer/migrate never attempt to write into roWorker.
  const rtCache = join(out, "ext_runtime");
  mkdirSync(rtCache, { recursive: true });
  symlinkSync(join(here, "node_modules"), join(rtCache, "node_modules"), "dir");
  const result = spawnSync("node", [join(roWorker, "migrate.mjs"), "migrate-extensions", "--only", "local"], {
    env, cwd: env.HOME, encoding: "utf8", timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.installed, 1);
  assert.equal(existsSync(join(roWorker, "node_modules")), false);
  assert.deepEqual(readdirSync(join(out, "raycast-extensions")), ["bundled-ok"]);
});
