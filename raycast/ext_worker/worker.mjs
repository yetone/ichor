// One process hosts one active command. Reserve stdout for the selected transport.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { Console } from "node:console";
import { ensureRuntime, runtimeRequire } from "./bootstrap.mjs";
import { createStorage, preferences, readJSON, writeJSON } from "./storage.cjs";
import { writeCommands } from "./installer.mjs";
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
  const rtReq = runtimeRequire();
  const React = rtReq(major === 18 ? "react18" : "react");
  const modules = new Map([["react", React]]);
  if (major === 18) {
    const cjs = (pkg, file) => load(join(dirname(rtReq.resolve(pkg)), "cjs", file), modules);
    modules.set("react/jsx-runtime", cjs("react18", "react-jsx-runtime.production.min.js"));
    modules.set("react/jsx-dev-runtime", cjs("react18", "react-jsx-dev-runtime.development.js"));
    const reconciler = cjs("recon18", "react-reconciler.production.min.js");
    return { React, reconciler, modules };
  }
  for (const name of ["react/jsx-runtime", "react/jsx-dev-runtime", "react/compiler-runtime"]) {
    modules.set(name, rtReq(name));
  }
  return { React, reconciler: rtReq("react-reconciler"), modules };
}

function session(name, commandName, appearance, options = {}) {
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
    raycastVersion: "1.104.0", isDevelopment: !!manifest.isDevelopment, launchType: options.type || "userInitiated",
    launchContext: options.context,
  };
  environment.theme = environment.appearance;

  ensureRuntime();
  const major = manifest.reactMajor === 18 ? 18 : 19;
  const { React, reconciler, modules } = runtime(major);
  const cache = new storage.Cache({ namespace: "ichorcast.runtime" });
  const background = environment.launchType === "background" && command.mode === "no-view";
  let disposed = false;
  async function launchCommand(options) {
    if (disposed) throw new Error("Command is no longer active");
    const target = options.extensionName ?? name;
    const next = session(target, options.name, appearance, options);
    if (target !== name) {
      if (!options.ownerOrAuthorName || options.ownerOrAuthorName !== next.owner) {
        throw new Error("Command owner does not match the installed extension");
      }
      if (!await request("confirmAlert", { title: "Launch another extension?",
        message: name + " wants to run " + target + " / " + options.name, primaryTitle: "Launch" })) {
        throw new Error("Command launch cancelled");
      }
    }
    // A foreground handoff replaces the command, including all its React
    // state and event handlers. A background no-view task needs no new UI.
    if (options.type === "background" && next.mode === "no-view") {
      return next.launch().finally(next.dispose);
    }
    if (!disposed) activate(next);
  }
  async function updateCommandMetadata({ subtitle }) {
    if (subtitle === undefined) return;
    if (subtitle !== null && typeof subtitle !== "string") throw new TypeError("Expected a subtitle string or null");
    // Per-install overrides survive index rebuilds but never modify package
    // metadata. Replacement installs naturally remove old overrides.
    const file = join(dir, ".subtitles.json");
    const subtitles = readJSON(file);
    if ((Object.hasOwn(subtitles, commandName) ? subtitles[commandName] : null) === subtitle) return;
    if (subtitle === null) delete subtitles[commandName];
    else Object.defineProperty(subtitles, commandName, { value: subtitle, enumerable: true });
    writeCommands(dir, manifest, subtitles);
    writeJSON(file, subtitles);
    native?.notify("metadata");
  }
  let closeRequested = false;
  async function windowRequest(method, options) {
    // A previous command can still run its cleanup after launchCommand.
    // Never let that cleanup (or a background task) close the new view.
    if (disposed || background) return;
    // A no-view command can await a hide/pop and then continue doing work.
    // Keep its RPC channel open until the command has actually returned.
    const deferUntilDone = command.mode === "no-view";
    if (method === "closeMainWindow") closeRequested = true;
    await request(method, { ...options, deferUntilDone });
  }
  let editing, prompt;
  // withAccessToken suspends the React root until OAuth completes. Present
  // consent outside that root, keeping the provider URL and state in-process.
  function showConsent() {
    const { client, actionId } = prompt;
    const title = "Sign in to " + client.providerName;
    notify("render", { id: actionId, type: "Detail", depth: 1, children: [], props: {
      navigationTitle: title, markdown: "# " + title + "\n\n" +
        (client.description || "Continue in your browser to authorize this extension."),
      actions: { type: "Action", id: actionId, props: { title: "Continue in Browser", icon: "@link" } },
    } });
  }
  function consent(client, url) {
    return new Promise((resolve, reject) => {
      if (disposed || background) return reject(new Error("OAuth requires a foreground command"));
      if (prompt) return reject(new Error("An authorization is already in progress"));
      prompt = { client, actionId: id(), async open() {
        try { await api.open(url); resolve(); }
        catch (error) {
          await api.showToast({ style: api.Toast.Style.Failure, title: "Cannot open the browser", message: error.message });
        }
      } };
      if (!editing) showConsent();
    });
  }
  consent.dismiss = client => { if (prompt?.client === client) prompt = undefined; };
  function openPreferences() {
    if (disposed || background) return Promise.resolve();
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
    if (!disposed && (!(editing || prompt) || method !== "render")) notify(method, params);
  }
  const context = { React, reconciler, major, notify: publish, request, fail, environment, id, cache,
    Icon, prefs, storage, home, openPreferences, windowRequest, launchCommand, updateCommandMetadata,
    consent: native || background ? consent : undefined };
  const renderer = createRenderer(context);
  const { api, action } = createAPI({ ...context, renderer, components: components(React) });
  modules.set("@raycast/api", api);

  let launched = false;
  let awaitingArguments = false;
  const args = { ...options.arguments };
  async function launch(force = false) {
    if (force || prefs.missing()) {
      if (background) throw new Error("Missing required command preferences");
      notify("preferences", { fields: prefs.fields() });
      return;
    }
    const fields = (command.arguments || []).map(field => ({
      ...field, title: field.placeholder || field.name, required: !!field.required,
      data: field.data || field.dataSource, value: args[field.name],
    }));
    if (fields.length && ((!options.type && !awaitingArguments) || fields.some(f => f.required && !f.value))) {
      if (background) throw new Error("Missing required command arguments");
      awaitingArguments = true;
      notify("preferences", { fields, arguments: true });
      return;
    }
    launched = true;
    const bundle = load(entry, modules);
    const Command = bundle.default ?? bundle;
    const props = { launchType: environment.launchType, arguments: args, draftValues: renderer.draft(),
      launchContext: environment.launchContext, fallbackText: options.fallbackText };
    if (command.mode === "no-view") {
      await Command(props);
      if (editing && !disposed) await editing.promise;
      if (!background) publish("done", { closeMainWindow: closeRequested });
    } else {
      renderer.navigation.push(React.createElement(Command, props));
    }
  }
  const events = {
    ...renderer.events, settings: openPreferences,
    action: params => prompt?.actionId === params.id && prompt ? prompt.open() : action(params),
    async preferences({ values }) {
      if (awaitingArguments && !launched) Object.assign(args, values);
      else if (prefs.missing(values)) {
        notify("preferences", { fields: prefs.fields(values) });
        return;
      } else prefs.save(values);
      editing?.finish();
      editing = undefined;
      if (prompt) showConsent();
      else if (launched) renderer.refresh();
      else await launch();
    },
  };
  return { launch, events, title: command.title || commandName, owner: environment.ownerOrAuthorName, mode: command.mode,
    dispose() { disposed = true; renderer.dispose(); } };
}

let active;
function activate(next, force = false) {
  active?.dispose();
  active = next;
  native?.attach(next.events, next.title);
  next.launch(force).catch(fail);
}
function main() {
  const [name, commandName, appearance, ...flags] = process.argv.slice(2);
  async function receive(line) {
    const packet = JSON.parse(line);
    if (packet.method == null && packet.id != null) {
      const call = pending.get(packet.id);
      pending.delete(packet.id);
      if (packet.error) call?.reject(new Error(packet.error.message));
      else call?.resolve(packet.result);
      return;
    }
    const { events } = active;
    if (Object.hasOwn(events, packet.method)) await events[packet.method](packet.params || {});
    if (packet.id != null) send({ id: packet.id, result: null });
  }
  const initial = session(name, commandName, appearance);
  const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
  const handleLine = native?.receive ?? receive;
  input.on("line", line => handleLine(line).catch(fail));
  input.once("close", () => process.exit(0));
  activate(initial, flags.includes("--preferences") || appearance === "--preferences");
}
try { main(); } catch (error) { fail(error); process.exitCode = 1; }
