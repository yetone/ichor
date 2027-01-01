// One process hosts one command. Reserve stdout for the selected transport.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { Console } from "node:console";
import { ensureRuntime } from "./bootstrap.mjs";
import { createStorage, preferences } from "./storage.cjs";
import { createAPI } from "./api.cjs";
import { components, createRenderer } from "./renderer.cjs";
import { Icon } from "./icons.cjs";
import { createNative } from "./native.mjs";

const require = createRequire(import.meta.url);
const stdout = process.stdout.write.bind(process.stdout);
globalThis.console = new Console(process.stderr, process.stderr);
process.stdout.write = process.stderr.write.bind(process.stderr);
process.stdout.on("error", () => process.exit(1));
const pending = new Map();
const native = process.argv.slice(4).includes("--native") ? createNative({ write: stdout, fail }) : null;
let next = 0;
const id = () => ++next;
const send = packet => stdout(JSON.stringify({ jsonrpc: "2.0", ...packet }) + "\n");
const notify = native?.notify ?? ((method, params = {}) => send({ method, params }));
function request(method, params = {}) {
  if (native) return native.request(method, params);
  return new Promise((resolve, reject) => {
    const key = id();
    pending.set(key, { resolve, reject });
    send({ method, params, id: key });
  });
}
function fail(error) {
  console.error(error);
  notify("error", { message: error?.message || String(error) });
}
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

// Evaluate the installed CommonJS bundle with a command-local require. A single
// React singleton must be shared by reconciler, JSX runtime, utils and command.
// This does not attempt to sandbox extension code; install trusted sources only.
function load(file, aliases) {
  const local = createRequire(file);
  const scoped = Object.assign(name => aliases.has(name) ? aliases.get(name) : local(name), local);
  const module = { exports: {}, filename: file, require: scoped };
  const source = readFileSync(file, "utf8").replace(/^#![^\n]*/, "");
  const run = new Function("exports", "require", "module", "__filename", "__dirname", source);
  run.call(module.exports, module.exports, scoped, module, file, dirname(file));
  return module.exports;
}
function runtime(major) {
  const React = require(major === 18 ? "react18" : "react");
  const modules = new Map([["react", React]]);
  if (major === 18) {
    const cjs = (pkg, file) => load(join(dirname(require.resolve(pkg)), "cjs", file), modules);
    modules.set("react/jsx-runtime", cjs("react18", "react-jsx-runtime.production.min.js"));
    modules.set("react/jsx-dev-runtime", cjs("react18", "react-jsx-dev-runtime.development.js"));
    const reconciler = cjs("recon18", "react-reconciler.production.min.js");
    return { React, reconciler, modules };
  }
  for (const name of ["react/jsx-runtime", "react/jsx-dev-runtime", "react/compiler-runtime"]) {
    modules.set(name, require(name));
  }
  return { React, reconciler: require("react-reconciler"), modules };
}

function main() {
  const [name, commandName, appearance, ...flags] = process.argv.slice(2);
  if (!name || !commandName || !/^[\w-][\w.-]*$/.test(name)) throw new Error("Expected extension and command names");
  const home = resolve(process.env.ICHORCAST_HOME || join(homedir(), ".ichorcast"));
  const dir = join(home, "raycast-extensions", name);
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const command = manifest.commands.find(c => c.name === commandName);
  if (!command) throw new Error("Unknown command " + commandName);
  const entry = resolve(dir, command.entry);
  if (!entry.startsWith(dir + sep)) throw new Error("Invalid command path");
  const supportPath = join(home, "ext_data", name);
  const prefs = preferences(supportPath, manifest, command);
  const storage = createStorage(supportPath);
  const environment = {
    extensionName: name, commandName, commandMode: command.mode, entryPointName: commandName,
    entryPointMode: command.mode, entryPointType: "command",
    ownerOrAuthorName: manifest.owner || manifest.author, assetsPath: join(dir, "assets"), supportPath,
    appearance: appearance === "light" ? "light" : "dark", textSize: "medium",
    raycastVersion: "1.104.0", isDevelopment: !!manifest.isDevelopment, launchType: "userInitiated",
    canAccess: feature => feature !== api.AI && feature !== api.BrowserExtension,
  };
  environment.theme = environment.appearance;

  ensureRuntime();
  const major = manifest.reactMajor === 18 ? 18 : 19;
  const { React, reconciler, modules } = runtime(major);
  const cache = new storage.Cache({ namespace: "ichorcast.runtime" });
  let closeRequested = false;
  async function windowRequest(method, options) {
    // A no-view command can await a hide/pop and then continue doing work.
    // Keep its RPC channel open until the command has actually returned.
    const deferUntilDone = command.mode === "no-view";
    if (method === "closeMainWindow") closeRequested = true;
    await request(method, { ...options, deferUntilDone });
  }
  let editing;
  function openPreferences() {
    if (!editing) {
      let finish;
      const promise = new Promise(resolve => { finish = resolve; });
      editing = { promise, finish };
      notify("preferences", { fields: prefs.fields() });
    }
    return editing.promise;
  }
  function publish(method, params) {
    // Effects, fetches and timers may re-render during native preference edits.
    if (!editing || method !== "render") notify(method, params);
  }
  const context = { React, reconciler, major, notify: publish, request, fail, environment, id, cache,
    Icon, prefs, storage, home, openPreferences, windowRequest };
  const renderer = createRenderer(context);
  const { api, action } = createAPI({ ...context, renderer, components: components(React) });
  if (native && process.platform === "linux") {
    api.getDefaultApplication = path => request("getDefaultApplication", { path: String(path) });
    api.getFrontmostApplication = () => request("getFrontmostApplication");
  }
  modules.set("@raycast/api", api);

  let launched = false;
  let awaitingArguments = false;
  const args = {};
  async function launch(force = false) {
    if (force || prefs.missing()) {
      notify("preferences", { fields: prefs.fields() });
      return;
    }
    const fields = (command.arguments || []).map(field => ({
      ...field, title: field.placeholder || field.name, required: !!field.required,
      data: field.data || field.dataSource, value: args[field.name],
    }));
    if (fields.length && (!awaitingArguments || fields.some(f => f.required && !f.value))) {
      awaitingArguments = true;
      notify("preferences", { fields, arguments: true });
      return;
    }
    launched = true;
    const bundle = load(entry, modules);
    const Command = bundle.default ?? bundle;
    const props = { launchType: environment.launchType, arguments: args, draftValues: renderer.draft() };
    if (command.mode === "no-view") {
      await Command(props);
      if (editing) await editing.promise;
      notify("done", { closeMainWindow: closeRequested });
    } else {
      renderer.navigation.push(React.createElement(Command, props));
    }
  }
  const events = {
    ...renderer.events, action,
    async preferences({ values }) {
      if (awaitingArguments && !launched) Object.assign(args, values);
      else if (prefs.missing(values)) {
        notify("preferences", { fields: prefs.fields(values) });
        return;
      } else prefs.save(values);
      editing?.finish();
      editing = undefined;
      if (launched) renderer.refresh();
      else await launch();
    },
  };
  async function receive(line) {
    const packet = JSON.parse(line);
    if (packet.method == null && packet.id != null) {
      const call = pending.get(packet.id);
      pending.delete(packet.id);
      if (packet.error) call?.reject(new Error(packet.error.message));
      else call?.resolve(packet.result);
      return;
    }
    if (Object.hasOwn(events, packet.method)) await events[packet.method](packet.params || {});
    if (packet.id != null) send({ id: packet.id, result: null });
  }
  native?.attach({ ...events, settings: openPreferences }, command.title || commandName);
  const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
  const handleLine = native?.receive ?? receive;
  input.on("line", line => handleLine(line).catch(fail));
  input.once("close", () => process.exit(0));
  launch(flags.includes("--preferences") || appearance === "--preferences").catch(fail);
}
try { main(); } catch (error) { fail(error); process.exitCode = 1; }
