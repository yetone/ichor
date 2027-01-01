# IchorCast — 100% Pure-Ichor Production Floating HUD Launcher & Extension Platform

**A production cross-platform floating HUD launcher, productivity suite, and 3-tier extension runtime written 100% in pure `.ichor` on top of [`std.nui`](NUI.md) — compiling unchanged with zero Electron, zero Chromium, zero Node.js, zero LLVM, zero Clang, and zero MSVC to native macOS AppKit, Linux GTK3, Windows 11 Win32, AND WebAssembly (Native Browser DOM).**

Live WebAssembly app: **[ichorlang.org/ichorcast.html](https://ichorlang.org/ichorcast.html)**

---

## Studio Design, Iconography & Capabilities (`v0.31.0`)

| Layer | Files | Production Capabilities |
|---|---|---|
| **750 × 475 macOS Tahoe Smoked Glass & Alabaster HUD (1:1 Raycast `v2.18.0.0`)** | [`ui/backend_macos.ichor`](../ui/backend_macos.ichor), [`ui/backend_linux.ichor`](../ui/backend_linux.ichor), [`ui/backend_windows.ichor`](../ui/backend_windows.ichor), [`ui/web_pack.ichor`](../ui/web_pack.ichor) | Precision 3-zone Navigation Stack (`56px` borderless search header with `@search` ↔ `@back` squircle pill morph + Root **`Quick AI [⇥]`** trigger + loading shimmer → dynamic `38px`-row borderless-pill List / `38:62` hairline-split Detail / transparent-tile 8-Column Grid / Form body → `44px` smoked-glass footer with Iris-Indigo `@brand` 3D prism emblem, circular Toast HUD, and floating `30px` bottom-right action capsule **`[ Open Command [↵]   Actions [⌘][K] ]`**). Continuous Apple squircle corners (`kCACornerCurveContinuous`, `20pt` window / `13pt` popover), warm neutral smoked charcoal (`#242527`) & alabaster (`#F6F6F7`) glass, opaque shadowed `⌘K` Action Panel Popover with dynamic context header & individual `20×20` shortcut keycap pills, and **42-ribbon CoreAnimation `CALayer` Confetti** on macOS; Windows 11 DWM Rounded Corners + Acrylic on Win32; undecorated keep-above HUD on GTK3; `backdrop-filter: blur(36px)` + live desktop workspace window tiling + `<canvas>` confetti on Web Wasm32. |
| **Native `CAGradientLayer` Satin Squircles, Apple SF Symbols & Pure-DOM SVGs** | [`ui/backend_macos.ichor`](../ui/backend_macos.ichor), [`ui/web_pack.ichor`](../ui/web_pack.ichor) | **Zero emojis in UI chrome** (emojis appear solely inside the 8-Column Emoji & Symbols Picker grid). **50+ bold filled Retina Apple SF Symbols** (`NSImage imageWithSystemSymbolName:accessibilityDescription:`) on macOS AppKit and **50+ precision filled/stroke pure-DOM vector SVGs** (`createElementNS`, zero `innerHTML`) on Web Wasm32 rendered in crisp `#FFFFFF` inside luminous **`22×22` vertical satin gradient squircles** across a cohesive 6-tone Apple × Linear palette, plus clean **monochrome symbols with zero boxes** in the `308×282` `⌘K` Action Panel Popover. |
| **Global Hotkey, Alias Chips, `⌘1..9` & Tray** | [`std/nui.ichor`](../std/nui.ichor), [`std/nui.wasm32.ichor`](../std/nui.wasm32.ichor) | Global `⌥Space` / `Alt+Space` toggle via macOS Carbon `RegisterEventHotKey` (no Accessibility required), Win32 `RegisterHotKey`, and browser global listener; **`⌘1..9` Quick-Select**; monospace **Command Alias chips** (`cb`, `em`, `wm`, `ai`, `cal`, `fx`, `fs`, `st`, `sn`, `ql`, `nt`, `sc`, `dv`, `fc`); `Tab` → Quick AI; macOS `NSStatusBar` menu bar item with live Pomodoro countdown; Hide-on-Blur; compact (`390px`) vs standard (`475px`) height. |
| **Real Persistence (SQLite WAL / File KV / `localStorage`)** | [`raycast/store.ichor`](../raycast/store.ichor), [`std/nui.ichor`](../std/nui.ichor), [`std/nui.wasm32.ichor`](../std/nui.wasm32.ichor) | Atomic SQLite3 WAL persistence (`~/.ichorcast/ichorcast.db`, override via `ICHORCAST_DB`) on macOS & Linux, persistent UTF-8 KV file (`%USERPROFILE%\.ichorcast\kv.dat`) on Windows, and bidirectional `window.localStorage` (`ichorcast:*`) on Web Wasm32 — persisting Live FX rates & timestamps (`fx:rates`, `fx:fetched_at`, `fx:provider_at`, `fx:source`, `pref:fx_base`), Clipboard History, Snippets, Quicklinks, Multi-Note Floating Notes, Calculator History, My Schedule, AI Chat history & endpoint config, Aliases, Frecency counts, Preferences, Installed Extensions, and per-extension `LocalStorage`. |
| **Apps, Window Management, File Search, Schedule & Quick AI** | [`raycast/app.ichor`](../raycast/app.ichor), [`std/nui.ichor`](../std/nui.ichor) | Up to 512 real OS apps with **real `.app` icons** via `NSWorkspace iconForFile:` on macOS, `.desktop` on Linux, Start Menu `.lnk`/`.exe` on Windows; **16 Window Management layouts** (`AXUIElement` / `SetWindowPos` / EWMH / Web live workspace window); **Quick AI Chat (`Tab`)** wired to real local Ollama or OpenAI-compatible HTTP endpoints (honest setup state when offline); **My Schedule** calendar with 1-click Join Meeting & Create Event form; Spotlight `mdfind`/FS **File Search**; **System Commands** & live **Kill Process**. |
| **Smart Calculator, Real-Time FX, World Clock, Date Math & Converters** | [`raycast/calc.ichor`](../raycast/calc.ichor), [`raycast/app.ichor`](../raycast/app.ichor) | Inline `94px` 2-column Hero Calculator Card with `1px` center hairline, circular arrow pill (`→`), live FX timestamp pill (`FX · MM-DD HH:MM UTC` vs `FX · Offline Ref`), and centered live color swatch circle: math (`+ - * / % ^`, trig/log/exp/sqrt), natural percentages (`20% of 450`, `150 + 15%`), **real-time 26-fiat + crypto currency converter** (`open.er-api.com`, 60m TTL timestamped persistent cache, natural Chinese & symbol queries like `$100`, `100美元`, `美元`, `100美元换人民币`, `¥100`, `100人民币`, `5000日元`), dedicated **`Exchange Rates`** split view (`fx` alias) with live rate table, exact `Cached` / `Provider` UTC timestamps & `Refresh Live` / `Base: CNY` controls, World Clock (`time in tokyo`), **Natural Date Math** (`days until 2027-01-01`, `7 days from now`, `3 hours ago`, `tomorrow`, `yesterday`), Unit Converter, Base Converter, Hex Color Inspector (`#ff5c5c`), Unix ↔ ISO-8601 Timestamps, and persisted Calculator History. |
| **Pro Clipboard History, Snippets, 8-Col Emoji Grid, Quicklinks, Dev Tools, Notes & Focus** | [`raycast/clipboard.ichor`](../raycast/clipboard.ichor), [`raycast/emoji.ichor`](../raycast/emoji.ichor), [`raycast/tools.ichor`](../raycast/tools.ichor), [`raycast/app.ichor`](../raycast/app.ichor) | `38:62` Split **Pro Clipboard History** (1,000-entry SQLite / coalescing-KV persistence, O(1) `NSPasteboard.changeCount` tracking, **PNG/TIFF image capture & `WK_IMAGE` native/Web preview + restore + orphan cleanup**, **single/multi-file URL capture + Finder/Open/Copy actions**, **source app tracking**, **concealed/transient & 1Password/Bitwarden/Keychain excluded-app privacy filter**, pin-protected eviction, 7-way type filter `All/Text/Images/Files/Links/Colors/Pinned` & full-text search); **Snippets** with `{date}/{time}/{datetime}/{unix}/{uuid}/{clipboard}/{platform}` + Create Snippet Form; **108-item 8-Column Emoji & Symbols Grid** with category filter & Unicode codepoints; **Quicklinks** + Create Form; **11 Developer Tools** (UUID v4, CSPRNG Password, JSON Pretty/Minify/Validate, Base64, URL Codec, NIST-verified SHA-256 / CRC-32 / FNV-1a, 6-format Case Converter, **JWT Decoder**); auto-saved multi-note **Floating Notes**; **Focus Pomodoro** synced to menu bar. |
| **4-Tier Plugin System: Script Commands + Embedded JS/JSX VM + On-Demand `@raycast/api` React 18/19 Runtime & Official Store** | [`raycast/ext_bridge.ichor`](../raycast/ext_bridge.ichor), [`raycast/ext_worker/`](../raycast/ext_worker/README.md), [`raycast/plugins.ichor`](../raycast/plugins.ichor) | **Tier 1**: Official `@raycast.schemaVersion 1` Script Commands (`~/.ichorcast/scripts/`). **Tier 2**: Built-in zero-dependency pure-Ichor JS/JSX VM (works identically in WebAssembly with 10 built-in extensions). **Tier 3**: **On-demand Node/Bun `@raycast/api` + `@raycast/utils` Custom React 18/19 Reconciler Worker** communicating via non-blocking POSIX pipes & flat wire protocol — supports `List`/`Grid`/`Detail`/`Form`/`ActionPanel`+`Submenu`/`MenuBarExtra`/`useNavigation`/`LocalStorage`/`Cache`/`Preferences`/`OAuth.PKCEClient`/`view`+`no-view`+`menu-bar` modes and one-click install/bundle from **`github.com/raycast/extensions`** (`4,012`-extension index, verified E2E with unmodified `checklist`, `html-colors`, `random-color`, `uuid-generator`, `advice-slip`) with **zero Electron/Chromium/Node bundled into the ~1.07 MiB native core**. |

---

## Build & Run Everywhere (Single Unchanged Pure-`.ichor` Source)

```sh
# 1. Native desktop binary on macOS (AppKit) or Linux (GTK3) with zero external tools:
PATH=/nonexistent ./build/ichor build raycast/main.ichor -o build/ichorcast
./build/ichorcast

# 2. Cross-compile all 4 desktop binaries from any host (zero LLVM/Clang/MSVC):
PATH=/nonexistent ./build/ichor build --target darwin-arm64 raycast/main.ichor -o build/ichorcast-darwin-arm64
PATH=/nonexistent ./build/ichor build --target linux-x64    raycast/main.ichor -o build/ichorcast-linux-x64
PATH=/nonexistent ./build/ichor build --target linux-arm64  raycast/main.ichor -o build/ichorcast-linux-arm64
PATH=/nonexistent ./build/ichor build --target windows-x64  raycast/main.ichor -o build/ichorcast-windows-x64.exe

# 3. Package exact same source to WebAssembly (Native Browser DOM + localStorage + zero JS frameworks):
PATH=/nonexistent ./build/ichor build ui/web_pack.ichor -o build/nui_pack
./build/nui_pack raycast/main.ichor build/ichorcast.wasm build/ichorcast.html "IchorCast — 100% Pure Ichor Native Launcher"

# 4. Run full cross-platform E2E test suite (Native + WebAssembly):
./build/ichor build tests/raycast_test.ichor -o build/raycast_test && ./build/raycast_test
./build/ichor build --target wasm32 tests/raycast_test.ichor -o build/test_raycast.wasm
```

---

## Measured Cross-Platform Footprint & Verification (`v0.31.0`)

| Platform | Binary Size | Verification |
|---|---:|---|
| **macOS ARM64 (AppKit)** | **1,097 KiB** (`1,123,671 B`, ad-hoc signed Mach-O + `.dmg` with `Contents/Resources/ext_worker/`) | **PASS** (`mica` real AppKit: `nui_test`, `raycast_test`, `clipboard_pro_test` with real `NSPasteboard` PNG/TIFF/FileURL + concealed/1Password skip + `poll_live_delta=0` + `owned_delta=0`, `raycast_ext_runtime_test`, `codesign --verify --strict`) |
| **Linux x86-64 (GTK3)** | **1,085 KiB** (`1,110,624 B`, ELF64) | **PASS** (Xiaomi GPU WSL2 GTK3 under Xvfb: `nui_test`, `raycast_test`, `clipboard_pro_test`, `raycast_ext_runtime_test`, `18/18` Node & Bun Worker tests + 5 unmodified `raycast/extensions@b3aa1be` E2E) |
| **Linux ARM64 (GTK3)** | **1,029 KiB** (`1,053,256 B`, ELF64) | **PASS** (deterministic `PATH=/nonexistent` ELF64 cross-compile + GitHub Actions CI real GTK3 under Xvfb) |
| **Windows 11 x86-64 (Win32)** | **1,259 KiB** (`1,289,728 B`, PE32+ `.exe`) | **PASS** (deterministic `PATH=/nonexistent` PE32+ cross-compile + GitHub Actions CI Win32) |
| **Web Wasm32 (Chromium Native DOM)** | **178 KiB** (`182,475 B`, `.wasm`) | **PASS** (Node WebAssembly `nui_test`, `raycast_test`, `clipboard_pro_test` all exit `0n` + Chromium Playwright combined E2E: `World Clock → Tokyo` + 1,000-entry Clipboard Image preview, `0` page errors) |

## Honest Scope Notes

- **On-Demand Raycast Extensions Worker**: Official `raycast/extensions` run via the external Node/Bun worker in `raycast/ext_worker/` (bundled under `IchorCast.app/Contents/Resources/ext_worker/` in the macOS DMG); requires `node` or `bun` on `PATH` when installing/running third-party React extensions, while built-in IchorCast features and Script Commands run with zero JS runtime. Commercial Raycast Cloud Sync, Raycast Pro AI servers, and closed-source native macOS private-API extensions remain out of scope (`AI` / `BrowserExtension` expose graceful fallback bridges). Windows and Wasm32 disable external workers.
- **macOS Window Management permission**: Moving other applications' windows via `AXUIElement` requires granting Accessibility permission in *System Settings → Privacy & Security → Accessibility* (the app detects missing permission and reports an actionable toast). Global `⌥Space` hotkey uses Carbon `RegisterEventHotKey` and works without Accessibility.
- **Web sandbox**: In `--target wasm32`, Window Management tiles an interactive workspace window behind the translucent HUD, persistence uses `window.localStorage` with coalescing free-list reclamation for 1,000-entry clipboard history, and app/URL actions open via `window.open`.
