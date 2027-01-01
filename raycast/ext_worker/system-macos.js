// Invoked by osascript -l JavaScript. All extension values arrive as JSON
// arguments. Never concatenate any of them into AppleScript or shell code.
ObjC.import("AppKit");

function application(url) {
  if (!url) return {};
  const path = ObjC.unwrap(url.path);
  if (!path) return {};
  const bundleId = ObjC.unwrap($.NSBundle.bundleWithPath(path).bundleIdentifier) || "";
  return { name: ObjC.unwrap(url.lastPathComponent).replace(/\.app$/, ""), path, bundleId };
}

function urlFor(target) {
  return /^[a-z][a-z0-9+.-]*:/i.test(target)
    ? $.NSURL.URLWithString(target) : $.NSURL.fileURLWithPath(target);
}

function applications(target) {
  const result = [];
  if (target) {
    const urls = $.NSWorkspace.sharedWorkspace.URLsForApplicationsToOpenURL(urlFor(target));
    for (let i = 0; i < urls.count; i++) result.push(application(urls.objectAtIndex(i)));
  } else {
    function addDirectory(dir, recurse) {
      const entries = $.NSFileManager.defaultManager.contentsOfDirectoryAtPathError(dir, null);
      for (let i = 0; i < entries.count; i++) {
        const entry = ObjC.unwrap(entries.objectAtIndex(i));
        if (entry.startsWith(".")) continue;
        const full = dir + "/" + entry;
        if (entry.endsWith(".app")) result.push(application($.NSURL.fileURLWithPath(full)));
        else if (recurse) addDirectory(full, false);
      }
    }
    for (const dir of ["/Applications", "/System/Applications", ObjC.unwrap($.NSHomeDirectory()) + "/Applications"]) {
      addDirectory(dir, true);
    }
  }
  return result.filter(item => item.path);
}

function trusted() {
  ObjC.import("ApplicationServices");
  ObjC.bindFunction("AXIsProcessTrusted", ["bool", []]);
  if (!$.AXIsProcessTrusted()) return false;
  ObjC.bindFunction("AXUIElementCreateApplication", ["id", ["int"]]);
  ObjC.bindFunction("AXUIElementCopyAttributeValue", ["int", ["id", "id", "id*"]]);
  return true;
}

function attribute(element, key) {
  const result = Ref();
  if (element && !$.AXUIElementCopyAttributeValue(element, $(key), result)) return result[0];
}

function selectedText(pid) {
  if (!pid || !trusted()) return "";
  // Read AX attributes directly to leave the user's pasteboard untouched.
  const focus = attribute($.AXUIElementCreateApplication(pid), "AXFocusedUIElement");
  const text = attribute(focus, "AXSelectedText");
  return text ? ObjC.unwrap(text) : "";
}

// AXPosition and AXSize each contain two 64-bit CGFloats. JXA needs a
// pointer to their bytes for AXValueCreate/GetValue, not an NSValue object.
function geometry(win, key, type, values) {
  const data = $.NSMutableData.dataWithLength(16);
  const ptr = data.mutableBytes;
  const numbers = new Float64Array(values || 2);
  const bytes = new Uint8Array(numbers.buffer);
  if (values) {
    for (let i = 0; i < 16; i++) ptr[i] = bytes[i];
    return $.AXUIElementSetAttributeValue(win, $(key), $.AXValueCreate(type, ptr)) === 0;
  }
  const value = attribute(win, key);
  if (!value || !$.AXValueGetValue(value, type, ptr)) return null;
  for (let i = 0; i < 16; i++) bytes[i] = ptr[i];
  return numbers;
}

function windows(method, p) {
  if (!trusted()) return null;
  ObjC.bindFunction("CGWindowListCopyWindowInfo", ["id", ["unsigned int", "unsigned int"]]);
  ObjC.bindFunction("AXValueGetValue", ["bool", ["id", "int", "void*"]]);
  ObjC.bindFunction("AXValueCreate", ["id", ["int", "void*"]]);
  ObjC.bindFunction("AXUIElementSetAttributeValue", ["int", ["id", "id", "id"]]);
  ObjC.bindFunction("AXUIElementIsAttributeSettable", ["int", ["id", "id", "bool*"]]);
  // Public APIs expose the currently visible space per display, not a list
  // of inactive Mission Control spaces. Convert AppKit's bottom-left origin.
  const screens = $.NSScreen.screens;
  const top = screens.objectAtIndex(0).frame.size.height;
  const desktops = [], origins = {};
  for (let i = 0; i < screens.count; i++) {
    const screen = screens.objectAtIndex(i);
    const id = String(ObjC.unwrap(screen.deviceDescription.objectForKey("NSScreenNumber")));
    const { origin, size } = screen.frame;
    origins[id] = { x: origin.x, y: top - origin.y - size.height };
    desktops.push({ id, screenId: id, active: true, type: "User", size });
  }
  // Match visible Core Graphics IDs to AX windows by owner and bounds.
  // Never use an array index to identify a window after a focus change.
  const owners = new Map();
  const list = $.CGWindowListCopyWindowInfo(17, 0); // on screen, excluding desktop elements
  const front = p.pid || $.NSWorkspace.sharedWorkspace.frontmostApplication.processIdentifier;
  for (let i = 0; i < list.count; i++) {
    const item = list.objectAtIndex(i);
    const pid = ObjC.unwrap(item.objectForKey("kCGWindowOwnerPID"));
    if (ObjC.unwrap(item.objectForKey("kCGWindowLayer")) !== 0 || (method === "getActiveWindow" && pid !== front)) continue;
    const frame = item.objectForKey("kCGWindowBounds");
    const key = ["X", "Y", "Width", "Height"].map(k => ObjC.unwrap(frame.objectForKey(k))).join(",");
    if (!owners.has(pid)) owners.set(pid, new Map());
    const ids = owners.get(pid);
    ids.set(key, ids.has(key) ? null : String(ObjC.unwrap(item.objectForKey("kCGWindowNumber"))));
  }
  const result = [];
  for (const [pid, ids] of owners) {
    const app = $.NSRunningApplication.runningApplicationWithProcessIdentifier(pid);
    const children = attribute($.AXUIElementCreateApplication(pid), "AXWindows");
    if (!children) continue;
    const matches = new Map();
    for (let i = 0; i < children.count; i++) {
      const win = children.objectAtIndex(i);
      const position = geometry(win, "AXPosition", 1), size = geometry(win, "AXSize", 2);
      if (!position || !size) continue;
      const id = ids.get([position[0], position[1], size[0], size[1]].join(","));
      if (!id || (method === "setWindowBounds" && p.id !== id)) continue;
      // Minimized or off-space AX windows can share a visible window's bounds.
      matches.set(id, matches.has(id) ? null : { win, position, size });
    }
    for (const [id, match] of matches) {
      if (!match) continue;
      const { win, position: [x, y], size: [width, height] } = match;
      const flag = key => { const value = attribute(win, key); return !!(value && ObjC.unwrap(value)); };
      const can = key => {
        const value = Ref();
        return !$.AXUIElementIsAttributeSettable(win, $(key), value) && !!value[0];
      };
      const desktop = desktops.find(d => {
        const o = origins[d.id];
        return x + width / 2 >= o.x && x + width / 2 < o.x + d.size.width &&
          y + height / 2 >= o.y && y + height / 2 < o.y + d.size.height;
      });
      if (!desktop) continue;
      const o = origins[desktop.id], fullscreen = flag("AXFullScreen");
      if (fullscreen) desktop.type = "FullScreen";
      const bounds = fullscreen ? "fullscreen" : { position: { x: x - o.x, y: y - o.y }, size: { width, height } };
      const data = { id, bounds, desktopId: desktop.id, application: application(app.bundleURL),
        active: pid === front && flag("AXMain"), fullScreenSettable: can("AXFullScreen"),
        positionable: can("AXPosition"), resizable: can("AXSize") };
      if (method === "getActiveWindow" && data.active) return data;
      if (method !== "setWindowBounds") { result.push(data); continue; }
      if (p.bounds === "fullscreen") {
        return data.fullScreenSettable && !$.AXUIElementSetAttributeValue(win, $("AXFullScreen"), $(true));
      }
      const target = p.desktopId === undefined ? desktop : desktops.find(d => d.id === p.desktopId);
      const pos = p.bounds.position || {}, sz = p.bounds.size || {};
      const move = target !== desktop || pos.x != null || pos.y != null;
      const resize = sz.width != null || sz.height != null;
      if (!target || fullscreen || (move && !data.positionable) || (resize && !data.resizable)) return false;
      const to = origins[target.id];
      if (move && !geometry(win, "AXPosition", 1, [
        to.x + (pos.x == null ? x - o.x : pos.x), to.y + (pos.y == null ? y - o.y : pos.y),
      ])) return false;
      return !resize || geometry(win, "AXSize", 2, [sz.width || width, sz.height || height]);
    }
  }
  if (method === "getDesktops") return desktops;
  return method === "getWindowsOnActiveDesktop" ? result : null;
}

function dialog(method, p) {
  const previous = $.NSWorkspace.sharedWorkspace.frontmostApplication;
  const app = $.NSApplication.sharedApplication;
  app.activateIgnoringOtherApps(true);
  try {
    if (method === "pickFiles") {
      const panel = $.NSOpenPanel.openPanel;
      panel.title = p.title || "Choose Files";
      panel.canChooseFiles = p.files;
      panel.canChooseDirectories = p.dirs;
      panel.showsHiddenFiles = p.hidden;
      panel.allowsMultipleSelection = p.multi;
      if (panel.runModal !== 1) return null;
      const paths = [];
      for (let i = 0; i < panel.URLs.count; i++) paths.push(ObjC.unwrap(panel.URLs.objectAtIndex(i).path));
      return paths;
    }
    const date = method === "pickDate";
    const alert = $.NSAlert.alloc.init;
    alert.messageText = p.title || (date ? "Choose Date" : "Confirm");
    alert.informativeText = p.message || "";
    const primary = alert.addButtonWithTitle(date ? "Choose" : p.primaryTitle || "OK");
    const cancel = alert.addButtonWithTitle("Cancel");
    cancel.keyEquivalent = "\x1b";
    if (!date) {
      if (p.destructive) {
        alert.alertStyle = 2;
        if (primary.respondsToSelector($.NSSelectorFromString("setHasDestructiveAction:"))) {
          primary.hasDestructiveAction = true;
        }
      }
      return alert.runModal === 1000;
    }
    const picker = $.NSDatePicker.alloc.initWithFrame($.NSMakeRect(0, 0, 340, 170));
    picker.datePickerStyle = 1;
    picker.datePickerElements = p.time ? 0xee : 0xe0;
    picker.dateValue = $.NSDate.dateWithTimeIntervalSince1970(p.seconds);
    picker.sizeToFit;
    alert.accessoryView = picker;
    if (alert.runModal !== 1000) return null;
    const value = p.time ? picker.dateValue : $.NSCalendar.currentCalendar.startOfDayForDate(picker.dateValue);
    return new Date(value.timeIntervalSince1970 * 1000).toISOString();
  } finally {
    if (app.isActive && previous) previous.activateWithOptions(2);
  }
}

function run(argv) {
  const method = argv[0], p = JSON.parse(argv[1]);
  const ws = $.NSWorkspace.sharedWorkspace;
  switch (method) {
    case "windowAccess": return JSON.stringify(trusted() && $.NSScreen.screens.count > 0);
    case "getDesktops": case "getActiveWindow": case "getWindowsOnActiveDesktop": case "setWindowBounds":
      return JSON.stringify(windows(method, p));
    case "getApplications": return JSON.stringify(applications(p.path));
    case "getFrontmostApplication": {
      const app = p.pid ? $.NSRunningApplication.runningApplicationWithProcessIdentifier(p.pid) : ws.frontmostApplication;
      return JSON.stringify(application(app.bundleURL));
    }
    case "getDefaultApplication":
      return JSON.stringify(application(ws.URLForApplicationToOpenURL(urlFor(p.path))));
    case "getSelectedFinderItems":
      return JSON.stringify(Application("Finder").selection().map(item => ({
        path: ObjC.unwrap($.NSURL.URLWithString(item.url()).path),
      })).filter(item => item.path));
    case "getSelectedText": return JSON.stringify(selectedText(p.pid));
    case "trash":
      return JSON.stringify(!!$.NSFileManager.defaultManager.trashItemAtURLResultingItemURLError(
        $.NSURL.fileURLWithPath(p.path), null, null));
    default: return JSON.stringify(dialog(method, p));
  }
}
