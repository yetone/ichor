// Native sessions keep the React tree, callbacks and all option values here.
// The launcher only receives the controls needed to display the current view.
const escapes = { "\\": "\\\\", "\r": "\\r", "\n": "\\n", "\t": "\\t", "\0": "�" };
const unescape = { "\\": "\\", n: "\n", r: "\r", t: "\t" };
function line(tokens) {
  return tokens.map(value => String(value ?? "").replace(/[\\\r\n\t\0]/g, c => escapes[c])).join("\t");
}
export function encode(...tokens) { return line(tokens); }
function text(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  return String(value?.value ?? value ?? "");
}
const join = (values, separator = " · ") => values.map(text).filter(Boolean).join(separator);
const source = value => text(value?.source ?? (typeof value === "string" ? value : ""));
const picture = image => {
  const icon = source(image);
  const path = icon.startsWith("/") ? icon : "";
  const glyph = path ? (image.mask ? "@mask:" + image.mask : "@photo") : icon;
  const color = image?.color ?? image?.tintColor;
  return { glyph, path, color: /^#[\da-f]{6}$/i.test(color) ? parseInt(color.slice(1), 16) : -1 };
};
const keyCodes = { enter: 13, return: 13, backspace: 8, space: 32, arrowleft: 128, arrowright: 129, arrowdown: 130, arrowup: 131 };
const keyNames = { 13: "↵", 8: "⌫", 32: "Space", 128: "←", 129: "→", 130: "↓", 131: "↑" };
const keyMap = { 9: 269, 10: 368, 11: 300, 12: 1144, 13: 2403, 15: 356 };
function shortcut({ key, modifiers = [] } = {}) {
  key = text(key).toLowerCase();
  const base = key.length === 1 ? key.charCodeAt(0) : keyCodes[key];
  if (!base || !modifiers.length) return { code: 0, label: "" };
  let code = base, label = "";
  for (const [mod, bit, symbol] of [["ctrl", 1024, "⌃"], ["opt", 512, "⌥"], ["shift", 2048, "⇧"], ["cmd", 256, "⌘"]]) {
    if (modifiers.includes(mod) || (mod === "opt" && modifiers.includes("alt"))) {
      code |= bit;
      label += symbol;
    }
  }
  return { code, label: label + (keyNames[base] || key.toUpperCase()) };
}
function options(nodes = []) {
  if (!Array.isArray(nodes)) return [];
  return nodes.flatMap(node => {
    const p = node.props ?? node;
    return p.value != null ? [p] : options(node.children);
  });
}
function indexOf(opts, value) {
  return opts.length ? Math.max(0, opts.findIndex(item => item.value === value)) : -1;
}

const kinds = {
  "Form.PasswordField": 2, password: 2, "Form.TextArea": 3,
  "Form.Checkbox": 4, checkbox: 4, "Form.Dropdown": 5, dropdown: 5,
  "Form.FilePicker": 6, file: 6, directory: 6, "Form.TagPicker": 7, "Form.DatePicker": 8,
  "Form.Description": 9, "Form.LinkAccessory": 9, "Form.Separator": 10,
};
function field(node, preferences) {
  const p = node.props ?? node;
  const kind = kinds[node.type] ?? 1;
  const id = preferences ? p.name : p.id;
  const choices = options(preferences ? p.data : node.children);
  let value = p.value ?? p.default ?? p.defaultValue;
  if (kind === 5) value = choices[indexOf(choices, value)]?.value;
  if (kind === 9) value = p.text;
  const label = p.error || (text(p.title || id) + (p.required ? " *" : ""));
  return { kind, id, p, choices, value, label };
}
function emitField(out, { kind, id, p, choices, value, label }) {
  if (kind === 4) value = Number(!!value);
  else if (kind === 5) value = indexOf(choices, value);
  else if (Array.isArray(value)) value = value.join(kind === 6 ? " | " : ", ");
  const hint = kind === 7 ? "Separate tags with commas" : kind === 8 ? "YYYY-MM-DD or ISO date and time" : "";
  const caption = (kind === 4 && p.text) || p.placeholder || p.description || hint;
  out.push("F", kind, id, label, text(value), caption, Number(!!p.error));
  if (kind === 7) out.push("o", "Add tag…");
  for (const option of choices) out.push("o", option.title || option.value);
}
function matches(item, query) {
  const haystack = [text(item.title), ...(item.keywords ?? [])].join(" ").toLowerCase();
  let i = 0;
  for (const c of query) {
    i = haystack.indexOf(c, i);
    if (i < 0) return false;
    i++;
  }
  return true;
}
function listRows(root, query) {
  const rows = [];
  let empty;
  function collect(children) {
    for (const node of children) {
      const { type, props: p } = node;
      if (type.endsWith(".EmptyView")) { empty = node; continue; }
      if (type.endsWith(".Section") || type === "MenuBarExtra.Submenu") {
        const header = root.type !== "Grid" && (p.title || p.subtitle);
        if (header) rows.push({ node, header: true });
        const before = rows.length;
        collect(node.children);
        if (header && rows.length === before) rows.pop();
      } else if (type.endsWith(".Item") && (!query || matches(p, query))) {
        rows.push({ node, id: text(p.id ?? node.id) });
      }
    }
  }
  collect(root.children);
  return { rows, empty };
}
function emitRow(out, { node, header }, grid) {
  const p = node.props;
  const { glyph, path, color } = picture(grid ? p.content : p.icon);
  const accessories = (p.accessories ?? []).map(a => a.text ?? a.tag ?? a.date ?? a.tooltip);
  out.push("R", header ? 1 : grid ? 3 : 0, glyph, text(p.title), text(p.subtitle),
    join([p.accessoryTitle, ...accessories], "  "), path, color);
}
function emitMenu(out, nodes, level = 0) {
  for (const { type, props, id, children } of nodes) {
    const kind = { "MenuBarExtra.Section": 1, "MenuBarExtra.Submenu": 2, "MenuBarExtra.Separator": 3 }[type] || 0;
    out.push("m", level, kind, text(props.title), id, shortcut(props.shortcut ?? undefined).code);
    if (children.length) emitMenu(out, children, level + Number(kind === 2));
  }
}
function emitDetail(out, detail) {
  const links = [];
  out.push("D", detail?.props.markdown);
  const metadata = detail?.props.metadata;
  const entries = [metadata].flat().flatMap(node => node?.type?.endsWith(".Metadata") ? node.children : [node]);
  for (const node of entries) {
    if (typeof node === "string" || typeof node === "number") {
      out.push("M", 0, "", "", text(node));
      links.push(null);
      continue;
    }
    if (!node?.props) continue;
    const p = node.props;
    if (node.type.endsWith(".TagList") && node.children.some(child => child.props.onAction)) {
      for (const [index, { id, props }] of node.children.entries()) {
        out.push("M", 0, props.onAction ? "@link" : source(props.icon), index === 0 ? text(p.title) : "", text(props.text));
        links.push(props.onAction ? id : null);
      }
      continue;
    }
    const value = join([p.text || p.target, ...node.children.map(child => child.props.text)]);
    out.push("M", Number(!p.title && !value), p.target ? "@link" : source(p.icon), text(p.title), value);
    links.push(p.target ? node.id : null);
  }
  return links;
}

function actions(panel) {
  if (!panel) return [];
  if (Array.isArray(panel)) return panel.flatMap(actions);
  if (panel.type === "ActionPanel" || panel.type === "ActionPanel.Section") return actions(panel.children);
  return [panel];
}
function button(title, command, icon = "@return", shortcut) {
  return { props: { title, icon, shortcut }, command };
}

export function createNative({ write, fail }) {
  const emit = (...tokens) => write(encode(...tokens) + "\n");
  let events, title, root, screen, toast, focus, cols, drop, fields = [], links = [], rows = [], panel = [], selected = -1;
  const screens = new Map();
  const pending = new Map();
  let sequence = 0, dialogs = 0, lastRows;
  const dispatch = async (name, params = {}) => events[name]?.(params);
  async function request(method, params = {}) {
    if (method === "createSnippet") {
      emit("S", params.name, params.keyword, params.text);
      return true;
    }
    const op = {
      clipboardCopy: ["C", params.text], clipboardClear: ["C", ""], clipboardPaste: ["P", params.text],
      clipboardRead: ["G"], createQuicklink: ["J", params.name, params.link],
      closeMainWindow: ["W", 1], popToRoot: ["W", 0],
    }[method];
    if (!op) {
      const { systemMethods, system } = await import("./system.mjs");
      if (!systemMethods.has(method)) throw new Error("Unsupported native operation " + method);
      if (!dialogs++) emit("B", 1);
      try { return await system(method, params); }
      finally { if (!--dialogs) emit("B", 0); }
    }
    if (op[0] === "W" && !params.deferUntilDone) {
      emit("X", op[1]);
      return true;
    }
    return new Promise(resolve => {
      const key = ++sequence;
      pending.set(key, value => resolve(op[0] === "G" ? value : value === "1"));
      emit(op[0], key, ...op.slice(1));
    });
  }

  function buttons(item) {
    if (root.type === "Preferences") return [button(root.arguments ? "Run" : "Save", "save")];
    let result = actions(item?.props.actions ?? root.props.actions);
    const link = root.props.searchBarAccessory;
    if (link?.type === "Form.LinkAccessory") {
      result.push({ id: link.id, props: { title: link.props.text, icon: "@link" } });
    }
    if (item?.type === "MenuBarExtra.Item") result = [{ id: item.id, props: { ...item.props, title: "Run" } }];
    for (const id of screen.menus) {
      const menu = result.find(a => a.id === id);
      if (!menu) { screen.menus.length = 0; break; }
      result = actions(menu.children);
    }
    if (!result.length && !screen.menus.length) result.push(button("Back", "back", "@back"));
    for (const action of [toast?.primaryAction, toast?.secondaryAction]) {
      if (action) result.push({ id: action.id, props: action });
    }
    if (!screen.menus.length) result.push(button("Command Preferences", "settings", "@settings", { key: ",", modifiers: ["cmd"] }));
    return result;
  }

  function commit() {
    if (!root) return;
    const { type, props: p } = root;
    const grid = type === "Grid";
    const prefs = type === "Preferences";
    const form = type === "Form" || prefs;
    cols = grid ? (p.columns > 0 && p.columns <= 16 ? p.columns : 5) : 0;
    const list = listRows(root, p.filtering === false ? "" : screen.query.toLowerCase());
    rows = list.rows;
    selected = rows.findIndex(row => !row.header && row.id === screen.selected);
    if (selected < 0) selected = rows.findIndex(row => !row.header);
    const row = rows[selected];
    const item = row?.node ?? list.empty;
    screen.selected = row?.id ?? null;
    drop = options(p.searchBarAccessory?.children);
    const dropdown = indexOf(drop, screen.dropdown ?? p.searchBarAccessory?.props.value);
    const label = prefs && !root.arguments ? "Command Preferences" : p.navigationTitle || title;
    panel = buttons(item);
    const codes = panel.map(a => shortcut(a.props.shortcut ?? undefined));
    const keys = codes.map(sc => sc.code).filter(Boolean).join(",");
    const tray = type === "MenuBarExtra" && !p.hidden ? p.title || label : "";
    const header = encode("V", type, root.depth, Number(!!p.isLoading), label, p.searchBarPlaceholder || label, screen.query,
      panel[0]?.props.title || "Back", selected, cols, dropdown, keys, tray);
    const items = [], out = [];
    for (const row of rows) emitRow(items, row, grid);
    const encoded = line(items);
    // Preserve scroll position and native cells when only selection or actions change.
    const body = lastRows?.type === type && lastRows.encoded === encoded ? "=" : encoded;
    lastRows = { type, encoded };
    links = [];
    if (type === "Detail" || p.isShowingDetail) links = emitDetail(out, type === "Detail" ? root : item?.props.detail);
    if (!row && !form && type !== "Detail") {
      out.push("Z", join([item?.props.title, item?.props.description], " — ") || (p.isLoading ? "Loading…" : "No Results"));
    }
    for (const option of drop) out.push("O", option.title || option.value);
    panel.forEach((action, i) => {
      const submenu = action.type === "ActionPanel.Submenu";
      const { icon, title, style } = action.props;
      action.code = codes[i].code;
      out.push("A", text(title), source(icon), submenu ? "›" : codes[i].label || (i ? "" : "↵"),
        style === "destructive" ? 0xe05263 : -1, Number(submenu));
    });
    for (const field of fields) emitField(out, field);
    if (focus >= 0) out.push("f", focus);
    focus = -1;
    if (tray) emitMenu(out, root.children);
    if (grid) out.push("g", p.aspectRatio, p.fit, p.inset);
    // A long list may exceed the JS engine's limit on function arguments.
    write([header, body, line(out)].filter(Boolean).join("\t") + "\n");
    if ((type === "List" || grid) && screen.reported !== screen.selected) {
      screen.reported = screen.selected;
      dispatch("select", { id: screen.selected }).catch(fail);
    }
  }

  function show(node) {
    const prefs = node.type === "Preferences";
    const fresh = node.id !== root?.id || node.type !== root?.type;
    root = node;
    const level = prefs ? 0 : root.depth;
    if (!prefs) for (const depth of screens.keys()) if (depth > level) screens.delete(depth);
    if (screens.get(level)?.id !== node.id || prefs) {
      screens.set(level, { id: node.id, query: "", menus: [] });
    }
    screen = screens.get(level);
    const p = root.props;
    if (fresh) screen.menus.length = 0;
    if (p.searchText != null) screen.query = p.searchText;
    if (p.selectedItemId != null) screen.selected = text(p.selectedItemId);
    screen.dropdown = p.searchBarAccessory?.props.value;
    fields = (prefs ? root.fields : root.type === "Form" ? root.children : []).map(node => field(node, prefs));
    if (fresh && fields.length) {
      focus = fields.findIndex(field => field.p.autoFocus);
      if (focus < 0) focus = fields.findIndex(field => field.kind < 9);
    }
    commit();
  }

  function notify(method, p = {}) {
    switch (method) {
      case "metadata": return emit("u");
      case "render": return show(p);
      case "preferences": return show({ type: "Preferences", id: 0, depth: 1, props: {}, children: [], ...p });
      case "toast": {
        const previous = toast;
        toast = p;
        emit("T", p.style === "FAILURE" ? 2 : p.style === "ANIMATED" ? 1 : 0, join([p.title, p.message]));
        if (p.primaryAction || p.secondaryAction || previous?.primaryAction || previous?.secondaryAction) commit();
        return;
      }
      case "hud": return emit("T", 0, p.title);
      case "hideToast": toast = undefined; emit("H"); return commit();
      case "done": return emit("X", Number(!!p.closeMainWindow));
      case "error": return emit("!", p.message);
      case "focus": {
        const index = fields.findIndex(f => f.id === p.id);
        if (index >= 0) emit("f", index);
      }
    }
  }

  function select(index) {
    if (!rows[index] || rows[index].header) return;
    screen.selected = rows[index].id;
    screen.menus.length = 0;
    commit();
    if (index === rows.length - 1 && root.props.pagination?.hasMore) return dispatch("loadMore");
  }
  function values() {
    return Object.fromEntries(fields.filter(f => f.id && f.kind < 9).map(f => [f.id, f.value ?? ""]));
  }
  function execute(index) {
    const action = panel[index];
    if (!action) return;
    if (action.type === "ActionPanel.Submenu") {
      screen.menus.push(action.id);
      commit();
      return dispatch("submenu", { id: action.id });
    }
    if (screen.menus.length) {
      screen.menus.length = 0;
      commit();
    }
    switch (action.command) {
      case "settings": return dispatch("settings");
      case "save": return dispatch("preferences", { values: values() });
      case "back": return root.depth > 1 ? dispatch("pop") : emit("X", 0);
      default: return dispatch("action", { id: action.id, values: values() });
    }
  }
  function key(code) {
    const shortcutCode = keyMap[code] || (code >= 16 && code <= 24 ? code + 289 : code);
    const found = panel.findIndex(a => a.code && a.code === shortcutCode);
    if (found >= 0) return execute(found);
    if (code === 3 || code === 9) return execute(code === 3 ? 0 : 1);
    if (code === 4) return dispatch("pop");
    if (code === 11) return dispatch("settings");
    const step = cols || 1;
    const delta = { 1: -step, 2: step, 6: cols ? -1 : 0, 7: cols ? 1 : 0 }[code];
    if (!delta || selected < 0) return;
    const n = rows.length;
    let index = (selected + delta + n * 16) % n;
    for (let i = 0; i < n && rows[index].header; i++) index = (index + Math.sign(delta) + n) % n;
    return select(index);
  }
  async function change(op, index, input) {
    const field = fields[index];
    if (!field) return;
    const { p, kind, choices, value, id } = field;
    let next = input;
    if (op === "Y") {
      const tag = choices[Number(input) - 1]?.value;
      if (tag == null) return;
      next = [...new Set([...(value || []), tag])];
    } else if (op === "I") {
      if (kind === 8) {
        next = await request("pickDate", { title: p.title, value: text(value), time: p.type !== "date" });
      } else if (kind === 6) {
        const multiple = root.type === "Form" && p.allowMultipleSelection !== false;
        const paths = await request("pickFiles", {
          title: p.title, files: p.type !== "directory" && p.canChooseFiles !== false,
          dirs: p.type === "directory" || !!p.canChooseDirectories, multi: multiple, hidden: !!p.showHiddenFiles,
        });
        if (!paths?.length) return;
        next = root.type === "Preferences" ? paths[0] : multiple ? [...(value || []), ...paths] : paths;
      } else return;
      if (next == null || fields[index]?.id !== id) return;
    } else if (kind === 4) next = input === "1";
    else if (kind === 5) next = choices[Number(input)]?.value;
    else if (kind === 7 || (kind === 6 && root.type === "Form")) {
      next = input.split(kind === 7 ? "," : "|").map(s => s.trim()).filter(Boolean);
    }
    fields[index].value = next;
    if (op !== "F") commit();
    if (root.type === "Form") return dispatch("change", { id, value: next });
  }
  async function receive(line) {
    const [op, raw, data = ""] = line.split("\t");
    const index = Number(raw);
    const input = data.replace(/\\([nrt\\])/g, (_, key) => unescape[key]);
    if (op === "r") {
      pending.get(index)?.(input);
      pending.delete(index);
      return;
    }
    if (!root) return;
    switch (op) {
      case "Q":
        screen.query = input;
        if (root.props.filtering !== false) commit();
        return dispatch("search", { text: input });
      case "S": return select(index);
      case "L": if (links[index]) return dispatch("action", { id: links[index] }); break;
      case "K": return key(index);
      case "O":
        if (!drop[index]) return;
        screen.dropdown = drop[index].value;
        return dispatch("dropdown", { value: screen.dropdown });
      case "F": case "I": case "Y": return change(op, index, input);
      case "M": return dispatch("action", { id: index });
      case "E": return execute(index);
      case "U": screen.menus.pop(); return commit();
      case "N":
        if (!screen.menus.length) return;
        screen.menus.length = 0;
        return commit();
    }
  }
  return { request, notify, receive, attach(handlers, commandTitle) {
    events = handlers;
    title = commandTitle;
    root = screen = lastRows = toast = undefined;
    screens.clear();
  } };
}
