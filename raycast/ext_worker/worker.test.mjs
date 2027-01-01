import assert from "node:assert/strict";
import test from "node:test";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createStorage } from "./storage.cjs";
import { Icon, tokens } from "./icons.cjs";
import { createImages } from "./images.cjs";

const here = dirname(fileURLToPath(import.meta.url));

function temporary(t) {
  const dir = mkdtempSync(join(tmpdir(), "ichor worker-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

async function fixture(t, runtime, major) {
  const home = temporary(t);
  const dir = join(home, "raycast-extensions", "fixture");
  const data = join(home, "ext_data", "fixture");
  const sqlite = join(home, "example.db");
  mkdirSync(dir, { recursive: true });
  const commands = [
    { name: "view", mode: "view" },
    { name: "sql", mode: "view" },
    { name: "helpers", mode: "view" },
    { name: "topics", mode: "view" },
    { name: "actions", mode: "view" },
    { name: "handoff", mode: "no-view", subtitle: "Original" },
    { name: "receiver", mode: "view", arguments: [{ name: "text", type: "text", required: true }] },
    { name: "picker", mode: "view" }, { name: "secure", mode: "view" },
    { name: "inactive", mode: "menu-bar" }, { name: "gallery", mode: "view" },
    { name: "afterClose", mode: "no-view", preferences: [
      { name: "username", type: "textfield", required: true, default: "existing" },
    ] },
    { name: "menu", mode: "menu-bar" },
    { name: "run", mode: "no-view", preferences: [{ name: "required", type: "password", required: true }],
      arguments: [{ name: "query", type: "text", required: true }] },
    { name: "authorize", mode: "no-view" }, { name: "restart", mode: "no-view" },
  ].map(c => ({ ...c, entry: "bundle.cjs" }));
  const preferences = [{ name: "enabled", type: "checkbox", default: false }];
  writeFileSync(join(dir, "manifest.json"), JSON.stringify({ name: "fixture", reactMajor: major, commands, preferences }));
  await build({
    absWorkingDir: here, entryPoints: ["fixtures/commands.jsx"], outfile: join(dir, "bundle.cjs"),
    bundle: true, platform: "node", format: "cjs", jsx: "automatic", external: ["react", "@raycast/api"],
    alias: major === 18 ? { "@raycast/utils": "@raycast/utils1" } : {},
  });
  const server = createServer((req, res) => res.writeHead(200, { "Content-Type": "application/json" }).end('{"value":"fetch"}'));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const session = {};
  function start(name, native = false) {
    const child = spawn(runtime, [join(here, "worker.mjs"), "fixture", name, "light", ...(native ? ["--native"] : [])], {
      env: { ...process.env, ...session, ICHOR_NUI_HEADLESS: "1", ICHORCAST_HOME: home,
        FIXTURE_SQLITE: sqlite, FIXTURE_URL: "http://127.0.0.1:" + server.address().port },
    });
    const exited = once(child, "exit");
    t.after(() => { if (child.exitCode == null) child.kill("SIGKILL"); });
    const packets = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
    let logs = "";
    child.stderr.on("data", chunk => { logs += chunk; });
    const send = packet => child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...packet }) + "\n");
    async function next(expected, condition = () => true) {
      for (;;) {
        let timer;
        const timeout = new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("Waiting for " + expected + ": " + logs)), 6000);
        });
        const { done, value } = await Promise.race([packets.next(), timeout]).finally(() => clearTimeout(timer));
        assert.equal(done, false, logs);
        if (native) {
          assert.doesNotMatch(value, /^!\t/, logs);
          if (value === expected) return value;
          if (value.startsWith(expected + "\t") && condition(value)) return value;
          assert.match(value, /^[VB]\t/);
          continue;
        }
        const packet = JSON.parse(value);
        assert.equal(packet.jsonrpc, "2.0");
        assert.notEqual(packet.method, "error", packet.params?.message + "\n" + logs);
        if (packet.method === expected && condition(packet.params)) return packet;
        if (packet.method !== "render") assert.fail("Unexpected packet: " + value);
      }
    }
    return {
      data,
      line: next,
      sendLine: line => child.stdin.write(line + "\n"),
      event: (method, params = {}) => send({ method, params }),
      action: (node, values) => send({ method: "action", params: { id: node.id, values } }),
      async expect(method, result, condition) {
        const packet = await next(method, condition);
        if (packet.id != null) send({ id: packet.id, result: result ?? true });
        return packet.params;
      },
      render: async condition => (await next("render", condition)).params,
      async close() {
        child.stdin.end();
        assert.deepEqual(await exited, [0, null], logs);
      },
    };
  }
  return Object.assign(start, { sqlite, data, dir, home, session });
}

test("Icon enum and native rendering tokens cover the installed official API", () => {
  const types = readFileSync(join(here, "node_modules/@raycast/api/types/index.d.ts"), "utf8");
  const declarations = types.match(/enum Icon \{([^}]+)\}/)[1];
  const missing = [];
  for (const [, key, value] of declarations.matchAll(/(\w+) = "([^"]+)"/g)) {
    if (Icon[key] !== value || !tokens.has(value)) missing.push(key);
  }
  assert.deepEqual(missing, []);
});

test("LRU capacity, subscriptions and extension isolation", async t => {
  const home = temporary(t);
  const a = createStorage(join(home, "first"));
  const b = createStorage(join(home, "second"));
  await a.LocalStorage.setItem("__proto__", "safe");
  assert.equal(await b.LocalStorage.getItem("__proto__"), undefined);
  assert.equal(await a.LocalStorage.getItem("__proto__"), "safe");
  const cache = new a.Cache({ capacity: 4 });
  cache.set("a", "aa");
  cache.set("b", "bb");
  assert.equal(new b.Cache().has("a"), false);
  await new Promise(resolve => setTimeout(resolve, 10));
  cache.get("a");
  cache.set("c", "cc");
  assert.equal(cache.has("a"), true);
  assert.equal(cache.has("b"), false);
  assert.equal(cache.has("c"), true);
  const other = new a.Cache();
  const events = [];
  const unsubscribe = other.subscribe((...args) => events.push(args));
  cache.set("x", "x");
  unsubscribe();
  cache.clear();
  assert.deepEqual(events, [["x", "x"]]);
  assert.ok(other.isEmpty);
});

test("remote image hosts require opt-in, with deduplication and local paths", async t => {
  const supportPath = temporary(t);
  let refresh;
  const rendered = new Promise(resolve => { refresh = resolve; });
  const remote = "https://images.example.com/avatar.png";
  const requests = [];
  const bytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6E0AAAAASUVORK5CYII=", "base64");
  const request = async (url, options) => {
    requests.push({ url, options });
    return new Response(bytes, { headers: { "Content-Type": "image/png" } });
  };
  const disabled = createImages({ supportPath, refresh, request, hosts: "" });
  assert.equal(disabled(remote, "@fallback"), "@fallback");
  const image = createImages({ supportPath, refresh, request, hosts: "images.example.com" });
  for (const url of ["http://images.example.com/", "https://images.example.com.evil.invalid/",
    "https://user@images.example.com/", "https://images.example.com:444/", "data:image/svg+xml,<svg/>"]) {
    assert.equal(image(url, "@fallback"), "@fallback");
  }
  image(remote);
  image(remote);
  await rendered;
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, remote);
  assert.equal(requests[0].options.redirect, "error");
  assert.equal(requests[0].options.credentials, "omit");
  assert.deepEqual(readFileSync(image(remote)), bytes);
});

test("inline icons reject active, external and oversized SVG", { timeout: 4000 }, async t => {
  const supportPath = temporary(t);
  let refresh;
  const ready = new Promise(resolve => { refresh = resolve; });
  const image = createImages({ supportPath, refresh });
  const svg = content => "data:image/svg+xml," + encodeURIComponent(
    '<svg width="100" height="100">' + content + '</svg>');
  const invalid = ['<script>alert(1)</script>', '<circle onload="alert(1)"/>',
    '<circle fill="url(https://example.org/)"/>', '<image href="file:///etc/hosts"/>',
    '<path style="fill:red"/>', '<text>&external;</text>', '<svg width="5000" height="5000"></svg>'];
  for (const value of invalid) image(svg(value));
  const allowed = svg('<circle cx="50" cy="50" r="20" fill="red"/>');
  image(allowed);
  await ready;
  assert.match(image(allowed), /\.svg$/);
  for (const value of invalid) assert.equal(image(svg(value)), "@sf:photo");
  assert.equal(readdirSync(join(supportPath, "images")).length, 1);
});

for (const runtime of ["node", "bun"]) {
  test(runtime + " command handoff passes arguments, context, fallback and drafts through real withAccessToken", async t => {
    const start = await fixture(t, runtime, 19);
    const { Cache } = createStorage(start.data);
    new Cache({ namespace: "ichorcast.runtime" }).set("draft-receiver", '{"title":"resume"}');
    const app = start("handoff");
    const detail = await app.render();
    assert.equal(detail.type, "Detail");
    const props = JSON.parse(detail.props.markdown);
    assert.deepEqual(props.arguments, { text: "argument" });
    assert.equal(props.fallbackText, "fallback");
    assert.deepEqual(props.launchContext, { key: 42 });
    assert.deepEqual(props.draftValues, { title: "resume" });
    assert.equal(props.launchType, "userInitiated");
    const index = readFileSync(join(start.dir, "commands.tsv"), "utf8").split("\t");
    assert.equal(index[index.indexOf("handoff") + 2], "Test\\tmetadata");
    const { commands } = JSON.parse(readFileSync(join(start.dir, "manifest.json")));
    assert.equal(commands.find(c => c.name === "handoff").subtitle, "Original");
    await app.close();

    const native = start("handoff", true);
    const frame = await native.line("V");
    assert.match(frame, /^V\tDetail\t.*\tM\t0\t\t\tPlain metadata\t/);
    await native.close();
  });

  test(runtime + " native OAuthService renders consent before opening a browser and reports denied opens", async t => {
    const start = await fixture(t, runtime, 19);
    const app = start("secure", true);
    const consent = await app.line("V");
    assert.match(consent, /^V\tDetail\t/);
    assert.match(consent, /Sign in.*GitHub/i);
    assert.doesNotMatch(consent, /code_challenge|redirect_uri|code_verifier/);
    app.sendLine("E\t0");
    assert.match(await app.line("T"), /^T\t2\t.+/);
    await app.close();
  });

  test(runtime + " tooltip icons, enableFiltering, date action, link accessory and pop", async t => {
    const start = await fixture(t, runtime, 19);
    const app = start("picker");
    const list = await app.render();
    assert.equal(list.props.filtering, true);
    const item = list.children[1].children[0];
    assert.equal(item.props.icon, "@sf:checkmark.circle");
    const push = item.props.actions.children[0];
    app.action(push);
    const form = await app.render(node => node.type === "Form");
    app.action(form.props.searchBarAccessory);
    assert.equal((await app.expect("open")).target, "https://example.org/");
    const [pick, pop, snippet] = form.props.actions.children;
    assert.ok(!Object.hasOwn(snippet.props, "snippet"));
    app.action(snippet);
    assert.deepEqual(await app.expect("createSnippet"), { name: "Snippet", keyword: "test", text: "Text\nwith a tab\t" });
    app.action(pick);
    const day = "2027-01-01T00:00:00.000Z";
    assert.equal((await app.expect("pickDate", day)).time, false);
    assert.equal((await app.expect("hud")).title, day);
    app.action(pop);
    assert.equal((await app.render(node => node.type === "List")).depth, 1);
    await app.close();

    const native = start("picker", true);
    const frame = await native.line("V");
    assert.match(frame, /^V\tList\t.*\tResults\t/);
    assert.doesNotMatch(frame, /Empty Section/);
    native.sendLine("E\t0");
    assert.match(await native.line("V", line => line.startsWith("V\tForm\t")), /\tA\tInstructions\t/);
    native.sendLine("E\t2");
    assert.equal(await native.line("S"), "S\tSnippet\ttest\tText\\nwith a tab\\t");
    await native.close();

    const grid = start("gallery");
    assert.equal((await grid.render(node => node.type === "Grid")).props.columns, 6);
    await grid.close();
  });

  test(runtime + " inactive menu command updates metadata once and keeps preferences accessible", async t => {
    const start = await fixture(t, runtime, 19);
    const native = start("inactive", true);
    assert.equal(await native.line("u"), "u");
    const frame = await native.line("V");
    assert.match(frame, /^V\tMenuBarExtra\t.*\tZ\t.*inactive.*\tA\tCommand Preferences\t/);
    assert.equal(frame.split("\t")[12], "");
    native.sendLine("E\t1");
    assert.match(await native.line("V"), /^V\tPreferences\t/);
    native.sendLine("E\t0");
    assert.match(await native.line("V"), /^V\tMenuBarExtra\t/);
    await native.close();
  });

  for (const major of [18, 19]) {
    test(runtime + " React " + major + " / real utils hooks, slots, navigation, form, menu", { timeout: 25000 }, async t => {
      const start = await fixture(t, runtime, major);
      const app = start("view");
      const row = list => list.children[1].children[0];
      const list = await app.render(node => !node.props.isLoading);
      assert.equal(list.type, "List");
      assert.equal(list.props.filtering, false);
      assert.equal(list.props.searchBarAccessory.type, "List.Dropdown");
      assert.equal(row(list).props.title, "promise:cached:fetch:exec::-:all");
      assert.equal(row(list).props.subtitle, "1");
      assert.equal(row(list).props.icon.source, "@sf:checkmark.circle");
      assert.equal(row(list).props.detail.props.metadata.children[2].children[0].props.text, "One");
      app.event("select", { id: "row" });
      app.event("dropdown", { value: "some" });
      app.event("search", { text: "abc" });
      const selected = await app.render(node => row(node).props.title.endsWith(":ABC:row:some"));
      const section = row(selected).props.actions.children[0];
      assert.equal(section.props.title, "Actions");
      const [push, submenu] = section.children;
      assert.equal(push.props.shortcut.key, "n");
      app.event("submenu", { id: submenu.id });
      const ready = await app.render(node => row(node).props.actions.children[0].children[1].children[0].props.title === "Ready");
      app.action(row(ready).props.actions.children[0].children[1].children[0]);
      assert.equal((await app.expect("clipboardCopy")).text, "nested");
      app.action(push);
      const grid = await app.render(node => node.type === "Grid");
      assert.equal(grid.depth, 2);
      assert.equal(grid.props.columns, 4);
      const [color, image] = grid.children[1].children;
      assert.deepEqual(color.props.content, { color: "#36c684", tooltip: "Green" });
      assert.match(image.props.content.source, /assets\/photo.png$/);
      const [edit, detail] = image.props.actions.children;
      app.action(detail);
      const detailView = await app.render(node => node.type === "Detail");
      assert.equal(detailView.depth, 3);
      assert.equal(detailView.props.metadata.children[0].props.text, "Example");
      app.event("pop");
      assert.equal((await app.render(node => node.type === "Grid")).id, grid.id);
      app.action(edit);
      const form = await app.render(node => node.type === "Form");
      assert.equal(form.children.length, 10);
      assert.equal(form.children[0].props.value, "value");
      assert.equal(form.children[4].props.value, "g");
      app.event("change", { id: "secret", value: "not-in-drafts" });
      app.event("change", { id: "tags", value: ["blue"] });
      app.event("change", { id: "title", value: "changed" });
      const changed = await app.render(node => node.children[0].props.value === "changed");
      const { Cache } = createStorage(app.data);
      const draft = JSON.parse(new Cache({ namespace: "ichorcast.runtime" }).get("draft-view"));
      assert.equal(draft.title, "changed");
      assert.deepEqual(draft.tags, ["blue"]);
      assert.ok(!Object.hasOwn(draft, "secret"));
      app.action(changed.props.actions.children[0], { title: "changed", day: "2025-01-01", files: ["/tmp/test"] });
      assert.equal((await app.expect("hud")).title, "Saved changed");
      assert.equal((await app.render(node => node.type === "Grid")).depth, 2);
      const saved = JSON.parse(JSON.parse(readFileSync(join(app.data, "storage.json"))).saved);
      assert.equal(saved.day, "2025-01-01T00:00:00.000Z");
      assert.deepEqual(saved.tags, ["blue"]);
      assert.deepEqual(saved.files, ["/tmp/test"]);
      app.event("pop");
      assert.equal((await app.render(node => node.type === "List")).id, list.id);
      await app.close();

      const menu = start("menu");
      const extra = await menu.render();
      assert.equal(extra.type, "MenuBarExtra");
      menu.action(extra.children[0].children[0].children[0]);
      assert.equal((await menu.render()).props.title, "left-click");
      await menu.close();
    });
  }
  test(runtime + " no-view / prefs, RPC, toast, OAuth loopback, restart", { timeout: 20000 }, async t => {
    const start = await fixture(t, runtime, 19);
    const app = start("run");
    const pref = await app.expect("preferences");
    assert.equal(pref.fields[0].value, false);
    app.event("preferences", { values: { required: "" } });
    assert.equal((await app.expect("preferences")).fields[1].required, true);
    app.event("preferences", { values: { required: "ok" } });
    assert.equal((await app.expect("preferences")).arguments, true);
    app.event("preferences", { values: { query: "test" } });
    assert.equal((await app.expect("clipboardCopy")).text, "copied");
    await app.expect("clipboardRead", "copied");
    await app.expect("clipboardRead", "copied");
    assert.equal((await app.expect("clipboardPaste")).text, "pasted");
    await app.expect("clipboardClear");
    await app.expect("getSelectedText", "selected");
    await app.expect("getSelectedFinderItems", [{ path: "/tmp" }]);
    await app.expect("getApplications", [{ name: "App" }]);
    assert.equal((await app.expect("confirmAlert")).destructive, true);
    assert.equal((await app.expect("toast")).style, "ANIMATED");
    assert.equal((await app.expect("toast")).title, "Ready");
    assert.equal((await app.expect("toast")).message, "Complete");
    assert.equal((await app.expect("toast")).style, "SUCCESS");
    await app.expect("hideToast");
    assert.equal((await app.expect("hud")).title, "Finished");
    await app.expect("done");
    await app.close();

    if (process.platform === "darwin") {
      // SSH test sessions cannot necessarily write the login Keychain. Use a
      // real, disposable keychain for the two workers sharing this fixture.
      const directory = mkdtempSync("/tmp/ichorcast-oauth-");
      const keychain = join(directory, "test.keychain-db");
      const password = crypto.randomUUID();
      const security = (...args) => {
        const result = spawnSync("/usr/bin/security", [...args, keychain]);
        assert.equal(result.status, 0, result.stderr.toString());
      };
      security("create-keychain", "-p", password);
      t.after(() => {
        security("delete-keychain");
        rmSync(directory, { recursive: true, force: true });
      });
      security("unlock-keychain", "-p", password);
      start.session.ICHORCAST_OAUTH_KEYCHAIN = keychain;
    }
    const oauth = start("authorize");
    const { target } = await oauth.expect("open");
    const params = new URL(target).searchParams;
    assert.equal(params.get("code_challenge_method"), "S256");
    const callback = new URL(params.get("redirect_uri"));
    assert.equal(callback.hostname, "127.0.0.1");
    callback.searchParams.set("code", "granted");
    callback.searchParams.set("state", "wrong");
    assert.equal((await fetch(callback)).status, 400);
    callback.searchParams.set("state", params.get("state"));
    assert.equal((await fetch(callback)).status, 200);
    await oauth.expect("done");
    const tokenFile = readdirSync(oauth.data).find(file => file.startsWith("oauth-"));
    const path = join(oauth.data, tokenFile);
    assert.doesNotMatch(readFileSync(path, "utf8"), /secret-token|refresh/);
    if (process.platform !== "win32") assert.equal(statSync(path).mode & 0o777, 0o600);
    await oauth.close();
    const restart = start("restart");
    await restart.expect("done");
    await restart.close();
  });
  test(runtime + " uncontrolled search dropdown reports a valid initial selection and restores changes", async t => {
    const start = await fixture(t, runtime, 19);
    const { Cache } = createStorage(start.data);
    new Cache({ namespace: "ichorcast.runtime" }).set("value-topics-List.Dropdown", '"removed"');
    const app = start("topics");
    const first = await app.render(frame => frame.props.navigationTitle !== "pending");
    assert.equal(first.props.navigationTitle, "recent");
    app.event("dropdown", { value: "best" });
    assert.equal((await app.render()).props.navigationTitle, "best");
    await app.close();
    const next = start("topics");
    const restored = await next.render(frame => frame.props.navigationTitle !== "pending");
    assert.equal(restored.props.navigationTitle, "best");
    await next.close();
  });
  test(runtime + " utils icons, useLocalStorage, AppleScript and showFailureToast", async t => {
    const start = await fixture(t, runtime, 19);
    const app = start("helpers");
    const list = await app.render(node => !node.props.isLoading &&
      node.children.slice(1).every(item => item.props.icon.endsWith(".svg")));
    const [empty, avatar, progress] = list.children;
    assert.equal(empty.type, "List.EmptyView");
    assert.equal(avatar.props.title, "0");
    assert.match(readFileSync(avatar.props.icon, "utf8"), />AL<\/text>/);
    assert.match(readFileSync(progress.props.icon, "utf8"), /<path .*stroke="#ff6363"/);
    app.action(avatar.props.actions.children[0]);
    const toast = await app.expect("toast");
    assert.equal(toast.style, "FAILURE");
    assert.equal(toast.title, "Fixture failure");
    await app.close();
    const restart = start("helpers");
    assert.equal((await restart.render(node => !node.props.isLoading)).children[1].props.title, "1");
    await restart.close();
  });
  test(runtime + " utils 2 useSQL reads a real SQLite database", async t => {
    const { DatabaseSync } = await import("node:sqlite");
    const start = await fixture(t, runtime, 19);
    const db = new DatabaseSync(start.sqlite);
    db.exec("CREATE TABLE sample(value TEXT); INSERT INTO sample VALUES ('real row')");
    db.close();
    const app = start("sql");
    const result = await app.render(node => !node.props.isLoading);
    assert.equal(result.props.markdown, "real row");
    await app.close();
  });
  test(runtime + " validates edits and keeps no-view RPC alive after close and pop", async t => {
    const start = await fixture(t, runtime, 19);
    const app = start("afterClose");
    assert.equal((await app.expect("preferences")).fields[1].value, "existing");
    app.event("preferences", { values: { username: "" } });
    assert.equal((await app.expect("preferences")).fields[1].value, "");
    assert.equal(readdirSync(app.data).some(path => path.startsWith("preferences")), false);
    app.event("preferences", { values: { username: "ready" } });
    assert.deepEqual(await app.expect("closeMainWindow"), {
      clearRootSearch: true, popToRootType: "immediate", deferUntilDone: true,
    });
    assert.equal((await app.expect("clipboardCopy")).text, "after close");
    assert.deepEqual(await app.expect("popToRoot"), { clearSearchBar: true, deferUntilDone: true });
    assert.equal((await app.expect("hud")).title, "after pop");
    assert.equal((await app.expect("done")).closeMainWindow, true);
    await app.close();
  });
  test(runtime + " action callbacks, Open With navigation, preferences and toast actions", async t => {
    const start = await fixture(t, runtime, 19);
    const app = start("actions");
    const first = await app.render();
    assert.equal(first.props.navigationTitle, "Disabled");
    const panel = node => node.children[0].props.actions.children;
    app.action(panel(first)[0]);
    await app.expect("preferences");
    app.event("preferences", { values: { enabled: true } });
    const updated = await app.render();
    assert.equal(updated.props.navigationTitle, "Enabled");
    const [, browser, open, withApp, paste, finder, trash, quicklink, preview, inspect, toast] = panel(updated);
    app.action(browser);
    assert.deepEqual(await app.expect("open"), { target: "https://example.org/" });
    assert.equal((await app.expect("hud")).title, "https://example.org/");
    app.action(open);
    assert.deepEqual(await app.expect("open"), { target: "/tmp/file", application: "/Applications/Test.app" });
    app.action(withApp);
    await app.expect("getApplications", [{ name: "Viewer", path: "/Applications/Viewer.app" }]);
    const picker = await app.render();
    assert.equal(picker.depth, 2);
    app.action(panel(picker)[0]);
    assert.deepEqual(await app.expect("open"), { target: "/tmp/with", application: "/Applications/Viewer.app" });
    assert.equal((await app.expect("hud")).title, "/tmp/with");
    app.event("pop");
    await app.render(node => node.depth === 1);
    app.action(paste);
    assert.equal((await app.expect("clipboardPaste")).text, "paste");
    assert.equal((await app.expect("hud")).title, "paste");
    app.action(finder);
    assert.equal((await app.expect("showInFinder")).path, "/tmp/finder");
    assert.equal((await app.expect("hud")).title, "/tmp/finder");
    app.action(trash);
    assert.equal((await app.expect("trash")).path, "/tmp/a");
    assert.equal((await app.expect("trash")).path, "/tmp/b");
    assert.equal((await app.expect("hud")).title, "/tmp/a,/tmp/b");
    app.action(quicklink);
    assert.equal((await app.expect("createQuicklink")).link, "https://example.org");
    app.action(preview);
    assert.equal((await app.render()).props.markdown, "preview");
    app.event("pop");
    await app.render(node => node.depth === 1);
    app.action(inspect);
    assert.equal((await app.expect("hud")).title, "pushed");
    assert.equal((await app.render()).props.markdown, "details");
    app.event("pop");
    assert.equal((await app.expect("hud")).title, "popped");
    await app.render(node => node.depth === 1);
    app.action(toast);
    app.action((await app.expect("toast")).primaryAction);
    await app.expect("hideToast");
    await app.close();
  });
}
