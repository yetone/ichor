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

function selectedText(pid) {
  if (!pid) return "";
  ObjC.import("ApplicationServices");
  // Use AX attributes directly to leave the user's pasteboard untouched.
  ObjC.bindFunction("AXIsProcessTrusted", ["bool", []]);
  if (!$.AXIsProcessTrusted()) return "";
  ObjC.bindFunction("AXUIElementCreateApplication", ["id", ["int"]]);
  ObjC.bindFunction("AXUIElementCopyAttributeValue", ["int", ["id", "id", "id*"]]);
  const focus = Ref(), text = Ref();
  if ($.AXUIElementCopyAttributeValue($.AXUIElementCreateApplication(pid), $("AXFocusedUIElement"), focus)) return "";
  if ($.AXUIElementCopyAttributeValue(focus[0], $("AXSelectedText"), text)) return "";
  return ObjC.unwrap(text[0]) || "";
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
