import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { encode } from "./native.mjs";

function fixture(t, { localNpm = false } = {}) {
  const home = mkdtempSync(join(tmpdir(), "ichorcast installer-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const env = { ...process.env, HOME: home, ICHORCAST_HOME: home, ICHORCAST_OFFLINE: "1" };
  if (localNpm) env.PATH = home + ":" + env.PATH;
  function run(op, value, runtime = "node", status = 0) {
    const args = [fileURLToPath(new URL("./installer.mjs", import.meta.url)), op];
    if (value !== undefined) args.push(value);
    const result = spawnSync(runtime, args, {
      env, encoding: "utf8", timeout: 30000,
    });
    assert.equal(result.status, status, result.stderr + result.stdout);
    const lines = result.stdout.split("\n");
    assert.equal(lines.length, 2, "stdout is reserved for one response line");
    assert.equal(lines[1], "");
    if (["catalog", "index", "add"].includes(op)) return lines[0];
    const rpc = JSON.parse(lines[0]);
    assert.equal(rpc.jsonrpc, "2.0");
    return rpc;
  }
  return { home, run, env };
}

test("store pins the file list and raw file bodies to the same commit SHA", t => {
  const { home, run, env } = fixture(t);
  const mock = join(home, "store.mjs");
  writeFileSync(mock, `
    const sha = "a".repeat(40);
    const repo = "https://api.github.com/repos/raycast/extensions/";
    const files = {
      "package.json": JSON.stringify({ name: "pinned", commands: [{ name: "main" }] }),
      "src/main.js": "module.exports = () => null",
    };
    globalThis.fetch = async url => {
      if (url === repo + "commits/main") return Response.json({ sha });
      if (url === repo + "git/trees/" + sha + ":extensions/pinned?recursive=1") {
        const tree = Object.entries(files).map(([path, body]) => ({ type: "blob", path, size: body.length }));
        return Response.json({ sha: "b".repeat(40), tree });
      }
      const raw = "https://raw.githubusercontent.com/raycast/extensions/" + sha + "/extensions/pinned/";
      if (url.startsWith(raw) && Object.hasOwn(files, url.slice(raw.length))) return new Response(files[url.slice(raw.length)]);
      throw Error("Unexpected request " + url);
    };
  `);
  env.NODE_OPTIONS = "--import=" + pathToFileURL(mock).href;
  const sha = "a".repeat(40);
  assert.equal(run("install", "pinned").params.revision, sha);
  assert.equal(JSON.parse(readFileSync(join(home, "raycast-extensions", "pinned", "manifest.json"))).revision, sha);
});

test("offline fallback and cached Store index work without network", t => {
  const { home, run } = fixture(t);
  assert.equal(run("search", "random color").params.items[0].name, "random-color");
  const name = "test-fixture";
  writeFileSync(join(home, "raycast-store.json"), JSON.stringify({
    names: [name], details: { [name]: { name, title: "Fixture", description: "Cache hit", author: "test" } },
  }));
  const result = run("search", "CACHE", "bun");
  assert.equal(result.method, "catalog");
  assert.equal(result.params.items.length, 1);
  assert.equal(result.params.items[0].title, "Fixture");
  const catalog = run("catalog", name).split("\t");
  assert.deepEqual(catalog.slice(0, 3), ["V", "Store", "1"]);
  assert.deepEqual(catalog.slice(6, 9), [name, "Install", "1"]);
  assert.equal(catalog[13], "R");
  assert.equal(catalog[18], name);
  assert.equal(catalog[21], "R");
  assert.equal(catalog[26], name);
  assert.deepEqual(catalog.slice(-6, -4), ["A", "Install"]);
  const folder = "/tmp/my folder\nwith\ttabs";
  const single = run("catalog", folder, "bun").split("\t");
  assert.equal(single[8], "0");
  assert.equal(single[18], encode(folder));
  assert.equal(run("index"), "i");
  assert.match(run("add", folder, "node", 1), /^!\t/);
});

test("compile local TSX, preserve metadata, reject traversal, retain a working release on failure", t => {
  const { home, run } = fixture(t);
  const local = join(home, "Bob's test extension");
  const extensions = join(home, "raycast-extensions");
  const target = join(extensions, "fixture");
  mkdirSync(join(local, "src"), { recursive: true });
  mkdirSync(join(local, "assets"));
  writeFileSync(join(local, "assets", "logo.svg"), "<svg/>");
  const pkg = {
    name: "fixture", title: "Fixture", description: "Test", author: "Test",
    icon: "logo.svg", keywords: ["all"], devDependencies: { react: "^18.2.0" },
    preferences: [{ name: "pref", type: "checkbox", default: false }],
    commands: [{ name: "show", title: "Show", keywords: ["command"] }, { name: "run", mode: "no-view" }],
    dependencies: { "@raycast/api": "1.0.0" }, scripts: { postinstall: "exit 1" },
  };
  const save = () => writeFileSync(join(local, "package.json"), JSON.stringify(pkg));
  save();
  const src = join(local, "src", "show.tsx");
  writeFileSync(src, 'import { List } from "@raycast/api"; export default function App() { return <List />; }');
  writeFileSync(join(local, "src", "run.ts"), "export default async function run() {}");
  assert.equal(run("install", local).method, "installed");
  assert.equal(existsSync(join(local, "node_modules")), false);
  const manifest = JSON.parse(readFileSync(join(target, "manifest.json")));
  assert.equal(manifest.reactMajor, 18);
  assert.equal(manifest.commands.length, 2);
  assert.equal(manifest.commands[1].mode, "no-view");
  assert.deepEqual(manifest.commands[0].keywords, ["all", "command"]);
  assert.deepEqual(manifest.preferences, pkg.preferences);
  assert.equal(readFileSync(manifest.icon, "utf8"), "<svg/>");
  const index = join(target, "commands.tsv");
  const expected = encode("fixture", "show", "Show", "Fixture", manifest.icon, "view",
    "fixture show Fixture Show all command", "fixture", "run", "run", "Fixture", manifest.icon,
    "no-view", "fixture run Fixture all");
  assert.equal(readFileSync(index, "utf8"), expected);
  rmSync(index);
  assert.equal(run("index"), "i");
  assert.equal(readFileSync(index, "utf8"), expected);
  const bundle = join(target, "show.cjs");
  const compiled = readFileSync(bundle, "utf8");
  assert.match(compiled, /require\("@raycast\/api"\)/);
  assert.match(compiled, /require\("react\/jsx-runtime"\)/);
  writeFileSync(src, "export default (");
  assert.equal(run("install", local, "node", 1).method, "error");
  assert.equal(readFileSync(bundle, "utf8"), compiled);
  assert.equal(readFileSync(index, "utf8"), expected);
  pkg.commands[0].name = "../escape";
  save();
  assert.match(run("install", local, "node", 1).params.message, /Invalid extension or command/);
  pkg.name = "../escape";
  save();
  assert.match(run("install", local, "node", 1).params.message, /Invalid extension or command/);
  assert.deepEqual(readdirSync(extensions), ["fixture"]);
});

test("import an already compiled Raycast config directory with Bun", t => {
  const { home, run } = fixture(t);
  const source = join(home, ".config", "raycast", "extensions", "123");
  mkdirSync(source, { recursive: true });
  writeFileSync(join(source, "package.json"), JSON.stringify({
    name: "menu", title: "Menu", commands: [{ name: "extra", mode: "menu-bar" }],
  }));
  writeFileSync(join(source, "extra.js"), 'module.exports = require("@raycast/api").MenuBarExtra;');
  assert.equal(run("install", "~/.config/raycast/extensions/123", "bun").method, "installed");
  const manifest = JSON.parse(readFileSync(join(home, "raycast-extensions", "menu", "manifest.json")));
  assert.equal(manifest.reactMajor, 19);
  assert.equal(manifest.commands[0].mode, "menu-bar");
  const title = "Menu\twith\nline breaks\\";
  writeFileSync(join(source, "package.json"), JSON.stringify({
    name: "menu", title, commands: [{ name: "extra", mode: "menu-bar" }],
  }));
  assert.equal(run("add", source, "bun"), encode("a", "Installed " + title));
  const dir = join(home, "raycast-extensions", "menu");
  const index = readFileSync(join(dir, "commands.tsv"), "utf8");
  assert.equal(index, encode("menu", "extra", "extra", title, "", "menu-bar", "menu extra " + title));
  writeFileSync(join(dir, "manifest.json"), "{");
  assert.match(run("index", undefined, "node", 1), /^!\t/);
  assert.equal(readFileSync(join(dir, "commands.tsv"), "utf8"), index);
});

test("installed package retains Raycast metadata without npm lifecycle hooks", t => {
  const { home, run } = fixture(t);
  const source = join(home, "source");
  const target = join(home, "raycast-extensions", "runtime");
  mkdirSync(join(source, "src", "tools"), { recursive: true });
  const pkg = {
    name: "runtime", title: "Runtime", owner: "team", author: { name: "Author" },
    preferences: [{ name: "token", type: "password", required: true }],
    commands: [{
      name: "query", title: "Query", mode: "view",
      arguments: [{ name: "text", type: "text", placeholder: "Text", required: true }],
      preferences: [{ name: "enabled", type: "checkbox", default: false }],
    }],
    tools: [{ name: "lookup", title: "Look Up", description: "Find a record" }],
    devDependencies: { react: ">=18.2.0 <19" },
    scripts: { preinstall: "exit 1", postinstall: "exit 1" },
  };
  writeFileSync(join(source, "package.json"), JSON.stringify(pkg));
  writeFileSync(join(source, "src", "query.ts"), "export default () => null");
  writeFileSync(join(source, "src", "tools", "lookup.ts"), "export default () => []");
  assert.equal(run("install", source).method, "installed");
  const installed = JSON.parse(readFileSync(join(target, "package.json")));
  const manifest = JSON.parse(readFileSync(join(target, "manifest.json")));
  assert.equal(installed.scripts, undefined);
  assert.equal(installed.devDependencies, undefined);
  assert.deepEqual(installed.commands, pkg.commands);
  for (const record of [installed, manifest]) {
    assert.equal(record.name, pkg.name);
    assert.equal(record.owner, pkg.owner);
    assert.equal(record.author?.name ?? record.author, pkg.author.name);
    assert.deepEqual(record.preferences, pkg.preferences);
    assert.deepEqual(record.commands[0].preferences, pkg.commands[0].preferences);
    assert.deepEqual(record.commands[0].arguments, pkg.commands[0].arguments);
    assert.deepEqual(record.tools, pkg.tools);
  }
  assert.equal(manifest.reactMajor, 18);
  assert.equal(manifest.author, pkg.author.name);
  assert.equal(readFileSync(join(target, "commands.tsv"), "utf8").split("\t").length, 7);
});

test("tsconfig, JSX, package export conditions, node builtins and asset imports survive bundling", t => {
  const { home, run } = fixture(t);
  const source = join(home, "source");
  const src = join(source, "src");
  mkdirSync(join(src, "data"), { recursive: true });
  writeFileSync(join(source, "package.json"), JSON.stringify({
    name: "imports", commands: [{ name: "view" }], dependencies: { react: "^19.0.0" },
    exports: { "./values": { import: "./src/value.mjs", require: "./src/value.cjs" } },
  }));
  writeFileSync(join(source, "tsconfig.json"), JSON.stringify({
    compilerOptions: { baseUrl: "./src", paths: { "@data/*": ["data/*"] }, jsx: "react-jsx" },
  }));
  writeFileSync(join(src, "value.mjs"), 'export default "ESM"');
  writeFileSync(join(src, "value.cjs"), 'module.exports = "CJS"');
  writeFileSync(join(src, "data", "info.json"), '{"id":42}');
  writeFileSync(join(src, "note.txt"), "plain text");
  writeFileSync(join(src, "icon.svg"), "<svg/>");
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6E0AAAAASUVORK5CYII=";
  writeFileSync(join(src, "icon.png"), Buffer.from(png, "base64"));
  writeFileSync(join(src, "view.tsx"), `
    import { basename } from "node:path";
    import fromImport from "imports/values";
    import info from "@data/info.json";
    import note from "note.txt";
    import svg from "./icon.svg";
    import png from "./icon.png";
    const fromRequire = require("imports/values");
    export default () => <output values={[basename("/a/b"), fromImport, fromRequire, info.id, note, svg, png]} />;
  `);
  assert.equal(run("install", source).method, "installed");
  const target = join(home, "raycast-extensions", "imports");
  assert.equal(JSON.parse(readFileSync(join(target, "manifest.json"))).reactMajor, 19);
  // Resolve host React from the worker directory, as worker.mjs does.
  const mod = { exports: {} };
  new Function("module", "exports", "require", readFileSync(join(target, "view.cjs"), "utf8"))(
    mod, mod.exports, createRequire(import.meta.url));
  const { values } = mod.exports.default().props;
  assert.deepEqual(values.slice(0, 5), ["b", "ESM", "CJS", 42, "plain text"]);
  assert.match(values[5], /^data:image\/svg\+xml[;,]/);
  assert.equal(values[6], "data:image/png;base64," + png);
});

test("stale npm index retry keeps production dependencies and --ignore-scripts", t => {
  const { home, run } = fixture(t, { localNpm: true });
  const source = join(home, "source");
  mkdirSync(source);
  writeFileSync(join(source, "package.json"), JSON.stringify({
    name: "deps", commands: [{ name: "run", mode: "no-view" }],
    dependencies: { "@raycast/api": "1.0.0", react: "18.3.1", helper: "1.0.0" },
    devDependencies: { lint: "1.0.0" }, scripts: { install: "exit 1" },
  }));
  writeFileSync(join(source, ".npmrc"), "ignore-scripts=false\n");
  writeFileSync(join(source, "run.js"), 'module.exports = require("helper")');
  // Capture the real bootstrap invocation and populate its package root
  // locally. No npm registry, global cache or external code is involved.
  writeFileSync(join(home, "npm"), `#!/usr/bin/env node
    const fs = require("node:fs");
    const pkg = JSON.parse(fs.readFileSync("package.json"));
    if (process.argv.includes("--prefer-offline")) {
      console.error("npm error code ETARGET");
      process.exit(1);
    }
    fs.writeFileSync(process.env.HOME + "/install.json", JSON.stringify({
      pkg, args: process.argv.slice(2), config: fs.existsSync(".npmrc"),
    }));
    fs.mkdirSync("node_modules/helper", { recursive: true });
    fs.writeFileSync("node_modules/helper/index.js", 'module.exports = () => "bundled"');
  `, { mode: 0o755 });
  assert.equal(run("install", source).method, "installed");
  const { pkg, args, config } = JSON.parse(readFileSync(join(home, "install.json")));
  assert.deepEqual(pkg.dependencies, { helper: "1.0.0" });
  assert.equal(pkg.scripts, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.equal(config, false);
  assert(args.includes("--ignore-scripts"));
  assert(args.includes("--omit=dev"));
  assert(args.includes("--prefer-online"));
  const target = join(home, "raycast-extensions", "deps");
  assert.equal(createRequire(import.meta.url)(join(target, "run.cjs"))(), "bundled");
  assert.equal(existsSync(join(target, "node_modules")), false);
});

test("legacy indexes accept appearance-specific and already-prefixed icons without traversal", t => {
  const { home, run } = fixture(t);
  const target = join(home, "raycast-extensions", "legacy");
  mkdirSync(join(target, "assets"), { recursive: true });
  const manifest = {
    name: "legacy", icon: { light: "light.png", dark: "dark.png" },
    commands: [{ name: "one" }, { name: "two", icon: { dark: "assets/night.png" } }],
  };
  const save = () => writeFileSync(join(target, "manifest.json"), JSON.stringify(manifest));
  save();
  assert.equal(run("index"), "i");
  const read = () => readFileSync(join(target, "commands.tsv"), "utf8").split("\t");
  const index = read();
  assert.equal(index[4], join(target, "assets", "light.png"));
  assert.equal(index[11], join(target, "assets", "night.png"));
  writeFileSync(join(target, ".subtitles.json"), JSON.stringify({ one: "Active", two: "" }));
  assert.equal(run("index"), "i");
  index[3] = "Active";
  index[6] += " Active";
  index[10] = "";
  assert.deepEqual(read(), index);
  manifest.commands[1].icon = { dark: "../escape.png" };
  save();
  assert.match(run("index", undefined, "node", 1), /^!\tInvalid extension asset path/);
  assert.deepEqual(read(), index);
});

test("recover only missing registry imports declared in devDependencies or a root lock entry", t => {
  const { home, run } = fixture(t, { localNpm: true });
  const source = join(home, "source");
  mkdirSync(source);
  writeFileSync(join(source, "package.json"), JSON.stringify({
    name: "recover", commands: [{ name: "test" }],
    devDependencies: { helper: "^1.2.3", unused: "^1.0.0", local: "file:../local" },
  }));
  writeFileSync(join(source, "package-lock.json"), JSON.stringify({ packages: {
    "node_modules/@demo/peer": { version: "2.3.4" },
    "node_modules/a/node_modules/nested": { version: "1.0.0" },
  } }));
  writeFileSync(join(home, "npm"), `#!/usr/bin/env node
    const fs = require("node:fs");
    const { dependencies } = JSON.parse(fs.readFileSync("package.json"));
    fs.appendFileSync(process.env.HOME + "/packages", JSON.stringify(dependencies) + "\\n");
    for (const [name, version] of Object.entries(dependencies)) {
      fs.mkdirSync("node_modules/" + name, { recursive: true });
      fs.writeFileSync("node_modules/" + name + "/index.js", "module.exports = " + JSON.stringify(version));
    }
  `, { mode: 0o755 });
  const entry = join(source, "test.js");
  writeFileSync(entry, 'module.exports = [require("helper/index"), require("@demo/peer")]');
  assert.equal(run("install", source).method, "installed");
  const output = join(home, "raycast-extensions", "recover", "test.cjs");
  assert.deepEqual(createRequire(import.meta.url)(output), ["^1.2.3", "2.3.4"]);
  writeFileSync(entry, 'require("local"); require("nested"); require("undeclared");');
  assert.match(run("install", source, "node", 1).params.message, /Could not resolve/);
  const installs = readFileSync(join(home, "packages"), "utf8").trim().split("\n").map(line => JSON.parse(line));
  assert.deepEqual(installs, [{ helper: "^1.2.3", "@demo/peer": "2.3.4" }]);
});

test("Swift and Rust imports leave JS paths usable and report unavailable bindings on use", async t => {
  const { home, run } = fixture(t);
  const source = join(home, "source");
  mkdirSync(source);
  writeFileSync(join(source, "package.json"), JSON.stringify({ name: "bindings", commands: [{ name: "test" }] }));
  writeFileSync(join(source, "test.ts"), `
    import { readNative } from "swift:../swift";
    export const fallback = () => "JS";
    export const read = () => readNative();
    export const load = async () => (await import("rust:../rust")).query;
  `);
  assert.equal(run("install", source).method, "installed");
  const app = createRequire(import.meta.url)(join(home, "raycast-extensions", "bindings", "test.cjs"));
  assert.equal(app.fallback(), "JS");
  assert.throws(() => app.read(), /swift:.*unavailable/);
  const query = await app.load();
  assert.throws(() => query(), /rust:.*unavailable/);
});
