# Raycast runtime validation

## Launcher size gate

All five uncompressed `raycast/main.ichor` builds passed. Sizes are bytes
before packaging. The test column is a separate build from the same checkout.
Each baseline and candidate pair used the same repository stage0 executable
for that host. No compiler changes or post-processing were involved.

| Target | Host | 67d3616 | 427a74a | Now | Δ vs 67d3616 | Δ % | Limit | tests/raycast_test |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| macos-arm64 | Mica | 1041015 | 1206215 | 1041095 | +80 | +0.008% | 1075000 | 1057615 |
| linux-x64 | WSL2 | 1073312 | 1270712 | 1040800 | -32512 | -3.029% | 1110000 | 970336 |
| linux-arm64 | WSL2 | 1052808 | 1184672 | 987528 | -65280 | -6.201% | 1090000 | 986696 |
| windows-x64 | WSL2 | 1254400 | 1484800 | 1191424 | -62976 | -5.020% | 1290000 | 1133568 |
| wasm32 | WSL2 | 162162 | 166761 | 162535 | +373 | +0.230% | 163000 | 167856 |

The macOS launcher is 0.993 MiB. React, Node, Bun and the installer live
outside the executable. The worker projects the tree into display records.
The desktop code still handles the nonblocking pipes, native controls,
AppKit drawing, key handling and status menus. Using the target intrinsic
at NUI dispatch sites lets stage0 omit code from other platforms.

### Baseline and routing

The baseline was exported to a temporary directory without switching
branches. Both Macs were checked before each macOS verification. The last
check showed Mica at load 16.16 on 12 cores with 84% memory free and
`/Volumes/thinkplus` mounted. Mote had load 30.49 on 18 cores with 81%
memory free and browser jobs running. Mica ran the focused headless checks.
Xiaomi GPU had 29 GiB available and 95% CPU idle in the WSL2 sample.

```sh
ssh -o ConnectTimeout=5 xiaomi-gpu wsl -d magpie-desktop -u yeton -- bash -s <<'CHECK'
uptime;free -h; vmstat 1 2 | tail -1; ps -eo pcpu,comm --sort=-pcpu | head -7
CHECK
for m in mote mica; do (ssh -o ConnectTimeout=4 "$m" 'hostname; sysctl -n hw.ncpu vm.loadavg; memory_pressure -Q; ps -axo pcpu,comm | sort -rn | head -5; ps -axo pid,pcpu,comm | grep -Ei "playwright|\.test$|ichor|xcodebuild|swift-build|cargo|go$|npm" | cut -c1-100 | head -6; node -v; bun -v; ls -ld /Volumes/thinkplus' ) & done; wait
dir=$(mktemp -d /private/tmp/ichorcast-main.XXXXXXXX)
git archive 67d3616 | tar -xf - -C "$dir"
"$HOME/.local/bin/mica-run" -C "$dir" /bin/bash -c "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1
export HOME=$(mktemp -d)
./build/ichor build --target macos-arm64 raycast/main.ichor -o build/main; wc -c build/main
RUN
)"
"$HOME/.local/bin/wsl-run" -C "$dir" "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.linux-x64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1
export HOME=$HOME/ichorcast-branch2-e2e; mkdir -p "$HOME"
for t in linux-x64 linux-arm64 windows-x64 wasm32; do
  ./build/ichor build --target "$t" raycast/main.ichor -o build/main-"$t"
  wc -c build/main-"$t"
done
RUN
)"
```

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

## Final verification with the flat protocol

### macOS arm64 on Mica

```sh
"$HOME/.local/bin/mica-run" -C "$PWD" /bin/bash -c "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1
export HOME=$(mktemp -d)
for src in raycast/main tests/nui_test tests/raycast_test tests/raycast_ext_runtime_test; do
file=build/${src##*/}
./build/ichor build --target macos-arm64 "$src.ichor" -o "$file"; wc -c "$file"; done
test "$(wc -c < build/main)" -le 1075000
./build/nui_test; echo NUI-PASS
./build/raycast_test; echo Raycast-PASS
(cd raycast/ext_worker && npm ci --omit=dev --ignore-scripts --no-audit --prefer-offline --no-fund)
ICHORCAST_OFFLINE=1 ICHORCAST_LOCAL_TEST=1 ./build/raycast_ext_runtime_test; echo Ext-PASS
node --input-type=module -e 'import {system} from "./raycast/ext_worker/system.mjs";const apps=await system("getApplications");const app=await system("getDefaultApplication",{path:"https://example.com"}); console.log("apps",apps.length,"default URL handler",app.name);if(!apps.length||!app.name)process.exit(1)'
RUN
)"
```

```text
 1041095 build/main
  363739 build/nui_test
 1057615 build/raycast_test
 1057659 build/raycast_ext_runtime_test
NUI-PASS
Raycast-PASS
npm warn EBADENGINE Unsupported engine {
npm warn EBADENGINE   package: '@raycast/api@2.18.1',
npm warn EBADENGINE   required: { node: '>=22.22.2' },
npm warn EBADENGINE   current: { node: 'v22.22.0', npm: '10.9.4' }
npm warn EBADENGINE }

added 10 packages in 268ms
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
	\🚀
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
Ext-PASS
apps 74 default URL handler Safari
```

Mica used Node 22.22.0 and npm 10.9.4. The development-only API typings
require a later Node patch. The ten runtime dependencies installed, the
headless tests passed and the read-only JXA queries returned 74 applications
and Safari. The development suite ran on Node 22.23.4 on Xiaomi GPU.

### GTK3, Node, Bun, WebAssembly and five official extensions on Xiaomi GPU

The native tests used the five original, unmodified installs described
above. Each run used an isolated HOME and an isolated Xvfb display.
Excluding the generated command indexes when copying the installs forced
the new launcher to migrate the old manifests. The tests dispatch NUI
events and drive the same 16 ms handler used by the app. They verify the
positions of multiple form rows and send a multiline value with a tab,
a backslash and a UTF-8 character through both pipes.

```sh
"$HOME/.local/bin/wsl-run" -C "$PWD" "$(cat <<'RUN'
set -e
mkdir -p build
gzip -dc bootstrap/ichor_stage0.linux-x64.gz > build/ichor; chmod +x build/ichor; export ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1
export HOME=$HOME/ichorcast-branch2-e2e; mkdir -p "$HOME"
set -eu
vmstat 1 2 | tail -1
for target in linux-x64 linux-arm64 windows-x64 wasm32; do
  for src in raycast/main tests/raycast_test; do
    file="build/${src##*/}-$target"
    ./build/ichor build --target "$target" "$src.ichor" -o "$file"
    wc -c "$file"
    if [ "$src" = raycast/main ]; then
      case "$target" in
        linux-x64) cap=1110000 ;;
        linux-arm64) cap=1090000 ;;
        windows-x64) cap=1290000 ;;
        wasm32) cap=163000 ;;
      esac
      test "$(wc -c < "$file")" -le "$cap"
    fi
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
for runtime in node bun; do
echo "Testing native bridge with $runtime"
export ICHORCAST_RUNTIME=$runtime
temp=$(mktemp -d)
HOME=$temp ICHORCAST_LOCAL_TEST=1 ICHORCAST_OFFLINE=1 timeout 90 xvfb-run -a stdbuf -oL ./build/ext_test
official=$(mktemp -d)
mkdir -p "$official/.ichorcast"
(cd "$src" && tar --exclude=commands.tsv -cf - raycast-extensions) | (cd "$official/.ichorcast" && tar -xf -)
HOME=$official ICHORCAST_OFFICIAL_TEST=1 timeout 90 xvfb-run -a stdbuf -oL ./build/ext_test
done
if ps -eo pid,ppid,stat,comm,args | grep -E "(node|bun) .*(worker[.]mjs|commands[.]jsx)" | grep -v grep; then exit 1; fi
echo "PASS no worker processes left"
export HOME=/home/yeton
node -e 'const fs=require("fs"); WebAssembly.instantiate(fs.readFileSync("build/raycast_test-wasm32")).then(({instance})=>{const rc=instance.exports.main();console.log("Wasm test return",rc);if(Number(rc)) process.exitCode=1;});'
node -e 'const fs=require("fs"); (async()=>{const {chromium}=require("playwright");const browser=await chromium.launch({headless:true});try{const p=await browser.newPage();p.setDefaultTimeout(6000);p.on("pageerror",console.error);await p.route("**/*",route=>{const url=route.request().url();if(url.endsWith("raycast.html")||url.endsWith("raycast.wasm")) return route.fulfill({path:"build/"+url.split("/").pop(),contentType:url.endsWith(".wasm")?"application/wasm":"text/html"});return route.abort()});await p.goto("http://localhost/raycast.html");const input=p.locator("input:visible").first();await input.fill("World Clock");await p.getByText("World Clock", {exact:true}).first().waitFor();await input.press("Enter");await p.getByText("Tokyo",{exact:true}).first().waitFor();console.log("PASS Chromium packaged wasm search World Clock -> Tokyo");}finally{await browser.close()}})()'
./build/ichor build --target wasm32 tests/nui_test.ichor -o build/nui_test-wasm32
node -e 'const fs=require("fs"); WebAssembly.instantiate(fs.readFileSync("build/nui_test-wasm32")).then(({instance})=>{const rc=instance.exports.main();console.log("Wasm NUI test return",rc);if(Number(rc)) process.exitCode=1;});'
RUN
)"
```

Selected output from the successful run follows.

```text
1040800 build/main-linux-x64
970336 build/raycast_test-linux-x64
987528 build/main-linux-arm64
986696 build/raycast_test-linux-arm64
1191424 build/main-windows-x64
1133568 build/raycast_test-windows-x64
162535 build/main-wasm32
167856 build/raycast_test-wasm32
packed pure-Ichor NUI Web app: build/raycast.wasm + build/raycast.html
validated build/raycast.wasm
validated build/raycast_test-wasm32
NUI-PASS
Raycast-PASS
# tests 18
# pass 18
# fail 0
# skipped 0
# duration_ms 3725.751563
Testing native bridge with node
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
	\🚀
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
PASS asynchronous command index migration
checklist/show-checklists
checklist/show-checklists
PASS List → Form → ESC → Form → add task → submit → List → restart: IchorCast QA, 1 task
html-colors/html-color
156
Color copied to clipboard · #006400
PASS search darkgreen → Show Details → metadata → Copy HEX #006400
random-color/select-color
random
#f99bf3
random-color/select-color
PASS Grid, 3 dropdown options, storeValue after restart, selection, clipboard
uuid-generator/generate
a1cc2030-bee3-4aea-85aa-64cc0e72a853
uuid-generator/viewHistory
PASS arguments → no-view → clipboard → LocalStorage history
advice-slip/get-advice
# Why wait until valentines day for a romantic gesture?
PASS @raycast/utils useFetch → live Advice Slip Detail
PASS official extensions, all child processes reaped
Testing native bridge with bun
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
Installed Bridge Probe
bridge-probe/probe
blue+red / 2026-02-01 / /tmp/a,b / Hello bridge
	\🚀
bridge-probe/status
PASS Store → local import → preferences → submenu → shortcut → menu-bar
PASS nonblocking duplex IPC, partial lines, large UTF-8 frame, cleanup
PASS concurrent workers, CRLF after exit, waitpid
PASS asynchronous command index migration
checklist/show-checklists
checklist/show-checklists
PASS List → Form → ESC → Form → add task → submit → List → restart: IchorCast QA, 1 task
html-colors/html-color
156
Color copied to clipboard · #006400
PASS search darkgreen → Show Details → metadata → Copy HEX #006400
random-color/select-color
random
#a6e0a4
random-color/select-color
PASS Grid, 3 dropdown options, storeValue after restart, selection, clipboard
uuid-generator/generate
65a8221c-87e8-46d9-b993-223b478b846c
uuid-generator/viewHistory
PASS arguments → no-view → clipboard → LocalStorage history
advice-slip/get-advice
# Some of life's best lessons are learnt at the worst times.
PASS @raycast/utils useFetch → live Advice Slip Detail
PASS official extensions, all child processes reaped
PASS no worker processes left
Wasm test return 0n
PASS Chromium packaged wasm search World Clock -> Tokyo
Wasm NUI test return 0n
```

The process search found no remaining workers. The tests also assert that
each PID is no longer waitable after shutdown. WSL logged a display escape
warning. Runtime warnings concerned experimental SQLite, punycode and
url.parse. Random Color describes its random option as coming soon, so the
test checks the stored selection and clipboard value without assuming a
palette change.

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
