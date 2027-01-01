# Raycast runtime validation

## Installer and official bundles

Xiaomi GPU, Ubuntu WSL2 `magpie-desktop`, Node `v22.23.4`, npm `10.9.9`,
Bun `1.4.2`. The installer work used the following runner from the worktree
root. The project test runs use a separate verification copy on the same host.

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD/raycast/ext_worker" '
  export HOME=$HOME/ichorcast-branch2-e2e
  node installer.mjs search "checklist"
  for ext in checklist html-colors random-color uuid-generator advice-slip
  do
    node installer.mjs install "$ext"
  done
  bun installer.mjs search "random color"
'
```

The GitHub directory index contained 4,012 extensions. Online searches
returned `Checklist` by `zeekrey` and `Random Color` by `srcrip`. On first
use the installer bootstrapped 10 runtime packages. Each of these five
unmodified extensions was fetched from
[raycast/extensions at b3aa1be](https://github.com/raycast/extensions/tree/b3aa1be1cb5ab2fa6734f91521dcc62c016f5899/extensions).

```jsonl
{"jsonrpc":"2.0","method":"installed","params":{"name":"checklist","title":"Checklist","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"html-colors","title":"HTML Colors","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"random-color","title":"Random Color","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"uuid-generator","title":"UUID Generator","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
{"jsonrpc":"2.0","method":"installed","params":{"name":"advice-slip","title":"Advice Slip","revision":"b3aa1be1cb5ab2fa6734f91521dcc62c016f5899"}}
```

A separate Node check read all five manifests, asserted that each icon
existed, opened all 14 command bundles, verified the external
`require("@raycast/api")` and checked that no bare `require("@raycast/utils")`
remained. A fetch to `https://api.adviceslip.com/advice` returned HTTP 200
and a JSON slip with ID 185.

| Extension | React | Bundles | Sample command | Bundle length in JS string units |
| --- | ---: | ---: | --- | ---: |
| checklist | 18 | 1 | show-checklists | 724115 |
| html-colors | 19 | 1 | html-color | 675454 |
| random-color | 19 | 2 | select-color | 3522 |
| uuid-generator | 19 | 9 | generate | 5685 |
| advice-slip | 19 | 1 | get-advice | 581663 |

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD/raycast/ext_worker" '
  export HOME=$HOME/ichorcast-branch2-e2e
  npm ci --omit=dev --ignore-scripts --prefer-offline --no-audit --no-fund &&
    node --test installer.test.mjs
'
```

```text
ok 1 - offline fallback and cached Store index work without network
ok 2 - compile local TSX, preserve metadata, reject traversal, retain a working release on failure
ok 3 - import an already compiled Raycast config directory with Bun
# tests 3
# pass 3
# fail 0
```

A second isolated check used a fresh copy of the installer and set `PATH`
to a temporary directory containing only the Bun executable. Running
`bun installer.mjs install "$temp/app"` against a local TSX extension using
`@raycast/utils` bootstrapped Bun dependencies, produced `greet.cjs` (8,786
bytes) and returned `installed` for `bun-example`.

An independent WSL2 smoke run copied the same five installs into a temporary
`ICHORCAST_HOME` and spawned each command with both `node worker.mjs` and
`bun worker.mjs`. A Node JSON-RPC harness supplied an in-memory clipboard,
checked the messages below and closed stdin after each command. Both runtimes
passed. This check exercised the Worker separately from the native bridge.

| Command | Observed messages and assertions |
| --- | --- |
| `random-color select-color` | Grid with 10 items and 3 dropdown options, selection and copy |
| `uuid-generator generate` and `viewHistory` | Optional arguments, UUID copy, HUD, done, same UUID in a new process |
| `checklist show-checklists` | List to Form at depth 2, add task, edit two fields, submit, List at depth 1, title persisted on restart |
| `html-colors html-color` | 156 items, search for `darkgreen`, one result, Show Details, copy `#006400`, success toast |
| `advice-slip get-advice` | Detail transitioned from loading to nonempty advice |

## React worker and API tests

The portable suite ran in its own verification directory on Xiaomi GPU
WSL2 `magpie-desktop`, Node `v22.23.4` and Bun `1.4.2`. The runner's source
copy was kept separate from the installer's and native test directories.
The following commands reproduce the suite using a clean dependency install.

```sh
mkdir -p /private/tmp/ichorcast-b2-worker
cp -R raycast/ext_worker/fixtures /private/tmp/ichorcast-b2-worker/
cp raycast/ext_worker/*.{mjs,cjs,json} raycast/ext_worker/.npmrc /private/tmp/ichorcast-b2-worker/
"$HOME/.local/bin/wsl-run" -C /private/tmp/ichorcast-b2-worker '
  set -e
  dir="$HOME/runs/ichorcast-b2-worker-sdk"
  mkdir -p "$dir"
  cp -R * .npmrc "$dir/"
  cd "$dir"
  npm ci --ignore-scripts --prefer-offline --no-audit --no-fund
  npm test
  ps -eo pid,comm,args | grep -E "(node|bun) .*(worker[.]mjs|commands[.]jsx)" | grep -v grep || true
'
```

`node --test worker.test.mjs` passed all eight initial cases. After adding
SQLite and image checks, the complete `npm test` run also included all three
installer tests. The post-test process check returned no matching workers.

```text
ok 4 - Icon enum and native rendering tokens cover the installed official API
ok 5 - LRU capacity, subscriptions and extension isolation
ok 6 - remote image hosts require opt-in, with deduplication and local paths
ok 7 - node React 18 / real utils hooks, slots, navigation, form, menu
ok 8 - node React 19 / real utils hooks, slots, navigation, form, menu
ok 9 - node no-view / prefs, RPC, toast, OAuth loopback, restart
ok 10 - node utils 2 useSQL reads a real SQLite database
ok 11 - bun React 18 / real utils hooks, slots, navigation, form, menu
ok 12 - bun React 19 / real utils hooks, slots, navigation, form, menu
ok 13 - bun no-view / prefs, RPC, toast, OAuth loopback, restart
ok 14 - bun utils 2 useSQL reads a real SQLite database
# tests 14
# pass 14
# fail 0
# duration_ms 3850.532055
```

The fixture bundles the upstream `@raycast/utils` 1.19.1 or 2.3.3 with
esbuild and runs each runtime as a separate process. Checks cover context,
state, effects, refs, memoization, reducers, callbacks, search and selection,
dropdowns, metadata, submenus, push/pop and form submission across three
navigation levels. The hooks include `usePromise`, `useCachedPromise`,
`useCachedState`, `useFetch` against a local HTTP server, `useExec` with a
real subprocess, `useForm` and `useSQL` against a temporary SQLite database.
Node emitted its experimental SQLite warning.

The test client answers clipboard, selection, applications, alerts and
browser-open RPC calls. OAuth tests use a real loopback server, reject an
incorrect state, accept the test code, check encrypted owner-only token
files and reload tokens, LocalStorage and Cache after a process restart.
The test does not log into a provider or exercise macOS Keychain. The image
test uses an injected HTTP response to check the hostname allowlist, omitted
credentials, disabled redirects, deduplication and a local image file.

## Final native runs and cross-compilation

These are the final runs from the repository root. All commands exited with
status zero. Sizes are in bytes, before distribution packaging. The macOS
executable is 1.15 MiB. It contains no bundled Node, Bun or browser runtime.

| Target | Host | raycast/main | tests/raycast_test | Execution |
| --- | --- | ---: | ---: | --- |
| macos-arm64 | Mica | 1206215 | 1239247 | AppKit headless |
| linux-x64 | Xiaomi GPU WSL2 | 1270712 | 1287072 | GTK3 under Xvfb |
| linux-arm64 | Xiaomi GPU WSL2 | 1184672 | 1184648 | Cross-compiled |
| windows-x64 | Xiaomi GPU WSL2 | 1484800 | 1510400 | Cross-compiled |
| wasm32 | Xiaomi GPU WSL2 | 166761 | 172082 | Test in Node, packaged app in Chromium |

### AppKit

Both Macs were checked before each run. On the last check Mica had 12 cores,
a one-minute load of 11.54, 84% memory free and its external volume mounted.
Mote had 18 cores, load 38.63 and 81% memory free. The earlier focused
subprocess check also ran on Mote. Mica ran the final headless tests with
Node 22.22.0 and npm 10.9.4.

```sh
for m in mote mica; do (ssh -o ConnectTimeout=4 "$m" 'hostname; sysctl -n hw.ncpu vm.loadavg; memory_pressure -Q; ps -axo pcpu,comm | sort -rn | head -5; ps -axo pid,pcpu,comm | grep -Ei "playwright|\.test$|ichor|xcodebuild|swift-build|cargo|go$|npm" | cut -c1-100 | head -6; node -v; bun -v; ls -ld /Volumes/thinkplus' ) & done; wait
"$HOME/.local/bin/mica-run" -C "$PWD" /bin/bash -c "$(cat <<'RUN'
set -e; mkdir -p build; gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1; export HOME=$(mktemp -d); for src in raycast/main tests/nui_test tests/raycast_test tests/raycast_ext_runtime_test; do
file=build/${src##*/}
./build/ichor build --target macos-arm64 "$src.ichor" -o "$file"; wc -c "$file"; done
./build/nui_test; echo NUI-PASS
./build/raycast_test; echo Raycast-PASS
(cd raycast/ext_worker && npm ci --omit=dev --ignore-scripts --no-audit --prefer-offline --no-fund)
ICHORCAST_OFFLINE=1 ICHORCAST_LOCAL_TEST=1 ./build/raycast_ext_runtime_test; echo Ext-PASS
RUN
)"
```


```text
 1206215 build/main
  429787 build/nui_test
 1239247 build/raycast_test
 1239291 build/raycast_ext_runtime_test
NUI-PASS
Raycast-PASS
added 10 packages in 188ms
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
Ext-PASS
```

npm warned that the development dependency `@raycast/api@2.18.1` requests
Node >=22.22.2. This run installed only the ten runtime packages. The full
development tests ran on Node 22.23.4 in WSL2.

### GTK3, Node, Bun, WebAssembly and the five official extensions

Xiaomi GPU had 32 logical CPUs, 29 GiB available memory and 96% CPU idle
before the final run. The runner uses the `magpie-desktop` distro. The
official extension directory is the one created in the installer run above.
Each invocation gets a fresh profile for preferences, cache and LocalStorage.
The tests use the app dispatcher, NUI input events, the native bridge and a
real child process with stdin/stdout. A test tick calls the same handler as
the 16 ms UI timer.

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD" "$(cat <<'RUN'
set -e; mkdir -p build; gzip -dc bootstrap/ichor_stage0.linux-x64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1; export HOME=$HOME/ichorcast-branch2-e2e; mkdir -p "$HOME"; set -eu
vmstat 1 2 | tail -1
for target in linux-x64 linux-arm64 windows-x64 wasm32; do
  for src in raycast/main tests/raycast_test; do
    file="build/${src##*/}-$target"
    ./build/ichor build --target "$target" "$src.ichor" -o "$file"
    wc -c "$file"
  done
done
./build/ichor build ui/web_pack.ichor -o build/nui_pack
./build/nui_pack raycast/main.ichor build/raycast.wasm build/raycast.html IchorCast
node -e "const fs=require('node:fs'); for (const p of ['build/raycast.wasm','build/raycast_test-wasm32']) { const b=fs.readFileSync(p); if(!WebAssembly.validate(b)) throw Error(p); console.log('validated',p); }"
./build/ichor build tests/nui_test.ichor -o build/nui_test
xvfb-run -a ./build/nui_test && echo NUI-PASS
xvfb-run -a ./build/raycast_test-linux-x64 && echo Raycast-PASS
./build/ichor build tests/raycast_ext_runtime_test.ichor -o build/ext_test
(cd raycast/ext_worker && npm ci --ignore-scripts --prefer-offline --no-fund --no-audit && npm test)
src=$HOME/.ichorcast
temp=$(mktemp -d)
HOME=$temp ICHORCAST_LOCAL_TEST=1 ICHORCAST_OFFLINE=1 timeout 90 xvfb-run -a stdbuf -oL ./build/ext_test
official=$(mktemp -d)
mkdir -p "$official/.ichorcast"
ln -s "$src/raycast-extensions" "$official/.ichorcast/raycast-extensions"
HOME=$official ICHORCAST_OFFICIAL_TEST=1 timeout 90 xvfb-run -a stdbuf -oL ./build/ext_test
ps -eo pid,ppid,stat,comm,args | grep -E "(node|bun) .*(worker[.]mjs|commands[.]jsx)" | grep -v grep || true
export HOME=/home/yeton
node -e 'const fs=require("fs"); WebAssembly.instantiate(fs.readFileSync("build/raycast_test-wasm32")).then(({instance})=>{const rc=instance.exports.main();console.log("Wasm test return",rc);if(Number(rc)) process.exitCode=1;});'
node -e 'const fs=require("fs"); (async()=>{const {chromium}=require("playwright");const browser=await chromium.launch({headless:true});try{const p=await browser.newPage();p.setDefaultTimeout(6000);p.on("pageerror",console.error);await p.route("**/*",route=>{const url=route.request().url();if(url.endsWith("raycast.html")||url.endsWith("raycast.wasm")) return route.fulfill({path:"build/"+url.split("/").pop(),contentType:url.endsWith(".wasm")?"application/wasm":"text/html"});return route.abort()});await p.goto("http://localhost/raycast.html");const input=p.locator("input:visible").first();await input.fill("World Clock");await p.getByText("World Clock", {exact:true}).first().waitFor();await input.press("Enter");await p.getByText("Tokyo",{exact:true}).first().waitFor();console.log("PASS Chromium packaged wasm search World Clock -> Tokyo");}finally{await browser.close()}})()'
RUN
)"
```

Selected console output from the final run follows. Installer cases 1–3
and Worker cases 4–10 are listed above. Random colors, UUIDs and the live
Advice Slip response vary between runs.

```text
packed pure-Ichor NUI Web app: build/raycast.wasm + build/raycast.html
validated build/raycast.wasm
validated build/raycast_test-wasm32
NUI-PASS
Raycast-PASS
added 158 packages in 2s
ok 11 - node validates edits and keeps no-view RPC alive after close and pop
ok 12 - node action callbacks, Open With navigation, preferences and toast actions
ok 13 - bun React 18 / real utils hooks, slots, navigation, form, menu
ok 14 - bun React 19 / real utils hooks, slots, navigation, form, menu
ok 15 - bun no-view / prefs, RPC, toast, OAuth loopback, restart
ok 16 - bun utils 2 useSQL reads a real SQLite database
ok 17 - bun validates edits and keeps no-view RPC alive after close and pop
ok 18 - bun action callbacks, Open With navigation, preferences and toast actions
# tests 18
# pass 18
# fail 0
# skipped 0
# duration_ms 3188.333022
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
checklist/show-checklists
checklist/show-checklists
PASS List → Form → ESC → Form → add task → submit → List → restart: IchorCast QA, 1 task
html-colors/html-color
156
Color copied to clipboard · #006400
PASS search darkgreen → Show Details → metadata → Copy HEX #006400
random-color/select-color
random
#ecbed8
random-color/select-color
PASS Grid, 3 dropdown options, storeValue after restart, selection, clipboard
uuid-generator/generate
dfec21d1-53eb-4917-84c2-c8f7d81f17de
uuid-generator/viewHistory
PASS arguments → no-view → clipboard → LocalStorage history
advice-slip/get-advice
# Just because you are offended, doesn't mean you are right.
PASS @raycast/utils useFetch → live Advice Slip Detail
PASS official extensions, all child processes reaped
Wasm test return 0n
PASS Chromium packaged wasm search World Clock -> Tokyo
```

The process search returned no surviving workers. The native tests also
check that the child PID is no longer waitable after shutdown. WSL logged
a display escape warning, Node's SQLite experimental warning and an upstream
punycode deprecation warning. The Random Color extension labels its random
option as coming soon. The test checks the stored selection and clipboard
value, without assuming a palette change.

## Coverage limits

The five official packages exercise six distinct commands from the 14 built
bundles. The other commands and the rest of the catalog were not exercised.
macOS ran the local Store fixture with simulated events and no visible
windows. The tests check submitted date and file values, menu actions and
the rendered NUI model. They do not click through AppKit pickers, the system
status menu, Finder, Accessibility permissions, trash or confirmation dialogs.
OAuth used a loopback callback with test credentials. No external provider
login or macOS Keychain operation was performed. Windows and WebAssembly
disable external workers. Linux ARM64 and Windows need on-device checks.
