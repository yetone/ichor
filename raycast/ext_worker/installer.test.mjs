import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), "ichorcast installer-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  function run(op, value, runtime = "node", status = 0) {
    const result = spawnSync(runtime, [fileURLToPath(new URL("./installer.mjs", import.meta.url)), op, value], {
      env: { ...process.env, HOME: home, ICHORCAST_HOME: home, ICHORCAST_OFFLINE: "1" },
      encoding: "utf8", timeout: 30000,
    });
    assert.equal(result.status, status, result.stderr + result.stdout);
    const lines = result.stdout.trim().split("\n");
    assert.equal(lines.length, 1, "stdout is reserved for JSON-RPC");
    const rpc = JSON.parse(lines[0]);
    assert.equal(rpc.jsonrpc, "2.0");
    return rpc;
  }
  return { home, run };
}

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
  const bundle = join(target, "show.cjs");
  const compiled = readFileSync(bundle, "utf8");
  assert.match(compiled, /require\("@raycast\/api"\)/);
  assert.match(compiled, /require\("react\/jsx-runtime"\)/);
  writeFileSync(src, "export default (");
  assert.equal(run("install", local, "node", 1).method, "error");
  assert.equal(readFileSync(bundle, "utf8"), compiled);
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
});
