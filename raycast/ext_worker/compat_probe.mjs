// Black-box client for worker.mjs --native on the Linux and macOS test hosts.
// Never touch the desktop clipboard, answer an auth prompt or run arbitrary
// default actions. As with the launcher, only install trusted extensions.
import { spawn } from "node:child_process";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { encode } from "./native.mjs";

const worker = fileURLToPath(new URL("./worker.mjs", import.meta.url));
const sizes = { "=": 1, R: 8, D: 2, M: 5, Z: 2, O: 2, A: 6, F: 7, o: 2, f: 2, m: 6, g: 4 };
const kinds = new Set(["List", "Grid", "Form", "Detail", "MenuBarExtra", "Preferences"]);
const decode = s => s.replace(/\\([nrt\\])/g, (_, c) => ({ n: "\n", r: "\r", t: "\t", "\\": "\\" })[c]);

function parse(tokens, previous) {
  const [, kind, , loading, title, , query, , selection] = tokens;
  if (tokens.length < 13 || !kinds.has(kind) || !["0", "1"].includes(loading)) throw Error("Invalid frame: " + kind);
  const frame = { kind, loading: loading === "1", title, query, selected: Number(selection),
    rows: [], actions: [], fields: [], markdown: "", empty: "" };
  for (let i = 13; i < tokens.length; i += sizes[tokens[i]]) {
    const type = tokens[i];
    if (!Object.hasOwn(sizes, type) || i + sizes[type] > tokens.length) throw Error("Malformed record: " + type);
    switch (type) {
      case "=":
        if (previous?.kind !== kind) throw Error("Missing previous rows");
        frame.rows = previous.rows;
        break;
      case "R": frame.rows.push(tokens[i + 1] === "1" ? null : tokens[i + 3]); break;
      case "A": frame.actions.push({ title: tokens[i + 1], safe: tokens[i + 4] === "-1", submenu: tokens[i + 5] === "1" }); break;
      case "F": frame.fields.push({ kind: tokens[i + 1], id: tokens[i + 2], label: tokens[i + 3] }); break;
      case "Z": frame.empty = tokens[i + 1]; break;
      case "D": frame.markdown = tokens[i + 1]; break;
    }
  }
  if (frame.selected !== -1 && frame.rows[frame.selected] == null) throw Error("Invalid row selection");
  return frame;
}

export async function probe({ runtime, home, name, command, query = "test", args = {}, clipboard = "" }) {
  const child = spawn(runtime, [worker, name, command, "dark", "--native"], {
    cwd: home, detached: true,
    env: { HOME: home, ICHORCAST_HOME: join(home, ".ichorcast"), ICHOR_NUI_HEADLESS: "1",
      PATH: process.env.PATH, LANG: "en_US.UTF-8", TMPDIR: home,
      DOCKER_HOST: "unix://" + join(home, "unavailable.sock") },
  });
  const result = { b: false, c: null, kind: "", detail: "", cycle: [] };
  let frame, fault, exit, done = false, copies = 0, frames = 0, stderr = "";
  const send = (...args) => child.stdin.write(encode(...args) + "\n");
  const fail = error => { fault ??= error; };
  child.on("error", fail);
  child.stdin.on("error", fail);
  child.once("exit", (code, signal) => { exit = signal || String(code); });
  child.stderr.setEncoding("utf8").on("data", data => {
    stderr = (stderr + data).slice(-8192);
    const problem = stderr.match(/\b(?:ReferenceError|TypeError|SyntaxError|Uncaught Exception|UnhandledPromiseRejection):[^\n]*/i);
    if (problem) fail(Error(problem[0]));
  });
  createInterface({ input: child.stdout }).on("line", line => {
    try {
      const tokens = line.split("\t").map(decode);
      const [op, id, data] = tokens;
      switch (op) {
        case "V": frame = parse(tokens, frame); frames++; break;
        case "!": fail(Error(id)); break;
        case "G": send("r", id, clipboard); break;
        case "C": case "P": clipboard = data; copies++; send("r", id, "1"); break;
        case "J": send("r", id, "0"); break;
        case "W": send("r", id, "1"); break;
        case "T":
          result.toast = data.slice(0, 200);
          if (id === "2") result.failureToast = result.toast;
          break;
        case "X": done = true; break;
        case "u": result.metadata = true; break;
        case "B": case "H": case "f": break;
        default: fail(Error("Unexpected protocol message: " + op));
      }
    } catch (error) { fail(error); }
  });

  async function wait(label, check, ms = 2000) {
    const deadline = Date.now() + ms;
    for (;;) {
      if (fault) throw fault;
      if (exit) throw Error("Early exit: " + exit);
      if (check()) return;
      if (Date.now() >= deadline) throw Error("Timeout: " + label);
      await delay(20);
    }
  }
  async function select() {
    const index = frame.rows.findIndex((row, i) => row !== null && i !== frame.selected);
    const target = index < 0 ? frame.selected : index;
    if (target < 0) return;
    const before = frames;
    send("S", target);
    await wait("selection", () => frames > before && frame.selected === target);
    result.cycle.push("select");
  }
  async function interact() {
    if (["List", "Grid"].includes(frame.kind)) {
      await select();
      const before = frames;
      send("Q", 0, query);
      // With custom filtering disabled, Q needn't trigger a React commit.
      // U reprojects the active screen without running any item action.
      send("U");
      await delay(600);
      await wait("search " + query, () => frames > before && frame.query === query && !frame.loading, 8500);
      result.cycle.push("search");
      if (!result.cycle.includes("select")) await select();
      result.matches = frame.rows.filter(row => row !== null).length;
    } else if (frame.kind === "MenuBarExtra") await select();
    else if (frame.kind === "Form") {
      const index = frame.fields.findIndex(f => ["1", "3"].includes(f.kind));
      if (index >= 0) {
        send("F", index, query);
        result.cycle.push("edit");
        await delay(200);
      }
    }
    const before = frames;
    const submenu = frame.actions.findIndex(a => a.safe && a.submenu);
    const copy = frame.actions.findIndex(a => a.safe && !a.submenu && /^Copy (?:to Clipboard|HEX|URL|Link|Value)$/i.test(a.title));
    const prefs = frame.actions.findLastIndex(a => a.title === "Command Preferences");
    if (submenu >= 0) {
      send("E", submenu);
      await wait("submenu", () => frames > before && !frame.actions.some(a => a.title === "Command Preferences"));
      send("U");
      await wait("return from submenu", () => frame.actions.some(a => a.title === "Command Preferences"));
      result.cycle.push("submenu");
    } else if (copy >= 0) {
      const count = copies;
      send("E", copy);
      await wait("copy", () => copies > count);
      result.cycle.push("copy");
    } else {
      if (prefs < 0) throw Error("Missing action panel");
      send("E", prefs);
      await wait("preferences action", () => frames > before && frame.kind === "Preferences");
      result.cycle.push("preferences");
    }
    await delay(250);
    await wait("interaction", () => true);
  }

  try {
    await wait("first response", () => done || frame, 12000);
    if (frame?.kind === "Preferences" && frame.actions[0]?.title === "Run") {
      for (const [index, { id }] of frame.fields.entries()) {
        if (Object.hasOwn(args, id)) send("F", index, args[id]);
      }
      const before = frames;
      send("E", 0);
      await wait("argument submission", () => done || frames > before, 12000);
      if (frame?.kind === "Preferences" && frame.actions[0]?.title === "Run" && !done) throw Error("Missing argument");
      if (done && frames === before) frame = null;
    }
    // Allow effects, including asynchronous rejections, to arrive first.
    await delay(450);
    await wait("non-loading frame", () => done || (frame && !frame.loading), 9500);
    if (frame) {
      result.kind = frame.kind;
      result.rows = frame.rows.filter(row => row !== null).length;
      result.detail = (frame.empty || frame.markdown || frame.title).slice(0, 180);
      if (frame.kind === "Preferences") {
        if (!frame.fields.length) throw Error("Empty setup");
        result.setup = frame.fields.map(f => f.id);
        result.b = true;
      } else {
        result.b = true;
        result.c = false;
        await interact();
        result.c = true;
      }
    } else {
      result.kind = "no-view";
      if (!result.toast && !copies) throw Error("No visible no-view output");
      result.detail = result.toast || "clipboard";
      result.b = true;
    }
  } catch (error) {
    result.kind ||= frame?.kind || "";
    result.error = error.message.slice(0, 320);
  } finally {
    child.stdin.end();
    for (let i = 0; i < 75 && !exit && child.pid; i++) await delay(20);
    // Detached process groups let us detect and reap lingering subprocesses
    // without touching other jobs on the shared host. Cleanup is still a fail.
    if (child.pid) {
      try {
        process.kill(-child.pid, "SIGKILL");
        fail(Error("Worker process group still alive"));
      } catch (error) { if (error.code !== "ESRCH") fail(error); }
    }
    if (exit !== "0") fail(Error("Shutdown: " + (exit || "timeout")));
    if (fault) {
      result.error ||= fault.message.slice(0, 320);
      if (result.c === null) result.b = false;
      else result.c = false;
    }
    result.exit = exit;
    result.frames = frames;
    if (stderr) result.stderr = stderr.slice(0, 800);
  }
  return result;
}
