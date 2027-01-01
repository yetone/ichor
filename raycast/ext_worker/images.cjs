"use strict";
// AppKit receives local paths only. Built-in SF symbols and extension assets
// bypass this queue entirely. No remote image hosts are enabled by default.
const { mkdir, writeFile, readdir, rm, stat } = require("node:fs/promises");
const { join } = require("node:path");
const { digest } = require("./storage.cjs");

const MAX_BYTES = 256 * 1024;
const MAX_FILES = 64;

// getAvatarIcon and getProgressIcon return percent-encoded SVG. Accept
// a small static subset only for inline icons. No external references,
// styles, entities, events, scripts, embedded images or unbounded sizes.
function inlineIcon(url, tints) {
  if (url.length > 32768) return;
  const svg = decodeURIComponent(url.slice(url.indexOf(",") + 1)).trim();
  if (!svg.startsWith("<svg ") || !svg.endsWith("</svg>") || /[&\\\0]/.test(svg)) return;
  const token = /<\/?(svg|circle|path|text|defs|linearGradient|stop)\b([^<>]*)>|[^<>]+/gy;
  const attribute = /\s+([a-zA-Z\d-]+)="([^"]*)"/gy;
  const stack = [];
  let index = 0;
  while (index < svg.length) {
    const part = token.exec(svg);
    if (!part) return;
    index = token.lastIndex;
    const [markup, name, rest] = part;
    if (!name) {
      if (markup.trim() && stack.at(-1) !== "text") return;
      continue;
    }
    if (markup.startsWith("</")) {
      if (rest || stack.pop() !== name) return;
      continue;
    }
    if ((name === "svg") !== (index === markup.length) || stack.length > 5) return;
    const attrs = rest.replace(/\/$/, "").trimEnd();
    let pos = 0, dimensions = 0;
    while (pos < attrs.length) {
      attribute.lastIndex = pos;
      const pair = attribute.exec(attrs);
      if (!pair) return;
      pos = attribute.lastIndex;
      const [, key, value] = pair;
      if (key === "xmlns") {
        if (value !== "http://www.w3.org/2000/svg") return;
      } else if (key === "width" || key === "height") {
        if (!/^[1-9]\d{0,2}(?:px)?$/.test(value)) return;
        dimensions |= key === "width" ? 1 : 2;
      } else if (["fill", "stroke", "stop-color"].includes(key)) {
        if (!/^(?:#[\da-f]{3,8}|[a-z-]+|url\(#[a-z][\w-]*\))$/i.test(value)) return;
      } else if (!/^(?:id|x[12]?|y[12]?|cx|cy|r|d|offset|opacity|stroke-width|font-size|font-family|text-anchor|dominant-baseline|viewBox)$/.test(key)
        || !/^[\w .,%+-]+$/.test(value)) return;
    }
    if (name === "svg" && dimensions !== 3) return;
    if (!rest.endsWith("/")) stack.push(name);
  }
  if (stack.length) return;
  return Buffer.from(svg.replace(/"raycast-[a-z-]+"/g, value => JSON.stringify(tints[value.slice(1, -1)] ?? "currentColor")));
}

function format(bytes) {
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP") return "webp";
}

async function load(url, request) {
  if (url.startsWith("data:")) {
    const base64 = url.slice(url.indexOf(",") + 1);
    return Buffer.from(base64, "base64");
  }
  const response = await request(url, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(5000) });
  if (!response.ok || Number(response.headers.get("content-length")) > MAX_BYTES ||
      !/^image\/(png|jpeg|webp)\b/i.test(response.headers.get("content-type"))) {
    await response.body?.cancel();
    return;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) return;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function prepare(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const files = (await readdir(directory)).filter(name => /^[0-9a-f]{64}\.(png|jpg|webp|svg)$/.test(name));
  if (files.length <= MAX_FILES) return;
  const entries = await Promise.all(files.map(async name => {
    const path = join(directory, name);
    return { path, time: (await stat(path)).mtimeMs };
  }));
  const expired = entries.sort((a, b) => b.time - a.time).slice(MAX_FILES);
  await Promise.all(expired.map(({ path }) => rm(path, { force: true })));
}

function createImages({ supportPath, refresh, hosts = process.env.ICHORCAST_IMAGE_HOSTS || "", request = fetch, tints = {} }) {
  const allowed = new Set(hosts.toLowerCase().split(",").map(s => s.trim()).filter(Boolean));
  const directory = join(supportPath, "images");
  const files = new Map();
  const queue = [];
  let ready, timer;
  let busy = 0;

  async function processImage(url) {
    await (ready ??= prepare(directory));
    const svg = url.startsWith("data:image/svg+xml,");
    const bytes = svg ? inlineIcon(url, tints) : await load(url, request);
    if (!bytes || bytes.length > MAX_BYTES) return;
    const extension = svg ? "svg" : format(bytes);
    if (!extension) return;
    const path = join(directory, digest(bytes.toString("base64")) + "." + extension);
    try {
      await writeFile(path, bytes, { flag: "wx", mode: 0o600 });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
    files.set(url, path);
    timer ??= setTimeout(() => { timer = undefined; refresh(); }, 80);
  }
  function drain() {
    if (busy >= 4 || !queue.length) return;
    busy++;
    processImage(queue.shift()).catch(() => {}).finally(() => { busy--; drain(); });
  }
  return function image(url, fallback = "@sf:photo") {
    if (files.has(url)) return files.get(url) ?? fallback;
    if (files.size >= MAX_FILES) return fallback;
    if (url.startsWith("data:")) {
      if (url.length > MAX_BYTES * 1.34 || (!url.startsWith("data:image/svg+xml,%3Csvg") &&
        !/^data:image\/(?:png|jpeg|webp);base64,/i.test(url))) return fallback;
    } else {
      if (!allowed.size || url.length > 8192) return fallback;
      let parsed;
      try { parsed = new URL(url); } catch { return fallback; }
      if (parsed.protocol !== "https:" || parsed.port || parsed.username || parsed.password ||
          !allowed.has(parsed.hostname)) return fallback;
    }
    files.set(url, undefined);
    queue.push(url);
    drain();
    return fallback;
  };
}

module.exports = { createImages };
