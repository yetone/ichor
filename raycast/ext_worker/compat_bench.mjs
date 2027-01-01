// Run with Node. Each row tests the same command and inputs with both workers.
// All checkouts, logs and installs live outside the launcher source tree.
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { probe } from "./compat_probe.mjs";

const sha = "27f6de4ba59c6c061ca24c142e2ed2e07b98f82b";
const cases = [
  // Directory, command, search, arguments, clipboard contents.
  ["json-format", "index", "json", {}, '{"answer":42}'],
  ["jwt-decoder", "jwt-view", "", {}, "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.dGVzdA"],
  ["base64", "index", "hello", {}, "hello"],
  ["uuid-generator", "generate"],
  ["unix-timestamp", "current-timestamp"],
  ["http-status-codes", "index", "404"],
  ["cron-description", "index", "0 0 * * *"],
  ["chmod-lookup", "chmod", "755", { input: "755" }],
  ["lorem-ipsum", "paragraphs", "", { numberOfParagraphs: "1" }],
  ["password-generator", "generate-random-password", "20"],
  ["regex-tester", "index", "test"],
  ["json2ts", "index", "test", {}, '{"answer":42}'],

  ["html-colors", "html-color", "darkgreen"],
  ["random-color", "select-color", "color"],
  ["tailwindcss", "search-documentation", "margin"],
  ["lucide-icons", "index", "arrow"],
  ["heroicons", "icons", "arrow"],
  ["color-picker", "menu-bar"],

  ["search-npm", "index", "react"],
  ["search-mdn", "index", "array"],
  ["hacker-news", "frontpage", "a"],
  ["wikipedia", "search-page", "Earth", { title: "Moon" }],
  ["dictionary", "fromCmd", "world"],
  ["advice-slip", "get-advice"],
  ["ip-geolocation", "query-ip-geolocation", "1.1.1.1", { ipAddress: "8.8.8.8" }],
  ["whois", "whois", "example.org", { input: "example.com" }],
  ["dockerhub", "search-image", "redis"],
  ["urban-dictionary", "index", "world", { query: "test" }],

  ["checklist", "show-checklists", "shopping"],
  ["pomodoro", "pomodoro-menu-bar"],
  ["world-clock", "query-world-time", "Tokyo"],
  ["work-time-countdown", "index"],
  ["currency-exchange", "index", "10 USD"],
  ["unicode-symbols", "index", "arrow"],
  ["quick-notes", "create", "Note"],
  ["kill-process", "index", "node"],
  ["git-repos", "list", "example"],
  ["toggl-track", "index"],

  ["visual-studio-code-recent-projects", "index", "project"],
  ["brew", "installed", "git"],
  ["docker", "container_list", "example"],
  ["github", "my-pull-requests", "test"],
  ["linear", "search-issues", "test"],
  ["notion", "manage-connection", "test"],
  ["slack", "search", "test"],
  ["jira", "open-issues", "test"],
  ["google-translate", "translate", "hello"],
  ["weather", "index", "Tokyo"],
  ["spotify-player", "search", "Bach"],
  ["raycast-explorer", "explore-prompts", "code"],
];
assert.equal(new Set(cases.map(([slug]) => slug)).size, 50);

const native = {
  "uuid-generator": ["no-view", { SUBMIT: 1, HUD: "UUID" }],
  "http-status-codes": ["List"],
  "cron-description": ["Form"],
  "password-generator": ["Form"],
  "regex-tester": ["Form"],
  "html-colors": ["List", { ROWS: 100 }],
  "random-color": ["Grid", { ROWS: 10 }],
  "tailwindcss": ["List"],
  "lucide-icons": ["Grid"],
  "heroicons": ["Grid"],
  "search-npm": ["List", { ROWS: 0 }],
  "search-mdn": ["List", { ROWS: 0 }],
  "advice-slip": ["Detail"],
  "checklist": ["List", { ROWS: 0 }],
  "pomodoro": ["MenuBarExtra"],
  "world-clock": ["List", { ROWS: 0 }],
  "unicode-symbols": ["Grid"],
  "quick-notes": ["Form", { SUBMIT: 1 }],
  "git-repos": ["Preferences", { FIELD: "repoScanPath" }],
  "toggl-track": ["Preferences", { FIELD: "togglApiToken" }],
  "visual-studio-code-recent-projects": ["List", { ROWS: 0 }],
  "brew": ["List", { ROWS: 0 }],
  "github": ["Detail"],
  "notion": ["Detail"],
  "spotify-player": ["Detail"],
};
const [op, label, binary] = process.argv.slice(2);
const lab = resolve(process.env.LAB || join(homedir(), "ichor-rc50-2804d13"));
const checkout = join(lab, "catalog");
const run = promisify(execFile);
const read = file => JSON.parse(readFileSync(file, "utf8"));
const git = (...args) => execFileSync("git", ["-C", checkout, ...args], { encoding: "utf8" }).trim();
const installer = fileURLToPath(new URL("./installer.mjs", import.meta.url));

function fetchSources() {
  mkdirSync(checkout, { recursive: true });
  if (!existsSync(join(checkout, ".git"))) {
    git("init", "-q");
    git("remote", "add", "origin", "https://github.com/raycast/extensions.git");
    git("config", "remote.origin.promisor", "true");
    git("config", "remote.origin.partialclonefilter", "blob:none");
  }
  assert.equal(git("remote", "get-url", "origin"), "https://github.com/raycast/extensions.git");
  git("-c", "protocol.version=2", "fetch", "--depth=1", "--filter=blob:none", "origin", sha);
  git("sparse-checkout", "init", "--no-cone");
  git("sparse-checkout", "set", "--no-cone", ...cases.flatMap(([slug]) =>
    ["/extensions/" + slug + "/", "!/extensions/" + slug + "/metadata/"]));
  git("checkout", "--detach", sha);
}

function validate(folder, pkg) {
  const manifest = read(join(folder, "manifest.json"));
  assert.equal(manifest.name, pkg.name);
  const cells = readFileSync(join(folder, "commands.tsv"), "utf8").split("\t");
  assert.equal(cells.length, 7 * pkg.commands.length);
  assert.equal(manifest.commands.length, pkg.commands.length);
  for (const [i, cmd] of pkg.commands.entries()) {
    assert.deepEqual(cells.slice(i * 7, i * 7 + 2), [pkg.name, cmd.name]);
    assert.equal(cells[i * 7 + 5], cmd.mode || "view");
    assert.equal(manifest.commands[i].entry, cmd.name + ".cjs");
    const source = readFileSync(join(folder, cmd.name + ".cjs"), "utf8");
    assert(source.length > 0);
    new Function(source.replace(/^#![^\n]*/, "")); // syntax only
  }
}

async function workers(row, [slug, command, query, args, clipboard], parent) {
  const dir = join(lab, label, slug);
  for (const runtime of ["node", "bun"]) {
    const home = join(dir, parent, runtime);
    const config = join(home, ".ichorcast");
    mkdirSync(config, { recursive: true });
    symlinkSync(join(dir, ".ichorcast", "raycast-extensions"), join(config, "raycast-extensions"));
    if (slug === "docker") {
      // Exercise the documented socket preference with an absent socket.
      // Never query a real container daemon on a shared verification host.
      const support = join(config, "ext_data", row.name);
      mkdirSync(support, { recursive: true });
      writeFileSync(join(support, "preferences.json"), JSON.stringify({ socketPath: join(home, "unavailable.sock") }));
    }
    row[runtime] = await probe({ runtime, home, name: row.name, command, query, args, clipboard });
  }
  console.log(slug, [row.node, row.bun].map(r => [r.b, r.c, r.kind, r.rows, r.error || r.failureToast || r.detail.slice(0, 50)]));
}

async function bench(spec, resume) {
  const [slug, command] = spec;
  const src = join(checkout, "extensions", slug);
  const pkg = read(join(src, "package.json"));
  const { name } = pkg;
  assert(pkg.commands.some(c => c.name === command), slug + "/" + command);
  const dir = join(lab, label, slug);
  const folder = join(dir, ".ichorcast", "raycast-extensions", name);
  if (resume && existsSync(dir)) {
    // A host disconnect must not erase a failure or select the best of two
    // attempts. Only start over if the case never reached a recorded outcome.
    if (existsSync(join(dir, "result.json"))) {
      const row = read(join(dir, "result.json"));
      assert.deepEqual([row.sha, row.slug, row.name, row.command], [sha, slug, name, command]);
      console.log("Retained", slug);
      return row;
    }
    renameSync(dir, dir + ".interrupted-" + Date.now());
  }
  mkdirSync(dir);
  const row = { sha, slug, name, command, count: pkg.commands.length, a: false, bundled: false };
  try {
    const { stdout, stderr } = await run("node", [installer, "install", src], {
      env: { ...process.env, ICHORCAST_HOME: join(dir, ".ichorcast") },
      timeout: 300000, maxBuffer: 4 << 20,
    });
    assert.equal(JSON.parse(stdout).params.name, name);
    if (stderr) writeFileSync(join(dir, "install.log"), stderr);
    validate(folder, pkg);
    row.bundled = true;
    const installed = read(join(folder, "package.json"));
    assert.equal(installed.name, name);
    assert.deepEqual(installed.commands, pkg.commands);
    row.a = true;
  } catch (error) {
    row.installError = (error.stdout || error.message).trim().slice(-1500);
    if (error.stderr) writeFileSync(join(dir, "install.log"), error.stderr);
  }
  if (row.bundled) await workers(row, spec, ".");
  else console.log(slug, row.installError);
  writeFileSync(join(dir, "result.json"), JSON.stringify(row, null, 2));
  return row;
}

async function desktop(row) {
  const [kind, options] = native[row.slug];
  const home = join(lab, label, row.slug);
  const env = {
    PATH: process.env.PATH, HOME: home, DISPLAY: process.env.DISPLAY, XAUTHORITY: process.env.XAUTHORITY,
    ICHORCAST_DB: ":memory:", ICHOR_NUI_HEADLESS: "1", ICHORCAST_RUNTIME: "node",
    ICHORCAST_PROBE: row.name, ICHORCAST_COMMAND: row.command, ICHORCAST_EXPECT: kind,
  };
  for (const [k, v] of Object.entries(options || {})) env["ICHORCAST_" + k] = String(v);
  try {
    assert(row.bundled, "Not installed");
    const { stdout, stderr } = await run(resolve(binary), [], { env, timeout: 40000 });
    assert(stdout.includes("PASS native " + kind), stdout);
    row.d = true;
    row.log = stdout + stderr;
  } catch (error) {
    row.d = false;
    row.log = error.message + "\n" + (error.stdout || "") + (error.stderr || "");
  }
  console.log(row.slug, row.d, row.log.slice(-400));
}

if (op === "fetch") fetchSources();
else {
  assert(["batch", "subset", "resume", "native", "replay"].includes(op) && /^[\w-]+$/.test(label || ""), "Expected batch|subset|resume|native|replay LABEL [binary]");
  assert.equal(git("rev-parse", "HEAD"), sha);
  assert.equal(git("status", "--porcelain"), "", "Dirty upstream checkout");
  const root = join(lab, label);
  let rows;
  if (op === "replay") {
    // Recheck *all* installed commands with fresh storage without overwriting
    // the original evidence. Do not substitute retries for the first run.
    rows = read(join(root, "batch.json"));
    for (const row of rows) {
      if (row.bundled) await workers(row, cases.find(([s]) => row.slug === s), "replay");
    }
  } else if (op === "native") {
    rows = read(join(root, "batch.json")).filter(row => native[row.slug]);
    assert.equal(rows.length, Object.keys(native).length);
    for (const row of rows) {
      const file = join(root, row.slug, "native.json");
      if (existsSync(file)) Object.assign(row, read(file));
      else {
        await desktop(row);
        writeFileSync(file, JSON.stringify({ d: row.d, log: row.log }), { flag: "wx" });
      }
    }
  } else {
    if (op === "resume") assert(existsSync(root) && !existsSync(join(root, "batch.json")), "Expected incomplete batch");
    else mkdirSync(root);
    const selected = cases.filter(([slug]) => op !== "subset" || native[slug]);
    rows = [];
    const queue = selected.entries();
    await Promise.all(Array.from({ length: Number(process.env.JOBS || 2) }, async () => {
      for (const [i, spec] of queue) rows[i] = await bench(spec, op === "resume");
    }));
    assert.equal(rows.length, selected.length);
    assert.equal(git("status", "--porcelain"), "");
  }
  const output = ["native", "replay"].includes(op) ? op : "batch";
  writeFileSync(join(root, output + ".json"), JSON.stringify(rows, null, 2), { flag: "wx" });
  for (const key of ["bundled", "a", "node.b", "node.c", "bun.b", "bun.c", "d"]) {
    const values = rows.map(row => key.split(".").reduce((v, part) => v?.[part], row));
    console.log(key, values.filter(Boolean).length, "/", values.length, "inapplicable or blocked", values.filter(v => v == null).length);
  }
  if (rows.some(row => op === "native" ? !row.d : !row.a || !row.node?.b || !row.bun?.b || row.node.c === false || row.bun.c === false)) process.exitCode = 1;
}
