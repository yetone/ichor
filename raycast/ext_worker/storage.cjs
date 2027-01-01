"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { createHash, randomUUID } = require("node:crypto");

const digest = (key) => createHash("sha256").update(String(key)).digest("hex");

function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return {};
  }
}

// Use a sibling temporary file so readers never see a truncated value.
function writeJSON(file, data) {
  const temp = file + "." + randomUUID();
  try {
    fs.writeFileSync(temp, JSON.stringify(data), { flag: "wx", mode: 0o600 });
    fs.renameSync(temp, file);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

function createStorage(supportPath) {
  fs.mkdirSync(supportPath, { recursive: true, mode: 0o700 });
  const file = path.join(supportPath, "storage.json");
  const LocalStorage = {
    async getItem(key) {
      const items = readJSON(file);
      return Object.hasOwn(items, key) ? items[key] : undefined;
    },
    async setItem(key, value) { writeJSON(file, { ...readJSON(file), [key]: value }); },
    async removeItem(key) {
      const items = readJSON(file);
      delete items[key];
      writeJSON(file, items);
    },
    async allItems() { return readJSON(file); },
    async clear() { writeJSON(file, {}); },
  };

  const subscriptions = new Map();
  class Cache {
    static STORAGE_DIRECTORY_NAME = "cache";
    static DEFAULT_CAPACITY = 10 * 1024 * 1024;
    constructor({ directory, namespace = "", capacity = Cache.DEFAULT_CAPACITY } = {}) {
      this.capacity = capacity;
      // @raycast/utils passes cache.subscribe directly to useSyncExternalStore.
      this.subscribe = this.subscribe.bind(this);
      this.storageDirectory = path.join(directory || supportPath, Cache.STORAGE_DIRECTORY_NAME, digest(namespace));
      fs.mkdirSync(this.storageDirectory, { recursive: true, mode: 0o700 });
    }
    file(key) { return path.join(this.storageDirectory, digest(key) + ".json"); }
    entries() {
      return fs.readdirSync(this.storageDirectory).filter(name => /^[a-f0-9]{64}\.json$/.test(name));
    }
    get isEmpty() { return !this.entries().length; }
    get(key) {
      const file = this.file(key);
      const { value } = readJSON(file);
      if (value !== undefined) fs.utimesSync(file, new Date(), new Date());
      return value;
    }
    has(key) { return fs.existsSync(this.file(key)); }
    set(key, value) {
      const file = this.file(key);
      writeJSON(file, { value });
      let bytes = 0;
      const entries = this.entries().map(name => {
        const entry = path.join(this.storageDirectory, name);
        const stat = fs.statSync(entry);
        bytes += stat.size;
        return { entry, time: entry === file ? Infinity : stat.mtimeMs };
      });
      if (bytes > this.capacity) {
        // Capacity applies to the UTF-8 data alone, excluding the JSON envelope.
        bytes = entries.reduce((sum, item) => {
          item.size = Buffer.byteLength(readJSON(item.entry).value);
          return sum + item.size;
        }, 0);
        entries.sort((a, b) => a.time - b.time);
        for (const { entry, size } of entries) {
          if (bytes <= this.capacity) break;
          fs.rmSync(entry, { force: true });
          bytes -= size;
        }
      }
      this.notify(key, value);
    }
    remove(key) {
      if (!this.has(key)) return false;
      fs.rmSync(this.file(key), { force: true });
      this.notify(key);
      return true;
    }
    clear({ notifySubscribers = true } = {}) {
      for (const entry of this.entries()) fs.rmSync(path.join(this.storageDirectory, entry), { force: true });
      if (notifySubscribers) this.notify();
    }
    subscribe(fn) {
      const subscribers = subscriptions.get(this.storageDirectory) || new Set();
      subscriptions.set(this.storageDirectory, subscribers);
      subscribers.add(fn);
      return () => {
        subscribers.delete(fn);
        if (!subscribers.size) subscriptions.delete(this.storageDirectory);
      };
    }
    notify(key, data) {
      for (const fn of subscriptions.get(this.storageDirectory) || []) fn(key, data);
    }
  }
  return { Cache, LocalStorage };
}

function preferences(supportPath, manifest, command) {
  const globalFile = path.join(supportPath, "preferences.json");
  const commandFile = path.join(supportPath, "preferences-" + digest(command.name) + ".json");
  const extension = manifest.preferences || [];
  const local = command.preferences || [];
  const definitions = [...extension, ...local];
  function fields(input = {}) {
    const globalValues = readJSON(globalFile);
    const localValues = readJSON(commandFile);
    return definitions.map(field => {
      const source = local.includes(field) ? localValues : globalValues;
      const fallback = field.default ?? (field.type === "checkbox" ? false : undefined);
      const saved = Object.hasOwn(source, field.name) ? source[field.name] : fallback;
      const value = Object.hasOwn(input, field.name) ? input[field.name] : saved;
      return { ...field, value: field.type === "checkbox" ? [true, "true", 1, "1"].includes(value) : value };
    });
  }
  function save(values) {
    for (const [file, schema] of [[globalFile, extension], [commandFile, local]]) {
      if (!schema.length) continue;
      const data = { ...readJSON(file) };
      for (const { name, type } of schema) {
        if (!Object.hasOwn(values, name)) continue;
        const value = values[name];
        const parsed = type === "checkbox" ? [true, "true", 1, "1"].includes(value) : value;
        Object.defineProperty(data, name, { value: parsed, enumerable: true, configurable: true });
      }
      writeJSON(file, data);
    }
  }
  return {
    fields, save,
    values: () => Object.fromEntries(fields().map(({ name, value }) => [name, value])),
    missing: input => fields(input).some(({ required, value }) => required && (value == null || value === "")),
  };
}

module.exports = { createStorage, preferences, digest, readJSON, writeJSON };
