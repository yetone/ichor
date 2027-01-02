"use strict";
const { execFileSync } = require("node:child_process");
const { join } = require("node:path");

function headless(env = process.env) {
  return (env.ICHORUI_HEADLESS ?? env.ICHOR_NUI_HEADLESS) === "1";
}

// canAccess is synchronous. Only probe on demand, once per command. Neither
// the AX trust check nor the EWMH queries request permission or change focus.
let available;
function windowAccess() {
  const env = process.env;
  if (headless(env)) return false;
  if (available !== undefined) return available;
  const read = (file, args) => execFileSync(file, args, {
    encoding: "utf8", timeout: 2000, stdio: ["ignore", "pipe", "ignore"],
  });
  try {
    if (process.platform === "darwin") {
      const args = ["-l", "JavaScript", join(__dirname, "system-macos.js"), "windowAccess", "{}"];
      available = read("/usr/bin/osascript", args).trim() === "true";
    } else if (process.platform === "linux" && env.DISPLAY && !env.WAYLAND_DISPLAY && env.XDG_SESSION_TYPE !== "wayland") {
      const features = read("xprop", ["-root", "_NET_SUPPORTED"]);
      available = features.includes("_NET_MOVERESIZE_WINDOW") && !!read("wmctrl", ["-m"]);
    }
  } catch { available = false; }
  return available ?? false;
}

function createWindowManagement(request) {
  async function call(method, params) {
    const value = await request(method, params);
    if (value == null || value === false) throw new Error("WindowManagement." + method + " is unavailable for this desktop or window");
    return value;
  }
  return {
    DesktopType: { User: "User", FullScreen: "FullScreen" },
    getDesktops: () => call("getDesktops"),
    getActiveWindow: () => call("getActiveWindow"),
    getWindowsOnActiveDesktop: () => call("getWindowsOnActiveDesktop"),
    async setWindowBounds({ id, bounds, desktopId } = {}) {
      if (!id || typeof id !== "string" || (desktopId !== undefined && typeof desktopId !== "string")) {
        throw new Error("Expected a window ID and optional desktop ID");
      }
      if (bounds === "fullscreen") {
        if (desktopId !== undefined) throw new Error("Fullscreen cannot target another desktop");
      } else {
        const { x, y } = bounds?.position ?? {};
        const { width, height } = bounds?.size ?? {};
        const supplied = [x, y, width, height].filter(n => n !== undefined);
        if (!bounds || typeof bounds !== "object" || (!supplied.length && !desktopId) ||
            !supplied.every(Number.isFinite) || width <= 0 || height <= 0) throw new Error("Invalid window bounds");
        // Forward only the supported fields, including explicit zero offsets.
        bounds = { position: { x, y }, size: { width, height } };
      }
      await call("setWindowBounds", { id, bounds, desktopId });
    },
  };
}

// X11 represents a virtual desktop across all monitors on one X screen.
// Keep command arguments separate and resolve every mutation by observed ID.
async function x11Windows(method, p, cli) {
  const desktops = [];
  for (const line of (await cli("wmctrl", ["-d"])).split("\n")) {
    const row = line.trim().match(/^(\d+)\s+([*-])\s+DG:\s+(?:(\d+)x(\d+)|N\/A)/);
    if (!row) continue;
    const [, id, current, w, h] = row;
    const size = w ? { width: +w, height: +h } : desktops[0]?.size;
    if (size) desktops.push({ id, active: current === "*", size, screenId: process.env.DISPLAY, type: "User" });
  }
  const desktopId = desktops.find(d => d.active)?.id;
  if (desktopId == null) return null;
  if (method === "getDesktops") return desktops;
  const active = Number((await cli("xprop", ["-root", "_NET_ACTIVE_WINDOW"])).match(/0x[\da-f]+/i)?.[0]);
  const windows = [];
  for (const line of (await cli("wmctrl", ["-lG"])).split("\n")) {
    const [id, desk, x, y, w, h] = line.trim().split(/\s+/, 6);
    if (!/^0x[\da-f]+$/i.test(id) || (desk !== desktopId && desk !== "-1") ||
        ![x, y, w, h].every(n => /^-?\d+$/.test(n))) continue;
    if (method === "getActiveWindow" && +id !== active) continue;
    if (method === "setWindowBounds" && p.id !== id) continue;
    const props = await cli("xprop", ["-id", id, "_NET_WM_ALLOWED_ACTIONS", "_NET_WM_STATE"]);
    if (props.includes("_NET_WM_STATE_HIDDEN")) continue;
    const bounds = props.includes("_NET_WM_STATE_FULLSCREEN") ? "fullscreen" :
      { position: { x: +x, y: +y }, size: { width: +w, height: +h } };
    const window = {
      id, desktopId, bounds, active: +id === active, positionable: props.includes("_NET_WM_ACTION_MOVE"),
      resizable: props.includes("_NET_WM_ACTION_RESIZE"), fullScreenSettable: props.includes("_NET_WM_ACTION_FULLSCREEN"),
    };
    if (method === "getActiveWindow") return window;
    if (method !== "setWindowBounds") { windows.push(window); continue; }
    const update = (flag, value) => cli("wmctrl", ["-i", "-r", id, flag, value]);
    if (p.bounds === "fullscreen") {
      if (!window.fullScreenSettable) return false;
      await update("-b", "add,fullscreen");
    } else {
      const { position = {}, size = {} } = p.bounds;
      const move = position.x != null || position.y != null;
      const resize = size.width != null || size.height != null;
      const change = p.desktopId != null && p.desktopId !== desktopId;
      if ((move && !window.positionable) || (resize && !window.resizable) || bounds === "fullscreen") return false;
      if (change && (!desktops.some(d => d.id === p.desktopId) || !props.includes("_NET_WM_ACTION_CHANGE_DESKTOP"))) return false;
      // wmctrl reserves -1 for unchanged coordinates. Do not silently
      // accept an explicit -1, overflow or a size that rounds down to zero.
      const values = [position.x, position.y, size.width, size.height];
      const args = values.map(n => n == null ? -1 : Math.round(n));
      if (args.some((n, i) => values[i] != null && (n === -1 || Math.abs(n) > 2147483647 || (i >= 2 && n <= 0)))) return false;
      if (move || resize) await update("-e", [0, ...args].join(","));
      if (change) await update("-t", p.desktopId);
    }
    return true;
  }
  return method === "getWindowsOnActiveDesktop" ? windows : null;
}

module.exports = { createWindowManagement, headless, windowAccess, x11Windows };
