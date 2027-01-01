"use strict";
// AppKit receives local paths only. Built-in SF symbols and extension assets
// bypass this queue entirely. No remote image hosts are enabled by default.
const { mkdir, writeFile, readdir, rm, stat } = require("node:fs/promises");
const { join } = require("node:path");
const { digest } = require("./storage.cjs");

const MAX_BYTES = 256 * 1024;
const MAX_FILES = 64;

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
  const files = (await readdir(directory)).filter(name => /^[0-9a-f]{64}\.(png|jpg|webp)$/.test(name));
  if (files.length <= MAX_FILES) return;
  const entries = await Promise.all(files.map(async name => {
    const path = join(directory, name);
    return { path, time: (await stat(path)).mtimeMs };
  }));
  const expired = entries.sort((a, b) => b.time - a.time).slice(MAX_FILES);
  await Promise.all(expired.map(({ path }) => rm(path, { force: true })));
}

function createImages({ supportPath, refresh, hosts = process.env.ICHORCAST_IMAGE_HOSTS || "", request = fetch }) {
  const allowed = new Set(hosts.toLowerCase().split(",").map(s => s.trim()).filter(Boolean));
  const directory = join(supportPath, "images");
  const files = new Map();
  const queue = [];
  let ready, timer;
  let busy = 0;

  async function processImage(url) {
    await (ready ??= prepare(directory));
    const bytes = await load(url, request);
    if (!bytes || bytes.length > MAX_BYTES) return;
    const extension = format(bytes);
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
      if (url.length > MAX_BYTES * 1.34 || !/^data:image\/(?:png|jpeg|webp);base64,/i.test(url)) return fallback;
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
