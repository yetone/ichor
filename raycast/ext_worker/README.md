# IchorCast Raycast extensions

On macOS and Linux, IchorCast reads a small `commands.tsv` index next to
each installed manifest. Older installs get an automatic background index
rebuild at first launch. Indexed installs need no JavaScript at startup.
Launching a command starts a separate Node or Bun process. Existing Script
Commands and built-in Ichor extensions work independently of this directory.

The desktop launcher passes `--native`. The worker traverses React commits,
filters items, resolves actions and formats form values. Each frame is one
line of tab-separated fields, with tabs, line breaks and backslashes escaped.
The launcher applies a frame in a single NUI update. Unchanged list rows
stay in place. Search, selection and action events travel back over stdin.
The host polls the nonblocking pipes every 16 ms while a session is active.
Without `--native`, the standalone worker still uses NDJSON JSON-RPC.

## Install and run

Use Node 22 with npm, or Bun. The worker must be in a writable directory for
first-use setup. From a checkout, running `build/ichorcast` locates
`raycast/ext_worker` automatically. For a standalone binary, copy this
directory including `package-lock.json` to `~/.ichorcast/ext_worker` or set
`ICHORCAST_WORKER_DIR` to its absolute path. Omit `node_modules` when copying
between platforms. The worker installs its runtime dependencies on demand.
When both runtimes are available, the desktop launcher chooses Node by
default. Set `ICHORCAST_RUNTIME=bun` to use Bun.

Search for **Raycast Store** in the launcher. Choose an extension by name or
enter a local extension directory containing `package.json`. The CLI also
works directly from the repository root. Replace `node` with `bun` as needed.

```sh
node raycast/ext_worker/installer.mjs search "random color"
node raycast/ext_worker/installer.mjs install random-color
node raycast/ext_worker/installer.mjs install "$HOME/path/to/my-extension"
node raycast/ext_worker/installer.mjs install "$HOME/.config/raycast/extensions/<id>"
```

Launch the app after CLI installation so it reads the new indexes. If you
edit manifests manually, run `node raycast/ext_worker/installer.mjs index`.
Select a command in root search and press Return to launch it, or Command
and Return to edit its preferences. In a command, use ⌘K to browse actions
and Escape to leave a submenu or pop the current React screen. Returning to
root ends the session, including any active menu-bar command.

The Store queries the [official extensions repository](https://github.com/raycast/extensions/tree/main/extensions)
using GitHub's tree API. The directory index is cached for one hour. Set
`ICHORCAST_OFFLINE=1` for a cache-only search, with a small built-in directory
if the cache is empty. Installing by name still needs access to GitHub.
Downloads use a single upstream commit per extension. Local imports accept
source trees and already compiled JavaScript commands.

The installer builds the commands with esbuild in a temporary directory.
It includes npm dependencies such as `@raycast/utils` in the bundles and
leaves `@raycast/api` and React for the worker to resolve at runtime. Extensions
requesting React 18 use the older reconciler. Others use React 19. Reinstalling
the same name replaces the bundles after all commands have compiled.

| Location under `~/.ichorcast` | Contents |
| --- | --- |
| `raycast-store.json` | Catalog index and cached metadata |
| `raycast-extensions/<name>/` | Manifest, command index, assets, command bundles |
| `ext_data/<name>/` | LocalStorage, preferences, cache and extension support files |

Local images can come from the extension's assets directory, absolute paths or
inline PNG, JPEG and WebP data. For remote icons set `ICHORCAST_IMAGE_HOSTS`
to a comma-separated list of trusted HTTPS hostnames before launching the app.
The worker skips remote image downloads by default. It disallows redirects,
limits each file to 256 KiB, loads up to four images concurrently and processes
up to 64 distinct sources per command. These limits apply to the renderer.
An extension can make its own network requests.

## Scope and trust

**Run only extensions you trust.** Their code runs with the current user's
file, process and network permissions. The installer disables npm lifecycle
scripts. Packages requiring postinstall steps, native rebuilds or dynamic
imports that esbuild cannot resolve may need additional work. System actions
can require OS permissions. OAuth providers must accept an HTTP loopback
redirect on a dynamically assigned port. Proprietary Raycast AI and browser
services are unavailable. Windows and WebAssembly retain the native launcher
and built-in extensions without starting external workers.

The OAuth client accepts loopback callbacks on `127.0.0.1`, validates state
and encrypts saved tokens with AES-256-GCM. It keeps the key in the user's
Keychain on macOS. Linux uses a separate owner-only key file under
`~/.ichorcast/private/`. Protect that directory together with extension data.
Ordinary preferences and LocalStorage are JSON files readable by the user.

The system clipboard bridge currently transfers text. The worker uses
`osascript -l JavaScript` and AppKit for macOS system queries, confirmations,
calendar and file panels. Finder and text selection may require Automation
or Accessibility permission. On Linux, system integration uses XDG/GIO,
Zenity for dialogs, and wl-paste or xclip for selection. Dates and file paths
can also be entered directly. Separate tags with
commas and file paths with a vertical bar when editing them manually.
Markdown styling, the status menu and arbitrary shortcut registration use
AppKit. The GTK backend shows the Markdown source and menu items in the
launcher. It supports the launcher's existing keyboard events.

## Tests

From this directory run `npm ci --ignore-scripts` followed by `npm test`.
Use both Node 22.22.2 or later and Bun for the test harness. Development
dependencies include the upstream API typings and two versions of the real
utils library.

For an offline native check after installing the worker dependencies, run
the following commands at the repository root. On Linux use an isolated
display such as Xvfb.

```sh
./build/ichor build tests/raycast_ext_runtime_test.ichor -o build/raycast_ext_runtime_test
HOME="$(mktemp -d)" ICHORCAST_DB=:memory: ICHOR_NUI_HEADLESS=1 \
  ICHORCAST_LOCAL_TEST=1 ICHORCAST_OFFLINE=1 ./build/raycast_ext_runtime_test
```

For native integration, start at the repository root with `build/ichor`
available. Use a fresh test home for each run. The network cases download
official extensions, install dependencies and call the Advice Slip service.
Use a disposable desktop session for this run as it writes to the system
clipboard and only restores the original plain text.

```sh
set -e
export HOME="$(mktemp -d)"
export ICHORCAST_OFFICIAL_TEST=1 ICHOR_NUI_HEADLESS=1 ICHORCAST_DB=:memory:
for extension in checklist html-colors random-color uuid-generator advice-slip
do
  node raycast/ext_worker/installer.mjs install "$extension"
done
./build/ichor build tests/raycast_ext_runtime_test.ichor -o build/raycast_ext_runtime_test
./build/raycast_ext_runtime_test
```

See [validation results](VALIDATION.md) for the hosts, tested upstream revision
and observed outputs.
