// Optional desktop services. No shell is used, including for extension-supplied
// titles, paths, URIs and application names.
import { execFile } from "node:child_process";
import { readdir, readFile, readlink } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { windowAccess, x11Windows } from "./window.cjs";

const execute = promisify(execFile);
const macScript = fileURLToPath(new URL("./system-macos.js", import.meta.url));
const windows = { getDesktops: null, getActiveWindow: null, getWindowsOnActiveDesktop: null, setWindowBounds: false };
const defaults = {
  ...windows,
  getApplications: [], getDefaultApplication: {}, getFrontmostApplication: {},
  getSelectedFinderItems: [], getSelectedText: "", confirmAlert: false,
  trash: false, showInFinder: false, open: false, pickDate: null, pickFiles: null,
};
export const systemMethods = new Set(Object.keys(defaults));
const isDialog = method => ["confirmAlert", "pickDate", "pickFiles"].includes(method);
const headless = () => process.env.ICHOR_NUI_HEADLESS === "1";
const scheme = /^[a-z][\w+.-]*:/i;

async function cli(command, args, dialog = false) {
  const { stdout } = await execute(command, args, {
    encoding: "utf8", maxBuffer: 16 * 1024 * 1024, timeout: dialog ? 300000 : 10000,
  });
  return stdout;
}

async function mac(method, p) {
  if (method === "open") {
    const app = p.application;
    const flag = app && /^[\w-]+(?:\.[\w-]+){2,}$/.test(app) ? "-b" : "-a";
    await cli("/usr/bin/open", [...(app ? [flag, app] : []), "--", p.target]);
    return true;
  }
  if (method === "showInFinder") {
    await cli("/usr/bin/open", ["-R", "--", p.path]);
    return true;
  }
  const args = ["-l", "JavaScript", macScript, method, JSON.stringify(p)];
  return JSON.parse(await cli("/usr/bin/osascript", args, isDialog(method)));
}

async function mimeType(path) {
  if (scheme.test(path)) return "x-scheme-handler/" + path.split(":")[0].toLowerCase();
  return (await cli("xdg-mime", ["query", "filetype", resolve(path)])).trim();
}

async function applications(mime) {
  const user = process.env.XDG_DATA_HOME || join(homedir(), ".local/share");
  const system = process.env.XDG_DATA_DIRS || "/usr/local/share:/usr/share";
  const apps = new Map();
  // The first desktop file wins, including Hidden=true user overrides.
  for (const base of [user, ...system.split(":")].filter(Boolean)) {
    const root = join(base, "applications");
    const entries = await readdir(root, { recursive: true }).catch(() => []);
    for (const entry of entries) {
      if (!entry.endsWith(".desktop")) continue;
      const bundleId = entry.replaceAll("/", "-");
      if (apps.has(bundleId)) continue;
      const path = join(root, entry);
      const data = await readFile(path, "utf8").catch(() => "");
      const body = data.split(/^\[Desktop Entry\]\s*$/m)[1]?.split(/^\[/m)[0] || "";
      const name = /^Name=(.+)$/m.exec(body)?.[1]?.trim();
      const types = /^MimeType=(.+)$/m.exec(body)?.[1]?.split(";") || [];
      const visible = name && /^Type=Application\s*$/m.test(body) && !/^(Hidden|NoDisplay)=true\s*$/m.test(body);
      apps.set(bundleId, visible && (!mime || types.includes(mime)) ? { name, path, bundleId } : null);
    }
  }
  return [...apps.values()].filter(Boolean);
}

async function primarySelection(uris = false) {
  const type = uris ? "text/uri-list" : "UTF8_STRING";
  const readers = [
    ["wl-paste", ["--primary", "--no-newline", ...(uris ? ["--type", type] : [])]],
    ["xclip", ["-selection", "primary", "-out", "-target", type]],
  ];
  if (!uris) readers.push(["xsel", ["--primary", "--output"]]);
  for (const [name, args] of readers) {
    try { return await cli(name, args); } catch { /* Try the next display protocol. */ }
  }
  return "";
}

async function linuxDate(p) {
  const current = new Date(p.seconds * 1000);
  const title = "--title=" + (p.title || "Choose Date");
  const value = (await cli("zenity", ["--calendar", title, "--date-format=%Y-%m-%d",
    "--day=" + current.getDate(), "--month=" + (current.getMonth() + 1),
    "--year=" + current.getFullYear()], true)).trim();
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return null;
  let time = "00:00";
  if (p.time) {
    time = (await cli("zenity", ["--entry", title, "--text=Time (HH:MM)",
      "--entry-text=" + current.toTimeString().slice(0, 5)], true)).trim();
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  }
  return new Date(value + "T" + time).toISOString();
}

async function linuxFiles(p) {
  const title = "--title=" + (p.title || "Choose Files");
  let dirs = p.dirs;
  if (p.files && dirs) {
    const kind = await cli("zenity", ["--list", title, "--column=Choose", "Files", "Folders"], true);
    dirs = kind.trim() === "Folders";
  }
  const args = [title, ...(dirs ? ["--directory"] : []), ...(p.multi ? ["--multiple", "--separator=\x1f"] : [])];
  let paths;
  if (p.hidden) {
    try { paths = await cli("yad", ["--file", "--show-hidden", ...args], true); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
  }
  paths ??= await cli("zenity", ["--file-selection", ...args], true);
  const selection = paths.replace(/\n$/, "").split("\x1f").filter(Boolean);
  return selection.length ? selection : null;
}

async function linux(method, p) {
  switch (method) {
    case "getApplications": return applications(p.path ? await mimeType(p.path) : "");
    case "getDefaultApplication": {
      const type = await mimeType(p.path);
      const bundleId = (await cli("xdg-mime", ["query", "default", type])).trim();
      if (!bundleId) return {};
      return (await applications()).find(item => item.bundleId === bundleId) ||
        { name: bundleId.replace(/\.desktop$/, ""), path: bundleId, bundleId };
    }
    case "getFrontmostApplication": {
      const pid = p.pid || (await cli("xdotool", ["getactivewindow", "getwindowpid"])).trim();
      if (!/^\d+$/.test(pid)) return {};
      const path = await readlink("/proc/" + pid + "/exe");
      return { name: basename(path), path, bundleId: "" };
    }
    case "getSelectedText": return primarySelection();
    case "getSelectedFinderItems": {
      const list = await primarySelection(true);
      return list.split(/\r?\n/).filter(uri => uri.startsWith("file://")).map(uri => ({ path: fileURLToPath(uri) }));
    }
    case "confirmAlert":
      await cli("zenity", ["--question", "--no-markup", "--title=" + (p.title || "Confirm"),
        "--text=" + (p.message || p.title || ""), "--ok-label=" + (p.primaryTitle || "OK"),
        ...(p.destructive ? ["--default-cancel"] : [])], true);
      return true;
    case "pickFiles": return linuxFiles(p);
    case "pickDate": return linuxDate(p);
    case "trash":
      await cli("gio", ["trash", "--", p.path]);
      return true;
    case "showInFinder":
      try {
        await cli("gdbus", ["call", "--session", "--dest", "org.freedesktop.FileManager1",
          "--object-path", "/org/freedesktop/FileManager1", "--method", "org.freedesktop.FileManager1.ShowItems",
          JSON.stringify([pathToFileURL(p.path).href]), ""]);
      } catch {
        await cli("xdg-open", [dirname(p.path)]);
      }
      return true;
    case "open": {
      const target = scheme.test(p.target) ? p.target : resolve(p.target);
      if (p.application) {
        const app = (await applications()).find(a => [a.bundleId, a.name, a.path].includes(p.application));
        if (!app) return false;
        await cli("gio", ["launch", "--", app.path, target]);
      } else await cli("xdg-open", [target]);
      return true;
    }
  }
}

export async function system(method, params = {}) {
  if (!systemMethods.has(method)) throw new Error("Unknown system method: " + method);
  const fallback = defaults[method];
  const p = { ...params, pid: Number(process.env.ICHORCAST_FRONTMOST_PID) || 0 };
  if (headless() && !["getApplications", "getDefaultApplication"].includes(method)) return fallback;
  if (method === "open" && (!p.target || p.application?.startsWith("-"))) return false;
  if (method === "getDefaultApplication" && !p.path) return {};
  if (method === "trash" || method === "showInFinder") {
    if (!p.path || (method === "trash" && [".", ".."].includes(basename(p.path)))) return false;
    p.path = resolve(p.path);
    if (p.path === "/") return false;
  }
  if (method === "pickFiles") {
    p.files = !!(p.canChooseFiles ?? p.files ?? true);
    p.dirs = !!(p.canChooseDirectories ?? p.dirs);
    p.hidden = !!(p.showHiddenFiles ?? p.hidden);
    p.multi = !!(p.allowMultipleSelection ?? p.multi ?? true);
    if (!p.files && !p.dirs) return null;
  } else if (method === "pickDate") {
    p.time = !!(p.time ?? p.type !== "date");
    const ms = Date.parse(/^\d{4}-\d\d-\d\d$/.test(p.value) ? p.value + "T00:00:00" : p.value);
    p.seconds = (Number.isNaN(ms) ? Date.now() : ms) / 1000;
  }
  try {
    if (Object.hasOwn(windows, method)) {
      if (!windowAccess()) return fallback;
      if (process.platform === "linux") return await x11Windows(method, p, cli);
    }
    if (process.platform === "darwin") return await mac(method, p);
    if (process.platform === "linux") return await linux(method, p);
  } catch { /* Missing tools, denied permissions and cancelled dialogs fail closed. */ }
  return fallback;
}
