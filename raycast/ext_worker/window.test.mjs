import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { system } from "./system.mjs";
import { createWindowManagement, headless, windowAccess, x11Windows } from "./window.cjs";

test("headless WindowManagement fails closed without querying the desktop", async t => {
  const legacy = { ICHOR_NUI_HEADLESS: "1" };
  assert.equal(headless(legacy), true);
  assert.equal(headless({ ...legacy, ICHORUI_HEADLESS: "0" }), false);
  assert.equal(headless({ ...legacy, ICHORUI_HEADLESS: "" }), false);
  const before = process.env.ICHORUI_HEADLESS;
  process.env.ICHORUI_HEADLESS = "1";
  t.after(() => {
    if (before === undefined) delete process.env.ICHORUI_HEADLESS;
    else process.env.ICHORUI_HEADLESS = before;
  });
  const wm = createWindowManagement(system);
  assert.equal(windowAccess(), false);
  assert.deepEqual(wm.DesktopType, { User: "User", FullScreen: "FullScreen" });
  for (const read of [wm.getActiveWindow, wm.getWindowsOnActiveDesktop, wm.getDesktops]) {
    await assert.rejects(read(), /WindowManagement.*unavailable/);
  }
  await assert.rejects(wm.setWindowBounds({ id: "fixture", bounds: "fullscreen" }), /unavailable/);
});

test("X11 enumerates the current desktop and only sends validated wmctrl operations", async () => {
  const mutations = [];
  const cli = async (name, args) => {
    if (name === "wmctrl") {
      if (args[0] === "-d") return "0  * DG: 1280x800  VP: 0,0\n1  - DG: N/A VP: N/A\n";
      if (args[0] === "-lG") return "0x000abc  0  0 8 560 400 host Title\n0x123  1 20 40 100 100 host Other\n";
      mutations.push(args);
      return "";
    }
    assert.equal(name, "xprop");
    if (args[0] === "-root") return "_NET_ACTIVE_WINDOW(WINDOW): window id # 0xabc";
    return "_NET_WM_ACTION_MOVE, _NET_WM_ACTION_FULLSCREEN, _NET_WM_ACTION_CHANGE_DESKTOP";
  };
  const wm = createWindowManagement((method, p = {}) => x11Windows(method, p, cli));
  assert.deepEqual((await wm.getDesktops()).map(d => d.id), ["0", "1"]);
  const active = await wm.getActiveWindow();
  assert.deepEqual(await wm.getWindowsOnActiveDesktop(), [active]);
  assert.equal(active.bounds.size.width, 560);
  assert.equal(active.resizable, false);
  const { id } = active;
  await assert.rejects(wm.setWindowBounds({ id, bounds: { size: { width: 50 } } }), /unavailable/);
  await assert.rejects(wm.setWindowBounds({ id, bounds: { position: { x: NaN } } }), /Invalid/);
  await assert.rejects(wm.setWindowBounds({ id, bounds: { position: { x: -1 } } }), /unavailable/);
  await assert.rejects(wm.setWindowBounds({ id: "-c", bounds: "fullscreen" }), /unavailable/);
  await wm.setWindowBounds({ id, bounds: { position: { x: 0 } } });
  await wm.setWindowBounds({ id, bounds: "fullscreen" });
  await wm.setWindowBounds({ id, bounds: {}, desktopId: "1" });
  assert.deepEqual(mutations, [["-i", "-r", id, "-e", "0,0,-1,-1,-1"],
    ["-i", "-r", id, "-b", "add,fullscreen"], ["-i", "-r", id, "-t", "1"]]);
});

test("JXA maps AX bounds to visible window IDs and rejects ambiguous matches", async () => {
  // Execute the bridge with in-memory Core Graphics and AX objects only.
  const array = (...items) => ({ count: items.length, objectAtIndex: i => items[i] });
  const dict = items => ({ objectForKey: key => items[key] });
  const frame = dict({ X: 16, Y: 30, Width: 640, Height: 400 });
  const info = id => dict({ kCGWindowBounds: frame, kCGWindowOwnerPID: 8, kCGWindowNumber: id, kCGWindowLayer: 0 });
  const win = { AXPosition: [16, 30], AXSize: [640, 400], AXMain: true };
  const changes = [];
  const $ = Object.assign(x => x, {
    NSWorkspace: { sharedWorkspace: { frontmostApplication: { processIdentifier: 8 } } },
    NSScreen: { screens: array({ deviceDescription: dict({ NSScreenNumber: 7 }),
      frame: { origin: { x: 0, y: 0 }, size: { width: 1200, height: 900 } } }) },
    NSRunningApplication: { runningApplicationWithProcessIdentifier: () => ({}) },
    CGWindowListCopyWindowInfo: () => array(info(22)),
    NSMutableData: { dataWithLength: size => ({ mutableBytes: new Uint8Array(size) }) },
    AXIsProcessTrusted: () => true,
    AXUIElementCreateApplication: () => ({ AXWindows: array(win) }),
    AXUIElementCopyAttributeValue: (el, key, out) => { out[0] = el[key]; return 0; },
    AXUIElementIsAttributeSettable: (el, key, out) => { out[0] = true; return 0; },
    AXValueGetValue: (value, type, ptr) => { new Float64Array(ptr.buffer).set(value); return true; },
    AXValueCreate: (type, ptr) => [...new Float64Array(ptr.buffer)],
    AXUIElementSetAttributeValue: (el, key, value) => { changes.push([key, value]); return 0; },
  });
  const script = readFileSync(new URL("./system-macos.js", import.meta.url), "utf8");
  const run = runInNewContext(script + "\nrun", { $, Ref: () => [], ObjC: { import() {}, bindFunction() {}, unwrap: x => x } });
  const wm = createWindowManagement((method, p = {}) => JSON.parse(run([method, JSON.stringify(p)])));
  const { id, desktopId } = await wm.getActiveWindow();
  assert.equal(id, "22");
  assert.equal(desktopId, (await wm.getDesktops())[0].id);
  await wm.setWindowBounds({ id, bounds: { position: { x: 0 }, size: { height: 500 } } });
  $.CGWindowListCopyWindowInfo = () => array(info(22), info(23));
  await assert.rejects(wm.setWindowBounds({ id, bounds: "fullscreen" }), /unavailable/);
  $.CGWindowListCopyWindowInfo = () => array(info(22));
  $.AXUIElementCreateApplication = () => ({ AXWindows: array(win, { ...win }) });
  await assert.rejects(wm.setWindowBounds({ id, bounds: "fullscreen" }), /unavailable/);
  assert.deepEqual(changes, [["AXPosition", [0, 30]], ["AXSize", [640, 500]]]);
});
