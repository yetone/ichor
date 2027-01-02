// Keep native startup dependency-free. npm's stdout must never reach the RPC pipe.
// Never write node_modules inside a signed/read-only application bundle; fall back
// to a writable per-user cache under $ICHORCAST_HOME/ext_runtime.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));

function hasDeps(dir, dependencies) {
  return Object.keys(dependencies).every(name => existsSync(join(dir, "node_modules", name, "package.json")));
}

function syncFile(src, dst) {
  if (!existsSync(src)) return;
  const content = readFileSync(src);
  if (existsSync(dst) && readFileSync(dst).equals(content)) return;
  writeFileSync(dst, content, { mode: 0o600 });
}

export function installDependencies(cwd, runtime = false) {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const npmArgs = [
    runtime && existsSync(join(cwd, "package-lock.json")) ? "ci" : "install",
    "--ignore-scripts", "--omit=dev", "--legacy-peer-deps", "--prefer-offline",
    "--no-fund", "--no-audit", "--fetch-retries=2", "--fetch-timeout=20000",
  ];
  const options = { cwd, stdio: ["ignore", 2, 2], windowsHide: true, timeout: 60000 };
  // A cached package index can predate an extension's version requirement.
  // Refresh only on ETARGET, retaining the same script and peer-dependency policy.
  let run = spawnSync(npm, npmArgs, { ...options, stdio: ["ignore", 2, "pipe"], maxBuffer: 8 << 20 });
  if (run.stderr?.length) process.stderr.write(run.stderr);
  if (run.status && /\bETARGET\b/.test(run.stderr)) {
    run = spawnSync(npm, npmArgs.map(arg => arg === "--prefer-offline" ? "--prefer-online" : arg), options);
  }
  if (run.error?.code === "ENOENT" || run.error?.code === "EINVAL") {
    run = spawnSync("bun", ["install", "--ignore-scripts", "--production", "--no-save"], options);
  }
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error("Dependency installation failed. Check npm registry access.");
}

export function ensureRuntime() {
  const { dependencies } = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
  if (hasDeps(here, dependencies)) return here;
  const rt = resolve(
    process.env.ICHORCAST_RUNTIME_DIR
    || join(resolve(process.env.ICHORCAST_HOME || join(homedir(), ".ichorcast")), "ext_runtime"),
  );
  if (hasDeps(rt, dependencies)) return rt;
  mkdirSync(rt, { recursive: true, mode: 0o700 });
  syncFile(join(here, "package.json"), join(rt, "package.json"));
  syncFile(join(here, "package-lock.json"), join(rt, "package-lock.json"));
  if (!hasDeps(rt, dependencies)) installDependencies(rt, true);
  return rt;
}

export function runtimeRequire() {
  return createRequire(join(ensureRuntime(), "package.json"));
}
