// Keep native startup dependency-free. npm's stdout must never reach the RPC pipe.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));

export function installDependencies(cwd, runtime = false) {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const npmArgs = [
    runtime && existsSync(join(cwd, "package-lock.json")) ? "ci" : "install",
    "--ignore-scripts", "--omit=dev", "--legacy-peer-deps", "--prefer-offline",
    "--no-fund", "--no-audit", "--fetch-retries=2", "--fetch-timeout=30000",
  ];
  const options = { cwd, stdio: ["ignore", 2, 2], windowsHide: true };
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
  if (Object.keys(dependencies).some(name => !existsSync(join(here, "node_modules", name, "package.json")))) {
    installDependencies(here, true);
  }
}
