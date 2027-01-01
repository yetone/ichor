"use strict";
const { join } = require("node:path");
const { tokens } = require("./icons.cjs");
const { createImages } = require("./images.cjs");

const tints = {
  "raycast-red": "#ff6363", "raycast-blue": "#4e84df", "raycast-purple": "#ac67ff",
  "raycast-orange": "#f7a64d", "raycast-yellow": "#ffcf40", "raycast-magenta": "#e55aa7",
  "raycast-green": "#36c684",
};

const slots = ["actions", "detail", "metadata", "searchBarAccessory", "alternate", "accessory"];
const actionDefaults = {
  CopyToClipboard: ["Copy to Clipboard", "CopyClipboard"],
  Paste: ["Paste", "Clipboard"], OpenInBrowser: ["Open in Browser", "Globe"],
  Open: ["Open", "ArrowNe"], OpenWith: ["Open With…", "AppWindow"],
  ShowInFinder: ["Show in Finder", "Finder"], Trash: ["Move to Trash", "Trash"],
  SubmitForm: ["Submit", "ArrowReturn"], Push: ["Show Details", "ChevronRight"],
  CreateQuicklink: ["Create Quicklink", "Quicklink"], ToggleQuickLook: ["Quick Look", "Eye"],
  CreateSnippet: ["Create Snippet", "Snippet"], PickDate: ["Choose Date", "Calendar"], Pop: ["Back", "ChevronLeft"],
};
const fields = new Set(["TextField", "PasswordField", "TextArea", "Checkbox", "Dropdown", "DatePicker", "TagPicker", "FilePicker"].map(k => "Form." + k));

function components(React) {
  // Render React elements supplied as prop values through the reconciler too.
  // In particular actions, metadata and accessories can be hook-using components.
  function component(type, children = {}) {
    function render({ children, ...props }, ref) {
      const mounted = [];
      for (const key of slots) {
        const child = props[key];
        if (child == null || typeof child !== "object") continue;
        if (!React.isValidElement(child) && !Array.isArray(child)) continue;
        mounted.push(React.createElement("Slot", { name: key, key }, child));
        delete props[key];
      }
      return React.createElement(type, { ...props, ref }, children, ...mounted);
    }
    // SDK FunctionComponents (including nested items and empty views) can
    // be called directly. Only the form inputs need forwardRef in React 18.
    const result = fields.has(type) ? React.forwardRef(render) : (props = {}) => render(props);
    result.displayName = type;
    for (const [name, nested] of Object.entries(children)) result[name] = component(type + "." + name, nested);
    return result;
  }

  const Metadata = { Label: {}, Separator: {}, Link: {}, TagList: { Item: {} } };
  const Dropdown = { Section: {}, Item: {} };
  const List = component("List", { Section: {}, Item: { Detail: { Metadata } }, Dropdown, EmptyView: {} });
  const Grid = component("Grid", { Section: {}, Item: {}, Dropdown, EmptyView: {} });
  const Detail = component("Detail", { Metadata });
  const Form = component("Form", {
    TextField: {}, PasswordField: {}, TextArea: {}, Checkbox: {}, Dropdown,
    DatePicker: {}, TagPicker: { Item: {}, Section: {} }, FilePicker: {}, Description: {}, Separator: {}, LinkAccessory: {},
  });
  const Action = component("Action", Object.fromEntries(Object.keys(actionDefaults).map(key => [key, {}])));
  const ActionPanel = component("ActionPanel", { Section: {}, Submenu: {} });
  const MenuBarExtra = component("MenuBarExtra", { Item: {}, Section: {}, Submenu: {}, Separator: {} });
  Action.Style = { Regular: "regular", Destructive: "destructive" };
  ActionPanel.Item = Action;
  Form.DatePicker.Type = { Date: "date", DateTime: "date_time" };
  Action.PickDate.Type = Form.DatePicker.Type;
  Grid.AspectRatio = {
    One: "1", ThreeToTwo: "3/2", TwoToThree: "2/3", FourToThree: "4/3", ThreeToFour: "3/4",
    SixteenToNine: "16/9", NineToSixteen: "9/16",
  };
  Grid.Inset = { Zero: "zero", Small: "sm", Medium: "md", Large: "lg" };
  Grid.Fit = { Contain: "contain", Fill: "fill" };
  Grid.ItemSize = { Small: "small", Medium: "medium", Large: "large" };
  return { List, Grid, Detail, Form, Action, ActionPanel, MenuBarExtra };
}

function createRenderer({ React, reconciler, major, notify, fail, environment, id, cache, Icon }) {
  const stack = [];
  const container = { children: [] };
  const nodes = new Map();
  const form = new Map();
  const dropdownTypes = new Set(["List.Dropdown", "Grid.Dropdown", "Form.Dropdown"]);
  const draftKey = "draft-" + environment.commandName;
  let current;
  let priority = 0;
  let schedulePending = false;
  const schedule = () => {
    if (!schedulePending) {
      schedulePending = true;
      queueMicrotask(() => {
        schedulePending = false;
        try { render(); } catch (error) { fail(error); }
      });
    }
  };
  const image = createImages({ supportPath: environment.supportPath, refresh: schedule, tints });

  function instance(type, props) {
    return { id: id(), type, props, children: [], value: undefined };
  }
  function remove(parent, child) {
    const pos = parent.children.indexOf(child);
    if (pos >= 0) parent.children.splice(pos, 1);
  }
  function append(parent, child) {
    remove(parent, child);
    parent.children.push(child);
  }
  function insert(parent, child, before) {
    remove(parent, child);
    parent.children.splice(parent.children.indexOf(before), 0, child);
  }

  const noOp = () => {};
  const nil = () => null;
  const context = {};
  const host = reconciler({
    isPrimaryRenderer: true, supportsMutation: true, supportsPersistence: false, supportsHydration: false,
    supportsMicrotasks: true, scheduleMicrotask: queueMicrotask, scheduleTimeout: setTimeout,
    cancelTimeout: clearTimeout, noTimeout: -1, now: Date.now,
    getRootHostContext: () => context, getChildHostContext: () => context,
    createInstance: instance, createTextInstance: text => instance("Text", { text }),
    shouldSetTextContent: () => false, finalizeInitialChildren: () => false,
    appendInitialChild: append, appendChild: append, appendChildToContainer: append,
    insertBefore: insert, insertInContainerBefore: insert, removeChild: remove, removeChildFromContainer: remove,
    clearContainer: target => { target.children.length = 0; },
    prepareUpdate: () => true, prepareForCommit: nil, resetAfterCommit: schedule,
    commitUpdate(node, ...args) { node.props = args[major === 18 ? 3 : 2]; },
    commitTextUpdate(node, previous, text) { node.props.text = text; },
    hideInstance(node) { node.hidden = true; }, unhideInstance(node) { node.hidden = false; },
    hideTextInstance(node) { node.hidden = true; }, unhideTextInstance(node) { node.hidden = false; },
    getPublicInstance(node) {
      return node.ref ??= {
        focus: () => notify("focus", { id: node.props.id }),
        reset() { node.value = node.props.defaultValue ?? initial(node); node.props.onChange?.(node.value); schedule(); },
      };
    },
    preparePortalMount: noOp, resetTextContent: noOp, detachDeletedInstance: noOp,
    getCurrentEventPriority: () => 16, getCurrentUpdatePriority: () => priority,
    setCurrentUpdatePriority: p => { priority = p; }, resolveUpdatePriority: () => priority || 32,
    resolveEventType: nil, resolveEventTimeStamp: () => performance.now(), trackSchedulerEvent: noOp,
    shouldAttemptEagerTransition: () => false, maySuspendCommit: () => false,
    maySuspendCommitOnUpdate: () => false, maySuspendCommitInSyncRender: () => false,
    preloadInstance: () => true, startSuspendingCommit: noOp, suspendInstance: noOp,
    waitForCommitToBeReady: nil, getSuspendedCommitReason: nil,
    NotPendingTransition: null, HostTransitionContext: React.createContext(null),
    requestPostPaintCallback: cb => setTimeout(cb, 0), resetFormInstance: noOp,
    bindToConsole: (method, args) => console[method].bind(console, ...args),
  });
  const root = major === 18
    ? host.createContainer(container, 0, null, false, null, "", fail, null)
    : host.createContainer(container, 1, null, false, null, "", fail, console.error, console.error, null);

  // Preserve previous screens in React while only publishing the visible tree.
  function update(committed = noOp) {
    host.updateContainer(stack.map(({ key, element }) => React.createElement("Screen", { key }, element)), root, null, committed);
  }
  const navigation = {
    push(element, onPop) { stack.push({ element, onPop, key: id() }); update(); },
    pop() {
      if (stack.length < 2) return;
      const screen = stack.pop();
      update();
      return screen.onPop?.();
    },
  };

  function icon(value, fallback) {
    if (value == null) return value;
    if (typeof value === "object") {
      if ("value" in value && "tooltip" in value) return icon(value.value, fallback);
      if (value.fileIcon) return value.fileIcon;
      if (value.source != null) {
        const tint = value.tintColor?.[environment.appearance] ?? value.tintColor;
        return { ...value, source: icon(value.source, icon(value.fallback)), tintColor: tints[tint] || tint };
      }
      if (value.light || value.dark) return icon(value[environment.appearance] || value.light || value.dark, fallback);
      return value;
    }
    if (typeof value !== "string") return value;
    if (tokens.has(value)) return tokens.get(value);
    if (/^(https?:|data:)/i.test(value)) return image(value, fallback);
    if (/^(?:[a-z][a-z+.-]*:|\/|@)/i.test(value) || !value.includes(".")) return value;
    return join(environment.assetsPath, value);
  }
  function gridContent(content) {
    const value = content?.value ?? content;
    if (value?.color) {
      const color = value.color[environment.appearance] ?? value.color;
      return { color: tints[color] || color, tooltip: content.tooltip };
    }
    const source = icon(value);
    if (!content?.tooltip) return source;
    return typeof source === "string" ? { source, tooltip: content.tooltip } : { ...source, tooltip: content.tooltip };
  }
  function dropdownItems(node, items = []) {
    for (const child of node.children) {
      if (child.hidden) continue;
      if (child.type.endsWith(".Item")) items.push(child.props.value);
      else dropdownItems(child, items);
    }
    return items;
  }
  function initial(node) {
    if (dropdownTypes.has(node.type)) return dropdownItems(node)[0] ?? "";
    if (node.type === "Form.Checkbox") return false;
    if (node.type === "Form.DatePicker") return null;
    if (node.type === "Form.TagPicker" || node.type === "Form.FilePicker") return [];
    return "";
  }
  function storeKey(node) { return "value-" + environment.commandName + "-" + (node.props.id || node.type); }
  function valueOf(node) {
    const p = node.props;
    if (p.value !== undefined) return p.value;
    if (node.value === undefined && p.storeValue) {
      const saved = cache.get(storeKey(node));
      if (saved !== undefined) node.value = JSON.parse(saved);
    }
    if (node.type === "List.Dropdown" || node.type === "Grid.Dropdown") {
      // Uncontrolled search accessories select the restored/default item on
      // mount. Some commands wait for that event before starting a request.
      const items = dropdownItems(node);
      if (!items.length) return "";
      if (!items.includes(node.value) || !node.initialized) {
        const selected = [node.value, p.defaultValue].find(value => items.includes(value)) ?? items[0];
        node.value = selected;
        node.initialized = true;
        Promise.resolve().then(() => nodes.has(node.id) && node.props.onChange?.(selected)).catch(fail);
      }
      return node.value;
    }
    return node.value !== undefined ? node.value : p.defaultValue ?? initial(node);
  }
  function json(node, owner) {
    const { type, id, children } = node;
    nodes.set(id, node);
    if (type === "List.Item" || type === "Grid.Item") owner = node;
    node.owner = owner;
    const { ref, children: ignored, ...props } = node.props;
    if (type === "List" || type === "Grid") {
      props.filtering ??= props.enableFiltering ?? !props.onSearchTextChange;
      props.searchText ??= node.searchText;
    }
    if (owner === node) props.id ??= String(id);
    if (fields.has(type) && props.id != null) form.set(String(props.id), node);
    if (fields.has(type) || dropdownTypes.has(type)) props.value = valueOf(node);
    if (type.startsWith("Action.")) {
      const defaults = actionDefaults[type.slice(7)];
      if (defaults) {
        props.title ||= defaults[0];
        props.icon ??= Icon[defaults[1]];
      }
      // Action payloads may contain sensitive data. Keep them in the worker.
      for (const key of ["target", "content", "path", "paths", "url", "quicklink", "snippet", "application"]) delete props[key];
    }
    if (props.icon) props.icon = icon(props.icon);
    if (type === "Grid.Item") {
      props.content = gridContent(props.content);
      if (props.accessory) props.accessories = [props.accessory];
    }
    if (props.accessories) props.accessories = props.accessories.filter(Boolean).map(a => ({ ...a, icon: icon(a.icon) }));
    if (props.shortcut?.macOS) props.shortcut = process.platform === "win32" ? props.shortcut.Windows || props.shortcut.windows : props.shortcut.macOS;

    const result = { id, type, props, children: [] };
    for (const child of children) {
      if (child.hidden) continue;
      if (child.type === "Slot") {
        const items = child.children.filter(c => !c.hidden).map(c => json(c, owner));
        if (items.length) props[child.props.name] = items.length === 1 ? items[0] : items;
      } else {
        result.children.push(json(child, owner));
      }
    }
    return result;
  }
  function render() {
    const screen = container.children.at(-1);
    current = screen?.children.find(node => !node.hidden);
    nodes.clear();
    form.clear();
    if (!current) {
      // A committed null means the extension intentionally has no status item
      // right now (e.g. outside working hours). Keep manual launches editable.
      if (screen && environment.commandMode === "menu-bar" && environment.launchType === "userInitiated") {
        notify("render", { id: screen.id, type: "MenuBarExtra", depth: container.children.length,
          props: { hidden: true }, children: [{ type: "MenuBarExtra.EmptyView", children: [],
            props: { title: "This menu bar command is currently inactive" } }] });
      }
      return;
    }
    notify("render", { ...json(current), depth: container.children.length });
  }
  function parsed(node, value) {
    if (node.type === "Form.DatePicker") return value ? new Date(value) : null;
    if (node.type === "Form.Checkbox") return [true, "true", 1, "1"].includes(value);
    if (["Form.FilePicker", "Form.TagPicker"].includes(node.type) && !Array.isArray(value)) {
      return value ? value.split(",").map(s => s.trim()) : [];
    }
    return value;
  }
  function values(input = {}, draft = false) {
    const entries = [];
    for (const [key, node] of form) {
      if (draft && node.type === "Form.PasswordField") continue;
      entries.push([key, parsed(node, Object.hasOwn(input, key) ? input[key] : valueOf(node))]);
    }
    return Object.fromEntries(entries);
  }
  async function change(node, value) {
    if (!node) return;
    node.value = parsed(node, value);
    if (node.props.storeValue) cache.set(storeKey(node), JSON.stringify(node.value));
    if (current.props.enableDrafts) {
      // Controlled fields still have their previous props until React commits.
      const draft = values({ [node.props.id]: node.value }, true);
      cache.set(draftKey, JSON.stringify(draft));
    }
    return node.props.onChange?.(node.value);
  }
  function search(text) {
    if (!current) return;
    const node = current;
    node.searchText = text;
    const handler = node.props.onSearchTextChange;
    if (node.props.throttle && handler) {
      clearTimeout(node.timer);
      node.timer = setTimeout(() => Promise.resolve().then(() => handler(text)).catch(fail), 200);
    } else return handler?.(text);
  }
  const events = {
    search: p => search(p.text),
    select: p => current?.props.onSelectionChange?.(p.id),
    dropdown: p => change([...nodes.values()].find(node => ["List.Dropdown", "Grid.Dropdown"].includes(node.type)), p.value),
    change: p => change(form.get(String(p.id)), p.value),
    pop: navigation.pop,
    submenu: p => nodes.get(p.id)?.props.onOpen?.(),
    focus: p => form.get(p.id)?.props.onFocus?.({ target: { id: p.id, value: values()[p.id] }, type: "focus" }),
    blur: p => form.get(p.id)?.props.onBlur?.({ target: { id: p.id, value: values()[p.id] }, type: "blur" }),
    loadMore: () => current?.props.pagination?.onLoadMore?.(),
  };
  return {
    navigation, nodes, values, events,
    dispose() {
      clearTimeout(current?.timer);
      stack.length = 0;
      update();
    },
    refresh() {
      for (const screen of stack) {
        if (React.isValidElement(screen.element)) screen.element = React.cloneElement(screen.element);
      }
      if (stack.length) update(schedule);
    },
    async clearSearchBar() { await search(""); schedule(); },
    draft: () => JSON.parse(cache.get(draftKey) ?? "null") ?? undefined,
    clearDraft: () => cache.remove(draftKey),
  };
}

module.exports = { components, createRenderer };
