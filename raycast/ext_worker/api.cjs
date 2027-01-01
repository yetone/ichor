"use strict";
const { randomUUID } = require("node:crypto");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { createOAuth } = require("./oauth.cjs");
const { createWindowManagement, windowAccess } = require("./window.cjs");
const execute = promisify(execFile);

const LaunchType = { UserInitiated: "userInitiated", Background: "background" };
const PopToRootType = { Default: "default", Immediate: "immediate", Suspended: "suspended" };
const Color = {
  Blue: "raycast-blue", Green: "raycast-green", Magenta: "raycast-magenta", Orange: "raycast-orange",
  Purple: "raycast-purple", Red: "raycast-red", Yellow: "raycast-yellow",
  PrimaryText: "raycast-primary-text", SecondaryText: "raycast-secondary-text",
};
const Image = { Mask: { Circle: "circle", RoundedRectangle: "roundedRectangle" } };
const Alert = { ActionStyle: { Default: "default", Cancel: "cancel", Destructive: "destructive" } };
const shortcut = (key, ...modifiers) => ({ key, modifiers: modifiers.length ? modifiers : ["cmd"] });
const Keyboard = { Shortcut: { Common: {
  Copy: shortcut("c"), CopyDeeplink: shortcut("c", "cmd", "shift"), CopyName: shortcut("c", "cmd", "opt"),
  CopyPath: shortcut("c", "cmd", "shift"), Save: shortcut("s"), Duplicate: shortcut("d"), Edit: shortcut("e"),
  MoveDown: shortcut("arrowDown", "opt"), MoveUp: shortcut("arrowUp", "opt"), New: shortcut("n"), Open: shortcut("o"),
  OpenWith: shortcut("o", "cmd", "shift"), Pin: shortcut("p", "cmd", "shift"), Refresh: shortcut("r"),
  Remove: shortcut("x", "ctrl"), RemoveAll: shortcut("x", "ctrl", "shift"), ToggleQuickLook: shortcut("y"),
} } };

const unsupported = feature => new Error(feature + " is unavailable in IchorCast");
const AI = {
  Model: new Proxy({}, { get: (_, key) => String(key).toLowerCase().replaceAll("_", "-") }),
  ask() {
    const response = Promise.reject(unsupported("Raycast AI"));
    response.on = () => response;
    return response;
  },
  async refreshModels() {},
  async experimental_decide() { throw unsupported("Raycast AI"); },
};
const BrowserExtension = {
  async getTabs() { return []; },
  async getContent() { throw unsupported("Raycast Browser Extension"); },
};

function textOf(content) {
  return String(content && typeof content === "object" ? content.text ?? content.file ?? content.html ?? "" : content);
}
const appName = app => typeof app === "string" ? app : app?.path || app?.bundleId || app?.name;

function createAPI({ React, components, renderer, environment, home, storage, Icon, prefs, notify, request, id,
  openPreferences, windowRequest, launchCommand, updateCommandMetadata, consent }) {
  const { List, Form, Detail, ActionPanel, Action } = components;
  const { Cache, LocalStorage } = storage;
  const WindowManagement = createWindowManagement(request);
  environment.canAccess = feature => {
    if (feature === WindowManagement) return windowAccess();
    return !!feature && feature !== AI && feature !== BrowserExtension;
  };
  const Clipboard = {
    async copy(content, options) { await request("clipboardCopy", { text: textOf(content), ...options }); },
    async paste(content, options) { await request("clipboardPaste", { text: textOf(content), ...options }); },
    async read(options) { return { text: await request("clipboardRead", options) }; },
    async readText(options) { return request("clipboardRead", options); },
    async clear() { await request("clipboardClear"); },
  };
  let activeToast;
  class Toast {
    static Style = { Success: "SUCCESS", Failure: "FAILURE", Animated: "ANIMATED" };
    constructor(options) {
      this.options = { style: Toast.Style.Success, ...options };
      this.actions = new Map();
    }
    send() {
      if (activeToast !== this) return;
      const data = { ...this.options };
      this.actions.clear();
      for (const key of ["primaryAction", "secondaryAction"]) {
        const action = data[key];
        if (action) {
          const actionId = id();
          this.actions.set(actionId, () => action.onAction?.(this));
          data[key] = { ...action, id: actionId };
        }
      }
      notify("toast", data);
    }
    async show() { activeToast = this; this.send(); }
    async hide() {
      if (activeToast === this) {
        activeToast = undefined;
        notify("hideToast");
      }
    }
  }
  for (const key of ["style", "title", "message", "primaryAction", "secondaryAction"]) {
    Object.defineProperty(Toast.prototype, key, {
      get() { return this.options[key]; },
      set(value) { this.options[key] = value; this.send(); },
    });
  }
  async function showToast(options, title, message) {
    const toast = new Toast(typeof options === "string" ? { style: options, title, message } : options);
    await toast.show();
    return toast;
  }
  async function showHUD(title, options) { notify("hud", { title, ...options }); }
  async function confirmAlert({ title, message, primaryAction, dismissAction }) {
    const confirmed = await request("confirmAlert", {
      title, message, primaryTitle: primaryAction?.title || "OK",
      destructive: primaryAction?.style === Alert.ActionStyle.Destructive,
    });
    await (confirmed ? primaryAction : dismissAction)?.onAction?.();
    return !!confirmed;
  }
  async function perform(method, params) {
    if (await request(method, params) === false) throw new Error("IchorCast could not perform " + method);
  }
  async function open(target, application) { await perform("open", { target: String(target), application: appName(application) }); }
  async function getApplications(path) { return request("getApplications", path ? { path: String(path) } : {}); }
  async function showInFinder(path) { await perform("showInFinder", { path: String(path) }); }
  async function trash(paths) {
    for (const path of [paths].flat()) await perform("trash", { path: String(path) });
  }

  async function action({ id, values = {}, event }) {
    if (activeToast?.actions.has(id)) return activeToast.actions.get(id)();
    const node = renderer.nodes.get(id);
    if (!node) return;
    const p = node.props;
    switch (node.type) {
      case "Action.Push":
        renderer.navigation.push(p.target, p.onPop);
        await p.onPush?.();
        break;
      case "Action.Pop":
        await renderer.navigation.pop();
        break;
      case "Action.PickDate": {
        const result = await request("pickDate", { title: p.title, time: p.type !== "date", min: p.min, max: p.max });
        if (result == null) return;
        const date = new Date(result);
        if (!Number.isFinite(+date) || date < p.min || date > p.max) {
          return showToast({ style: Toast.Style.Failure, title: "Date outside the allowed range" });
        }
        await p.onChange?.(date);
        break;
      }
      case "Action.SubmitForm":
        if ((await p.onSubmit?.(renderer.values(values))) !== false) renderer.clearDraft();
        break;
      case "Action.CopyToClipboard":
        await Clipboard.copy(p.content, { transient: p.transient, concealed: p.concealed });
        await p.onCopy?.(p.content);
        break;
      case "Action.Paste":
        await Clipboard.paste(p.content);
        await p.onPaste?.(p.content);
        break;
      case "Action.OpenInBrowser":
      case "Action.Open":
        await open(p.url || p.target, p.application);
        await p.onOpen?.(p.url || p.target);
        break;
      case "Action.OpenWith": {
        const apps = await getApplications(p.path);
        renderer.navigation.push(React.createElement(List, { navigationTitle: "Open With" }, apps.map(app =>
          React.createElement(List.Item, {
            key: app.path, title: app.name, icon: { fileIcon: app.path },
            actions: React.createElement(ActionPanel, null, React.createElement(Action.Open, {
              target: p.path, application: app, onOpen: p.onOpen,
            })),
          }))));
        break;
      }
      case "Action.Trash":
        await trash(p.paths);
        await p.onTrash?.(p.paths);
        break;
      case "Action.ShowInFinder":
        await showInFinder(p.path);
        await p.onShow?.(p.path);
        break;
      case "Action.CreateQuicklink":
        await perform("createQuicklink", { ...p.quicklink, application: appName(p.quicklink.application) });
        break;
      case "Action.CreateSnippet": {
        const { name, keyword, text } = p.snippet;
        await perform("createSnippet", { name, keyword, text });
        break;
      }
      case "Form.LinkAccessory": return open(p.target);
      case "Action.ToggleQuickLook": {
        const quickLook = node.owner?.props.quickLook;
        const file = quickLook?.path ?? quickLook?.file;
        if (file && process.platform === "darwin") await execute("/usr/bin/qlmanage", ["-p", file]);
        else if (file) await open(file);
        else if (quickLook?.text) renderer.navigation.push(React.createElement(Detail, { markdown: quickLook.text }));
        break;
      }
      case "MenuBarExtra.Item": return p.onAction?.(event || { type: "left-click" });
      default:
        if (node.type.endsWith(".Metadata.Link")) await open(p.target);
    }
    return p.onAction?.();
  }
  const api = {
    ...components, Clipboard, LocalStorage, Cache, environment, Icon, Color, Image, Keyboard, LaunchType,
    PopToRootType, Alert, Toast, showToast, showHUD, confirmAlert, open, getApplications, showInFinder, trash,
    OAuth: createOAuth({ environment, home, open, consent }), AI, BrowserExtension, unstable_AI: AI,
    launchCommand, updateCommandMetadata, WindowManagement,
    useNavigation: () => renderer.navigation, useId: React.useId, randomId: randomUUID,
    clearSearchBar: renderer.clearSearchBar,
    getPreferenceValues: prefs.values, openExtensionPreferences: openPreferences, openCommandPreferences: openPreferences,
    get preferences() { return Object.fromEntries(prefs.fields().map(field => [field.name, field])); },
    closeMainWindow: options => windowRequest("closeMainWindow", options), popToRoot: options => windowRequest("popToRoot", options),
    getDefaultApplication: path => request("getDefaultApplication", { path: String(path) }),
    getFrontmostApplication: () => request("getFrontmostApplication"),
    getSelectedFinderItems: () => request("getSelectedFinderItems"), getSelectedText: () => request("getSelectedText"),
    captureException: error => console.error(error),
    ActionPanelItem: Action, ActionPanelSection: ActionPanel.Section, ActionPanelSubmenu: ActionPanel.Submenu,
    FormDropdownItem: Form.Dropdown.Item, FormDropdownSection: Form.Dropdown.Section, FormTagPickerItem: Form.TagPicker.Item,
    ImageMask: Image.Mask, ToastStyle: Toast.Style, AlertActionStyle: Alert.ActionStyle,
    copyTextToClipboard: Clipboard.copy, clearClipboard: Clipboard.clear, pasteText: Clipboard.paste,
    getLocalStorageItem: LocalStorage.getItem, setLocalStorageItem: LocalStorage.setItem,
    allLocalStorageItems: LocalStorage.allItems, clearLocalStorage: LocalStorage.clear, removeLocalStorageItem: LocalStorage.removeItem,
  };
  for (const key of ["Item", "Section", "Dropdown", "EmptyView"]) api["List" + key] = List[key];
  for (const key of Object.keys(Form)) if (Form[key]?.displayName) api["Form" + key] = Form[key];
  for (const key of Object.keys(Action)) if (Action[key]?.displayName) api[key + "Action"] = Action[key];
  return { api, action };
}

module.exports = { createAPI };
