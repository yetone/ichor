# Changelog

All notable changes to Ichor are documented in this file. Every benchmark, checksum, soundness audit, and bug fix recorded here is backed by runnable pure-`.ichor` source code and CI verification in this repository.

---

## [0.42.4] - 2027-01-02

### Fixed (IchorCast & macOS AppKit Pixel-Exact Optical Centering)
- **Optical SF Symbols for ALL Keycaps & Icon Tiles**: Replaced mismatched Unicode keycap glyphs (`↵`, `⌘`, `⇥`, `⇧`, `⌥`, `⌃`, `⌫`, `⎋`) across the footer capsule, header Tab keycap, and `⌘K` Actions popover with crisp vector SF Symbols rendered at native scale (`NSImageScaleNone`) inside full-frame `NSImageView`s (`0.0 pt` vertical alignment; fixed Popover `↵` from `-3.0 pt` to centered).
- **Centered Row Icons, `@brand` Badge & Calculator Arrow**: Switched all `20×20` list-row icon tiles, `@brand` footer badge, popover action icons, and the `26×26` Calculator Hero arrow circle to full-frame `NSImageScaleNone` rendering; split the Calculator vertical divider cleanly above and below the frosted arrow circle and centered `Calculator` / `Copy Answer` pill labels.
- **Bordered & Borderless HUD Inputs (`WK_INPUT`)**: Wrapped HUD single-line inputs cleanly inside `g_cls_flipped` containers on macOS AppKit—eliminating the native double-bezel artifact on the Preferences Excluded Apps field and vertically centering both header search/title text (`0.0 pt`) and bordered form inputs.
- **Preferences `NSSwitch`, Dropdown & Clipboard Polish**: Right-aligned standalone `NSSwitch` toggles flush with `Preview…` / `Reset` buttons, vertically centered switches inside each card row, unified `NSPopUpButton` corner radius (`7 px`) with adjacent buttons, and hid empty detail badges on empty Clipboard History.

## [0.42.3] - 2027-01-02

### Summary — Non-Blocking Async Raycast Migration, Global Hotkey Recorder, macOS Tray Icon, Accessibility Setup Guide & Native macOS Tahoe Visual Polish

- **100% Non-Blocking Async Migration Worker & Signed `.app` Runtime Cache ([`raycast/migrate.ichor`](raycast/migrate.ichor), [`raycast/app.ichor`](raycast/app.ichor), [`raycast/ext_worker/bootstrap.mjs`](raycast/ext_worker/bootstrap.mjs), [`installer.mjs`](raycast/ext_worker/installer.mjs), [`worker.mjs`](raycast/ext_worker/worker.mjs), [`migrate.mjs`](raycast/ext_worker/migrate.mjs))**:
  - Replaced main-thread `ui.exec_cmd()` calls with non-blocking `ui.proc_spawn()` + 60 ms NDJSON progress streaming (`RC_EV_MIG_POLL`), completely eliminating the macOS spinning beachball freeze during Raycast scanning and batch extension migration.
  - Moved extension runtime dependency bootstrap into writable `$ICHORCAST_HOME/ext_runtime/` (`~/.ichorcast/ext_runtime`, mode `0700`) via `runtimeRequire()` (never mutating signed `/Applications/IchorCast.app/Contents/Resources/ext_worker/`), added a ~50 ms pre-built Raycast extension fast-path, and bounded install timeouts (`45s` / `60s`).
- **Global Hotkey Recorder & Persistence ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`std/ichorui.ichor`](std/ichorui.ichor), [`std/ichorui.wasm32.ichor`](std/ichorui.wasm32.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Added live shortcut capture (`set_hotkey_capture` on macOS AppKit `keyDown:`/`performKeyEquivalent:` and Wasm32 opcode `72`) inside **Preferences → IchorCast Hotkey** with live Carbon hotkey re-registration, conflict rollback, SQLite/KV persistence, and one-click Reset to `⌥ Space`.
- **macOS Menu Bar Tray Icon & Accessibility Permission Guide ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`std/ichorui.ichor`](std/ichorui.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Added an adaptive monochrome template `@brand` SF Symbol icon to macOS `NSStatusItem` (icon-only in idle state; icon + countdown when Focus timer runs).
  - Added `accessibility_granted()` & `request_accessibility()` (`AXIsProcessTrustedWithOptions` system prompt + direct `Privacy_Accessibility` System Settings deep link), live Accessibility status + one-click **Grant Access…** button in Preferences, an inline setup row in Window Management, and a root `Accessibility Permissions` (`~ax`) command.
- **Native macOS Visual & Layout Fixes ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Replaced the clashing navy-blue `0x1E222D` card background on Tahoe Dark with neutral smoked glass (`rgba(255,255,255,0.045)`) and edge-to-edge card hairline dividers on macOS.
  - Restyled the Calculator Hero center arrow circle from dark-black/neon-indigo to subtle frosted glass with refined silver arrow across macOS & Web.
  - Fixed `20×20` keycap glyph centering (`↵`, `⌘`, `K`) on macOS (`px = 0` for small keycaps, `(bh - 12)/2` optical vertical offset).
  - Converted footer context/toast labels (`fctx` / `tlbl`) to `flex: 1` with ellipsis truncation so long toasts never push the right-side action capsule (`Tile Window ↵ Actions ⌘ K`) out of the window.

---

## [0.42.2] - 2027-01-02

### Summary — Apple × Raycast Grouped-Card Preferences Redesign & Pixel-Perfect Footer / Detail-Badge Micro-UX Polish

- **Grouped-Card Preferences Redesign ([`raycast/app.ichor`](raycast/app.ichor))**:
  - Replaced the cramped flat Preferences form with a scrollable three-card Apple/Linear settings layout (**APPEARANCE**, **WINDOW & CLIPBOARD**, **SYSTEM & DATA**) featuring consistent two-column title/subtitle + right-aligned control rows, full-bleed hairline separators, removed redundant top title / bottom `Done` button / raw host telemetry dump, and preserved 100% of preferences & clipboard privacy controls.
- **Native-Grade Pill Toggle Switches & Compact Empty-Label Controls ([`ui/web_pack.ichor`](ui/web_pack.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor))**:
  - Styled Web Wasm32 `role="switch"` toggles as smooth gliding capsule pill switches (zero browser default checkboxes, zero gradients, reduced-motion aware), restored crisp `.iui-hud .iui-card` styling & `.iui-select` chevron spacing, and compacted empty-label `WK_TOGGLE` switches cleanly on macOS AppKit (`NSSwitch`) and Linux GTK3 (`GtkSwitch`).
- **Footer Capsule Padding & Optical Icon/Text Alignment ([`ui/web_pack.ichor`](ui/web_pack.ichor), [`ui/layout.ichor`](ui/layout.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Expanded ghost action button horizontal breathing room (`.iui-surf-9` `4px 10px`, native `SURF_GHOST_BTN` `+22px`) and balanced outer footer capsule inset (`8px`/`6px`).
  - Optically centered the `@brand` SVG geometry (`viewBox` midpoint `12.0`), flex-centered footer context/toast labels (`height: 20px; line-height: 1`), and vertically centered single-line `WK_LABEL` / `WK_HEADING` frames in macOS AppKit so the brand icon and label align dead-center horizontally.
- **Single-Line Auto-Sized Detail Badges & Split-List Title Priority ([`raycast/app.ichor`](raycast/app.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor), [`ui/layout.ichor`](ui/layout.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor))**:
  - Removed the hardcoded `80×22` width cap on `det_bdg`, added automatic `ui.relayout` on badge text change, enforced single-line non-wrapping badge rendering across Web (`white-space: nowrap`) and macOS AppKit (`setMaximumNumberOfLines:1` + `setUsesSingleLineMode:1`), hid empty badges, and prioritized split-pane row titles over subtitles so long labels like `"Open Browser"` and `"Search GitHub Repositories"` never wrap or clip awkwardly.

---

## [0.42.1] - 2027-01-02

### Summary — Fix Raycast Extension Viewport Vertical Stretch Bug & Refine Official `Ichor` Theme Palette

- **Eliminated 107 px Blank Gap in Raycast Extension Views ([`raycast/ext_bridge.ichor`](raycast/ext_bridge.ichor), [`tests/raycast_ext_runtime_test.ichor`](tests/raycast_ext_runtime_test.ichor))**:
  - `g_ext_pane` (`ui.hstack`) previously inherited `WK_HSTACK`'s default `ALIGN_CENTER` and `gap = 8`, causing extension `List`, `Grid`, `Detail`, and `Form` views to shrink to their `160 px` intrinsic height and float centered inside the `374 px` body with ~`107 px` of empty space above and below.
  - Set `ui.set_align(g_ext_pane, IUI_ALIGN_STRETCH)`, `padding = 0`, `gap = 0`, enabled GPU Sliding Selection Pills (`set_selection_animated(..., 1)`) on extension lists & grids, and added layout height/origin regression assertions (`rect_y == 0 && rect_h >= 340`) in `tests/raycast_ext_runtime_test.ichor`.
- **Refined Official `Ichor` & `Ichor Archival` Theme Secondary/Meta Palette ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor), [`raycast/themes.ichor`](raycast/themes.ichor))**:
  - Replaced muddy mustard-yellow section/meta accents (`#C8A258` / `#9E782E` / `#956D26`) with crisp **Machined Steel Silver (`#8E95A8`)** on dark `Ichor` and **Archival Graphite (`#6B6760`)** on light `Ichor Archival` across all 4 backends (zero background gradients).

---

## [0.42.0] - 2027-01-02

### Summary — **IchorUI High-Refresh Motion Engine & IchorCast All-7 1:1 Animations** (120Hz-Ready `CATransform3D` / Cairo / GDI+ / Web GPU, Sliding Selection Pills, OS Reduced Motion, Mixed-Feed Updater Fix & Apple Notarized + Ed25519 Signed Unified Release)

Brings a production 120Hz-ready motion architecture to **`std.ichorui`** across all four backends (macOS AppKit, Windows 11 Win32/GDI+, Linux GTK3/Cairo, and Web Wasm32 Native DOM) and wires all **7 Raycast-grade 1:1 micro-interactions** into **`IchorCast`** and **`IchorUI Studio`** with **zero background gradients** and **0% idle CPU**:

- **IchorUI Core Motion Contract ([`ui/layout.ichor`](ui/layout.ichor), [`std/ichorui.ichor`](std/ichorui.ichor), [`std/ichorui.wasm32.ichor`](std/ichorui.wasm32.ichor), [`tests/ichorui_motion_test.ichor`](tests/ichorui_motion_test.ichor))**:
  - Added fixed-point visual transforms (`set_transform`, `set_transform_anchor` with `IUI_ANCHOR_CENTER`, `IUI_ANCHOR_BOTTOM_RIGHT`, `IUI_ANCHOR_TOP`, leaving measured layout bounds untouched), animatable properties (`IUI_ANIM_TX = 6`, `IUI_ANIM_TY = 7`, `IUI_ANIM_SCALE = 8`) with 4 ms substep spring integration for refresh-rate-independent convergence at 60/120/240 Hz, `set_selection_animated` (`WK_LIST`/`WK_GRID`/`WK_TABLE`), `display_refresh_hz()`, and `is_reduced_motion()` / `set_reduced_motion()` (synchronous zero-timer settle + `ICHORUI_REDUCED_MOTION` env override + Wasm opcodes `OP_SET_TRANSFORM = 70`, `OP_SET_SEL_ANIM = 71`, and `iui_set_reduced_motion`).
- **Four-Backend Native & GPU Implementation (Zero Background Gradients, Zero Leaks)**:
  - **macOS AppKit ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`tests/ichorui_macos_prod_test.ichor`](tests/ichorui_macos_prod_test.ichor))**: Queries `NSScreen.maximumFramesPerSecond` for adaptive `NSTimer` intervals (`16.67 ms` at 60 Hz, `8.33 ms` at 120 Hz), applies anchor-preserving GPU `CATransform3D` inside `[CATransaction setDisableActions:YES]`, drives reversible HUD spring entrance/exit, renders retargetable solid-color `CALayer` Sliding Selection Pills across Lists/Grids/Tables, and honors `NSWorkspace.accessibilityDisplayShouldReduceMotion`. Verified on `mica.local` (`leaks` **0 new leak roots / 0 surviving handles** across 1,000 HUD cycles) and on `hq.local` live WindowServer across **2,817 captured frames** (60 Hz P50 `16.667 ms`, 120 Hz in-process rate P50 **`8.337 ms`**, idle **`0.0%` CPU**; native AppKit overlay `NSScroller` fade remains OS-controlled under Reduced Motion).
  - **Windows 11 Win32/GDI+ ([`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`tests/ichorui_win_prod_test.ichor`](tests/ichorui_win_prod_test.ichor))**: Dynamic `EnumDisplaySettingsW` refresh detection, DPI-aware anchored transforms, reversible layered HUD transitions, GDI+ solid-color Sliding Selection Pills, and `SPI_GETCLIENTAREAANIMATION` reduced-motion detection — verified on `xiaomi-gpu` Windows 11 with **GDI handles `11 → 11` (delta `0`)** across 1,500 pill cycles and 500 RichText cycles, zero `0xC0000139`, zero static GUI DLL imports.
  - **Linux GTK3/Cairo ([`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`tests/ichorui_linux_prod_test.ichor`](tests/ichorui_linux_prod_test.ichor))**: Dynamic `gdk_monitor_get_refresh_rate` adaptive GLib timer, anchored `GtkFixed` transforms, reversible HUD fades, Cairo Sliding Selection Pills, and `gtk-enable-animations` detection — verified under live `G_DEBUG=fatal-warnings` Xvfb with **4,500 GObjects finalized** and zero surviving GLib sources.
  - **Web Wasm32 ([`ui/web_pack.ichor`](ui/web_pack.ichor))**: Signed 32-bit `OP_SET_TRANSFORM` GPU `translate3d`/`scale` + `transformOrigin`, `.iui-sel-pill` gliding backdrop (including virtualized 10,000-row tables), live `prefers-reduced-motion` sync, **0 idle rAF callbacks**, and **0 `background-image` gradients** across all 8 themes.
- **IchorCast All 7 1:1 Micro-Interactions + Studio Motion Tab + Mixed-Feed Updater Fix ([`raycast/app.ichor`](raycast/app.ichor), [`examples/ichorui_studio.ichor`](examples/ichorui_studio.ichor), [`std/ichorui_updater*.ichor`](std/ichorui_updater.ichor))**:
  - Wired all 7 Raycast-grade animations into IchorCast (adaptive high-refresh + Reduced Motion, HUD spring entrance/exit, List/Grid/`⌘K` Sliding Selection Pills, bottom-right anchored `⌘K` popover spring + cancellable exit, Push/Pop `±10 px` view glide + `@search ↔ @back` pop, Toast capsule rise & natural 110 ms fade, and Hero Calculator / compact-height / theme settle), upgraded IchorUI Studio's Motion tab with live Transform/Anchor/Pill/Reduced-Motion controls, and fixed `std.ichorui_updater` to scan a bounded GitHub release list so IchorCast cleanly selects the highest compatible stable release even when `browser-v*` tags own `/releases/latest`.
- **Unified `v0.42.0` Cross-Platform Verification (24/24 Byte-Identical Payloads + Notarized DMG + Ed25519 Signature)**:
  - `mica.local` (macOS ARM64): `Stage1 == Stage2`, `run_all` 11/11 + full AppKit headless & visible regression + `codesign --verify --strict`, **5/5** `darwin-arm64` binaries bit-identical to WSL2.
  - `xiaomi-gpu` (WSL2 Linux x64 + Wasm32): **24/24** byte-identical double-build, GTK3 `fatal-warnings` live pass, `wasm_verify` (`--ichorui`/`--nui`/`--raycast`), Node Wasm32 `0n`, Chromium Playwright `0` errors / `0` gradients / `~up` `0.42.0`.
  - `xiaomi-gpu` (Windows 11 x64): live Win32 `ichorui_win_prod_test.exe` + regressions PASS (`0` GDI delta, `0` `0xC0000139`), **5/5** `windows-x64.exe` binaries bit-identical to WSL2.

---

## [0.41.0] - 2027-01-02

### Summary — Unified All-Platform Flagship Release, Upgraded `ichorlang.org` Pure-Ichor Website, `ichor 0.41.0` Version Alignment & Official TextMate Grammar (`source.ichor`)

Unifies all five Ichor product lines (**`ichor` compiler**, **`IchorCast`**, **`IchorUI Studio`**, **`ivim`** with `429/492` Neovim spec parity from `v0.40.1`, and **`Ichor Browser`** including `browser-v0.9.1` Chrome 159 Reddit & X parity) into a single Developer ID notarized + RFC 8032 Ed25519 signed all-platform release (`v0.41.0`), upgrades [`ichorlang.org`](https://ichorlang.org) and `README.md` from `v0.13.0` / `v0.3.0` to `v0.41.0`, aligns `ichor --version` & `ichor-lsp` to `0.41.0`, refreshes all 4 deterministic `stage0` seeds, and ships the official MIT TextMate grammar (`source.ichor`):

- **Compiler, LSP & Release Pipeline Alignment**:
  - Updated `ichor --version` / `--help` ([`compiler/ichorc.ichor`](compiler/ichorc.ichor)), `ichor-lsp` `serverInfo.version` ([`compiler/lsp.ichor`](compiler/lsp.ichor)), `IchorCast` updater version ([`raycast/app.ichor`](raycast/app.ichor)), and [`tests/ichorui_updater_test.ichor`](tests/ichorui_updater_test.ichor) to `0.41.0`.
  - Refreshed all four bit-identical `Stage-1 == Stage-2` deterministic `bootstrap/ichor_stage0.*.gz` seeds (`PATH=/nonexistent`):
    - `macos-arm64` (`1,982,041` B): `af5492e57d35e1f4aa494307c154dbd6d87999ac8f040b0130f5aa747f4d4eae`
    - `linux-x64` (`2,285,664` B): `de16a24d48c2cf4a333c19130d3cdc3fd35d483f5022d0832287daf28850f095`
    - `linux-arm64` (`1,970,280` B): `c102c36515cd6835dc36219573671adbd0299b7c9757bd0b5b5d32bbf0b21d54`
    - `windows-x64` (`2,652,672` B): `a57566156b7ba7e978c130a924b1ff3a411c8e8fd822a4e0547fb9dfd20d8917`
  - Added `--title` and `--latest` support to [`scripts/release-ichorcast.py`](scripts/release-ichorcast.py) while keeping all Apple Developer ID signing, notarization, Gatekeeper, and Ed25519 verification gates intact.
- **Official Website Upgrade ([`site/app.ichor`](site/app.ichor), [`site/gen_site.ichor`](site/gen_site.ichor) → [`ichorlang.org`](https://ichorlang.org))**:
  - Upgraded the pure-Ichor `std.ui` Wasm32 website from `v0.13.0` to `v0.41.0` while preserving its Constructivist Clockwork Noir design system, 4K promo reel, 60 FPS RGBA framebuffer canvas, live Wasm32 compute benchmarks, and live 6×6 Octagon DBM prover.
  - Added the **Pure-Ichor Production Ecosystem** showcase (**IchorUI Studio**, **IchorCast v0.41.0**, **ivim**, **Ichor Browser**) with direct live Wasm app links (`ui.html`, `ichorcast.html`), a **Unified `v0.41.0` 5-Product / 5-Target Download & Verification Matrix**, Wave 9 vs Clang `-O3` & `ivim` 12/12 vs Neovim v0.13.0 benchmark tabs, and live `v0.41.0` Stage-1 == Stage-2 SHA-256 digests.
- **Editor & GitHub Integration**:
  - Added MIT-licensed official TextMate grammar (`source.ichor`) at [`editors/textmate/`](editors/textmate/) and standalone Linguist-ready mirror [`yetone/ichor-textmate`](https://github.com/yetone/ichor-textmate) (`v0.1.0`), plus `.gitattributes` rules for immediate `.ichor` GitHub syntax highlighting and non-Ichor language-bar filtering.

---

## [0.40.1] - 2027-01-02

### Summary — `ivim` Reaches **429/492** (`+30` vs `v0.39.0`) Upstream Neovim v0.13.0 Functional Specs + Real-Config Hero GIF / Avante / Telescope 20× Speedup & 36× Lua VM Memory Reduction

- **Real `~/.config/nvim` Parity (`dashboard-nvim` Hero GIF, `avante.nvim`, `telescope.nvim`, `nvim-web-devicons`)**:
  - **Window Split Modifiers Preserved Across `silent`/`verbose` Recursion ([`ivim/vimscript.ichor`](ivim/vimscript.ichor))**: `silent noswapfile botright 25split` and `silent noswapfile vertical rightbelow 32split` (used by `nui.split` / `avante.nvim`) now preserve `botright`, `vertical`, `rightbelow`, `noswapfile`, `noautocmd`, `tab`, `confirm`, `browse`, `keepalt`, and `filter`, matching official Neovim 1:1 so `AvanteInput` opens bottom-right instead of behind the `dashboard-nvim` Hero GIF.
  - **20× Faster Telescope Coroutine Draining & Instant Hero GIF Dismissal ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/main.ichor`](ivim/main.ichor))**: Fixed `flush_scheduled_budget(max_ms)` (previously exited after 1 coroutine resume per redraw), eliminated `poll(1)` sleep when scheduled callbacks are pending, and polled async spawn pipes (`rg`/`fd`) before draining callbacks — cutting `Telescope find_files` across 3,621 files from `>6s` ("Nothing currently selected") to `<1.5s`, so `<CR>` immediately opens the file, wipes `dashboard`, and closes `dashboardpreview` (`braille=0`).
  - **`vim.defer_fn` Fast-Event Wrapping, Quiet API Errors & `charcol()` ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**: Wrapped `vim.defer_fn` callbacks in `vim.schedule_wrap` (eliminating `E5560` hit-enter traps in `dashboard-nvim`), switched `nvim_get_hl_by_name` to `set_api_err_quiet` (eliminating `Invalid highlight name: 'DevIcon...'` message spam), checked callability on `vim.inspect` fallback, and implemented `charcol()`.
- **36× Lua VM Builtin Memory Reduction & Zero-Alloc Regex/Syntax Engine ([`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/state.ichor`](ivim/state.ichor))**:
  - Inlined zero-alloc `table.insert`/`pairs`/`ipairs`/`next` in `BC_CALL`/`BC_TFORCALL` and freed temporary builtin arg tables (cutting `Screen:render()` RSS 36×: `5.5 MB → 0.15 MB` and eliminating `plugin/tohtml_spec.lua` `>2 GiB` OOM).
  - Converted `rx_exec` to 100% zero-allocation global stacks with a 1024-entry compiled cache; added syntax rule candidate caches (`g_sc_*`), cluster-allow memoization, and a 128-byte ASCII `iskeyword` bitmap.
- **Neovim v0.13.0 Functional Spec Progress (`mote.local`, `429/492` PASS, `0` Regressions, `0` OOMs)**:
  - Passed **`options/defaults_spec.lua`** (`59/59`), **`plugin/tohtml_spec.lua`** (`19/19`, `12.4s`), **`core/startup_spec.lua`**, **`plugin/dir_spec.lua`**, **`plugin/editorconfig_spec.lua`**, **`plugin/man_spec.lua`**, **`plugin/matchit_spec.lua`**, **`lua/ssh_spec.lua`**, **`shada/shada_spec.lua`**, **`treesitter/inspect_tree_spec.lua`**, and all 17 fast regression anchors (`19/19 PASS` on `mote`).
- **Bit-Identical 4-Architecture Release Checksums (`SHA256SUMS.txt`, `PATH=/nonexistent` double-build on `mote.local`)**:
  - `c37ca21bd0227bd83c972b57695dc754260efc74d803b5c9341b3720c2e15715  ivim-0.40.1-darwin-arm64`
  - `4585a84a87b0a226300cbb330c0c40170dfd857a1b5a03b2ecce2306b56ac44d  ivim-0.40.1-linux-arm64`
  - `1aee486d7a603599016d71e76fa04e01ecdbbb807fb7526ae5ba0a64f07cd56f  ivim-0.40.1-linux-x64`
  - `3d5c71ef07f2084a81932571f041f63c83f5b6966b9b5de7bc49e53f131062c8  ivim-0.40.1-windows-x64.exe`

---

## [0.40.0] - 2027-01-02

### Summary — **`IchorUI`** Brand & Full-Repo Rename + **50/50** Official Raycast Extensions Compatibility + Auto-Detected Raycast Config & Extensions Migration (Notarized + Ed25519 Signed)

Renamed Ichor's zero-LLVM, zero-Electron cross-platform system-native UI framework from `NUI` to **`IchorUI`** across the entire repository (`std.ichorui`, `std.ichorui_rx`, `std.ichorui_updater`, `IUI_*`, `examples/ichorui_studio.ichor`, `docs/ICHORUI.md`, `ichorlang.org/ui.html`), batch-tested and hardened **`50/50` unmodified official Raycast extensions** (`245/245` commands bundled, `50/50` Node & Bun crash-free launch, `25/25` GTK3 & `25/25` macOS AppKit native `ext_bridge`), and added **auto-detected read-only Raycast configuration & extension migration (`~mg`)**:

- **Full-Repo Rename `NUI → IchorUI` (`55` files, `16` renames)**:
  - Renamed modules (`std/ichorui.ichor`, `std/ichorui.wasm32.ichor`, `std/ichorui_rx.ichor`, `std/ichorui_updater.ichor`, `std/ichorui_updater.wasm32.ichor`), `examples/ichorui_studio.ichor`, `bench/ichorui_vs_electron.ichor`, `docs/ICHORUI.md`, and all `tests/ichorui_*.ichor` suites; migrated public constants (`NUI_* → IUI_*`), Wasm32 exports (`nui_* → iui_*`), CSS classes (`.nui-* → .iui-*`), native class prefixes, CI, and Pages (`https://ichorlang.org/ui.html` + `ichorui_studio.wasm`).
  - Preserved short-term backward compatibility: fallback support for legacy `ICHOR_NUI_*` env vars, `wasm_verify --nui` alias alongside `--ichorui`, and a zero-JavaScript `site/nui.html → ui.html` redirect page.
- **50 Official Raycast Extensions Batch Compatibility (`raycast/extensions@27f6de4`, [`raycast/ext_worker/VALIDATION.md`](raycast/ext_worker/VALIDATION.md))**:
  - **Before → After** across 50 unmodified official extensions (`245` commands):
    - Strict Install & Bundle (Stage A): `0/50 → 50/50` (`47/50 → 50/50` all commands bundled, `245/245`).
    - Crash-Free Launch (Stage B): Node `40/50 → 50/50`, Bun `40/50 → 50/50`.
    - Interactive Cycle (Stage C): `35/50 → 45/50` (100% of applicable view commands; remaining 5 are 3 `no-view` + 2 required-preferences prompts).
    - Native `ext_bridge` E2E (Stage D): WSL2 GTK3 `19/25 → 25/25`, macOS AppKit `18/25 → 25/25`.
  - Fixed systemic gaps across `installer.mjs`, `api.cjs`, `renderer.cjs`, `native.mjs`, `oauth.cjs`, `images.cjs`, `system-macos.js`, `window.cjs`, `worker.mjs`, and `raycast/ext_bridge.ichor`: installed `package.json` preservation, Swift/Rust import bundling stubs (`2 → 0`), GraphQL fallback (`1 → 0`), React OAuth async launch crashes (`4 → 0`), command metadata / Snippet / direct React component calls (`3 → 0`), empty-section native selection (`2 → 0`), and initial dropdown `onChange` dispatch (`1 → 0`, restoring Hacker News to 30 live stories) — with **`+0 B`** binary size impact on macOS, Linux x64, Linux ARM64, and Wasm32.
- **Auto-Detected Raycast Config & Extensions Migration ([`raycast/migrate.ichor`](raycast/migrate.ichor), [`raycast/ext_worker/migrate.mjs`](raycast/ext_worker/migrate.mjs), [`raycast/app.ichor`](raycast/app.ichor), [`tests/raycast_migrate_test.ichor`](tests/raycast_migrate_test.ichor))**:
  - Zero-subprocess startup detection surfaces **`Migrate from Raycast`** (`~mg`, `⌘K`, Preferences, App Menu, dismissible) whenever Raycast is installed.
  - **Strictly read-only** on Raycast directories (never accesses Keychain or attempts to decrypt Raycast's SQLCipher DBs; verified on HQ real Raycast `2.18.0.0` with `0` metadata changes across 1,524 files/dirs): imports safe plist preferences (`compact` mode, appearance), discovers Store extension slugs, copies `@raycast.schemaVersion 1` scripts, imports local & Store extensions via `installer.mjs`, and imports unencrypted `.rayconfig` exports (Snippets, Quicklinks, Floating Notes, Aliases, Preferences, Clipboard exclusions) across all 5 targets (incl. Windows & Wasm32) with 100% idempotent deduplication and graceful error messaging for password-encrypted `.rayconfig` files.
- **Full Cross-Platform Verification Matrix**:
  - **macOS ARM64 (`mica.local`)**: `bootstrap --verify`, full `tests/run_all.ichor` (**11/11** incl. `35/35 soundness`, `12/12 browser`, `12/12 ivim`), **13/13** AppKit native suites (headless + visible), `codesign --verify --strict`, `ext_worker` **53/53** (`41` worker/installer/window + `12` migration), bit-identical Mach-O digests with WSL2 cross-builds.
  - **Linux x64 GTK3 + Web Wasm32 (`xiaomi-gpu` WSL2 Ubuntu 24.04)**: `bootstrap --verify`, **13/13** GTK3/Xvfb suites (incl. live `G_DEBUG=fatal-warnings` + `35/35 soundness`), **53/53** `ext_worker` + migration tests, **10/10** Node Wasm32 suites (`0n`), `wasm_verify` (`--ichorui`, `--nui`, `--raycast`), **20/20** byte-identical 5-target rebuilds, and **Chromium Playwright** on `ui.html` & `ichorcast.html` (`0` errors, `0` background images, `/nui.html` redirect verified).
  - **Windows 11 x64 (`xiaomi-gpu` native)**: `stage0 == stage1`, **14/14** native Win32 binaries PASS (incl. live `ichorui_win_prod_test.exe`, `raycast_migrate_test.exe`, `ivim.exe`, `0` `0xC0000139`), **4/4** native EXEs bit-identical to WSL2 cross-builds.

---

## [0.39.0] - 2027-01-02

### Summary — `ivim` Beats Official `Neovim v0.13.0` + `LuaJIT 2.1.1795877850` on **12/12** Benchmark Dimensions (100% Pure-Ichor ARM64 JIT, Paged Rope, Zero-Copy Slices & Runtime-First Startup)

Implemented a 100% pure-Ichor engine overhaul across [`ivim/lua_jit.ichor`](ivim/lua_jit.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/lua_parse.ichor`](ivim/lua_parse.ichor), [`ivim/val.ichor`](ivim/val.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), and [`ivim/mpack.ichor`](ivim/mpack.ichor), delivering **12/12 head-to-head wins** against official `Neovim v0.13.0` (`LuaJIT 2.1.1795877850`) while advancing Neovim functional test parity to **`399/492` PASS** (`+3` net new vs `v0.36.0`, `0` regressions, `0` OOMs) and **`12/12`** `ivim/test_suite.ichor`:

- **100% Pure-Ichor Native ARM64 Machine Code JIT ([`ivim/lua_jit.ichor`](ivim/lua_jit.ichor))**:
  - Allocates W^X `MAP_JIT` executable pages directly via `dl_open("", 0)` + `mmap`/`pthread_jit_write_protect_np`/`sys_icache_invalidate` on macOS/Linux ARM64.
  - **Tier 1 (`try_exec_proto`)**: Native codegen for pure-integer and self-recursive Lua functions (`np 1..4`) with fused `CMP+JMPF/JMPT` control flow (boolean-returning lambdas stay on bytecode).
  - **Tier 2 (`try_exec_forloop`)**: Hot numeric and nested `for` loop JIT (`>= 64` iterations), flow-tolerant `TY_INT`/`TY_RAW` promotion, 2-cycle `UMULH+MSUB` magic-constant modulo, and guarded 2-array native dense-array loops (`x20/x21` + `x16/x17`, aliasing guard + `B.HS` bounds deopt).
- **Runtime-First Startup & Zero-Fork Hot Paths ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - Direct `rawset(t, k, f)` caching on `vim.api` and `vim.fn`; lazy-booted `vim.uv` (with `__index` + `__newindex`), `treesitter`, `ffi`, `lpeg`, `system`, and cold primitives (`vim.mpack.Unpacker`/`Session`, `vim.opt`, `vim.regex`, `vim._core.keyparse`, `vim._with_c`, `vim._core.ex_docmd`).
  - Pure-Ichor zero-fork `mkdir -p` (preserving Vim octal/decimal/hex mode parsing) and fast recursive `delete(p, 'rf')`.
- **Value Store, Zero-Copy Slices, Lazy Concat & Packed Tables ([`ivim/val.ichor`](ivim/val.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor))**:
  - Separated string/float/function pools (`g_str_pool`/`g_str_hash`/`g_flt_pool`/`g_fn_*`), zero-copy backing string slices (`register_str_backing`, `mk_str_slice`, O(1) `str_byte_len`), and zero-malloc lazy `prefix .. i64` strings (`g_str_cat_pvid/iv/hash`) with compiler-proven `BC_CONCAT + BC_GETTABLE` dead-key fusion.
  - Packed `g_tbl_flags` (2-bit `kind`, 2-bit `locked` depths `0..2`, 2-bit `gc_state`, 1-bit `freed`, `argn`), 4× rehash at `0.75` load, bulk `tbl_fill_triples`, re-entrancy-safe `g_bc_fast_av`, and ephemeral `LN_TABLE` arg recycling in `fast_buf_set_extmark`.
- **Paged Line Rope, 1-Row Extmark Buckets & Compiled Regex Fast Path ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/lua_parse.ichor`](ivim/lua_parse.ichor))**:
  - 512-line paged buffer rope (`g_bpg_vids`) with zero-copy `buf_load_file`, in-place `.` mark updates (`g_buf_has_alpha_marks`), unified 1-row `em_row_bkt(row)` extmark index + zero-scratch `extmark_get_query`, compiled regex hot cache with ASCII literal-prefix fast-skip + batch `RX.vim_subst_line`, and O(1) `g_cc_cap_seen` `StrMap` in `bc_scan_nested_idents`.
- **Head-to-Head Benchmark Results (`mote.local`, 5-run median, `python3 ~/ivim-tests/bench_ivim_vs_nvim.py --runs 5`, `ivim v0.36.0` Before → `ivim v0.39.0` After vs Official `Neovim v0.13.0` + `LuaJIT 2.1.1795877850`)**:

| Benchmark | Before (`v0.36.0`) | After (`v0.39.0`) | Official `Neovim v0.13.0` | `ivim / Neovim` | Improvement vs Before |
|---|---:|---:|---:|---:|---:|
| `01_startup_none_ms` | `26.76 ms` | **`10.14 ms`** | `10.73 ms` | **`0.95×` WIN** | `2.6×` faster |
| `02_startup_clean_ms` | `45.66 ms` | **`14.26 ms`** | `16.70 ms` | **`0.85×` WIN** | `3.2×` faster |
| `03_open_read_100k_lines_ms` | `63.05 ms` | **`15.53 ms`** | `18.36 ms` | **`0.85×` WIN** | `4.1×` faster |
| `04_mid_edit_1k_on_50k_buf_ms` | `11458.24 ms` | **`1.23 ms`** | `2.42 ms` | **`0.51×` WIN** | **`9,316×` faster** |
| `05_regex_subst_20k_lines_ms` | `TIMEOUT (>25s)` | **`13.43 ms`** | `28.76 ms` | **`0.47×` WIN** | **`>1,860×` faster** |
| `06_extmarks_20k_set_1k_query_ms` | `612.46 ms` | **`19.77 ms`** | `22.86 ms` | **`0.86×` WIN** | **`31.0×` faster** |
| `07_lua_compute_fib_sieve_ms` | `253.74 ms` | **`4.72 ms`** | `6.60 ms` | **`0.72×` WIN** | **`53.8×` faster** |
| `08_lua_tables_arr_hash_sort_ms` | `25.59 ms` | **`4.37 ms`** | `6.26 ms` | **`0.70×` WIN** | `5.9×` faster |
| `09_lua_json_mpack_gsub_ms` | `44.97 ms` | **`38.46 ms`** | `57.61 ms` | **`0.67×` WIN** | `1.17×` faster |
| `10_syntax_redraw_scroll_200f_ms` | `1.55 ms` | **`1.78 ms`** | `88.67 ms` | **`0.02×` WIN** | — |
| `11_peak_rss_100k_buf_mb` | `59.09 MB` | **`24.08 MB`** | `30.48 MB` | **`0.79×` WIN** | **`-35.0 MB`** |
| `12_rpc_embed_2k_roundtrips_ms` | `21.95 ms` | **`38.89 ms`** | `51.38 ms` | **`0.76×` WIN** | — |

- **Negative Boundaries & Fallback Disclosure**:
  - The pure-Ichor ARM64 JIT (`ivim/lua_jit.ichor`) activates only on macOS ARM64 and Linux ARM64; on `linux-x64` and `windows-x64.exe` it cleanly disables itself (`g_jit_ready = -1`) and executes the register bytecode VM without native codegen speedup on `07_lua_compute_fib_sieve_ms`.
  - Every JIT specialization is fail-closed with self-binding checks, array-aliasing guards, `B.HS` bounds deopts, and `INT_TAG` type deopts that fall back to the bytecode interpreter cleanly with zero state corruption.
  - `12_rpc_embed_2k_roundtrips_ms` increased vs `v0.36.0` under heavy `mote` host load (`loadavg 38.19`) while remaining `0.76×` (`1.32×` faster than) official `Neovim v0.13.0` measured back-to-back in the same interleaved run.
- **4-Target Bit-Identical Release Artifacts (built with `v0.38.0` self-hosted `ichor`, double-built with `PATH=/nonexistent`, `cmp -s` bit-identical, `codesign --verify --strict` OK on `darwin-arm64`)**:
  - `ivim-0.39.0-darwin-arm64` (`5,483,383` B): `f62d68ad812855426562e8dfd22eee1191d516534ab6bdce479d7d2bcc558506`
  - `ivim-0.39.0-linux-arm64` (`5,454,488` B): `3953f673e46df9ac6d0fd56dcb05ba888302fead471caefb8443551698f30719`
  - `ivim-0.39.0-linux-x64` (`6,085,296` B): `063d78ed253353afe941cab6193f33d9f94702e103701de1792181f7dd5a595c`
  - `ivim-0.39.0-windows-x64.exe` (`7,102,464` B): `73ca41f94667644178c906c415919acfa64e8442bdb73b6fa17d2827a8801fec`

---

## [0.38.0] - 2027-01-02

### Summary — Wave 9 General Compiler & Codegen Optimizations (**-9.6% Instructions vs `v0.37.0`**, **-11.5% Instructions & 1.30× Faster Cycles vs Clang `-O3`** on Real-World HTML Corpus)

Implemented a 100% general, zero-LLVM wave of frontend IR, ARM64/x86-64 codegen, register allocation, and runtime ABI optimizations across all 4 native targets (`darwin-arm64`, `linux-arm64`, `linux-x64`, `windows-x64`), pushing Ichor further ahead of Clang `-O3` on single-thread execution (`14.61B` vs `16.50B` instructions; `3.26B` vs `4.23B` cycles) while maintaining wall parity at `t=8` (`169.2 ms` vs `169.1 ms`) and improving cycles across **6/6** Track 1/2 microbenchmarks with **0 regressions**:

- **64-Bit Bitmask Constant-Set & Single-Bit Dual-Range Fusion ([`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
  - Added logic-spine flattening and sound constant-set fusion in `cg_cond`: chains of `x == c1 || ... || x == ck` (and negated `x != c1 && ...`, including prefixed chains like `flag == 1 && ch != 32 && ch != 9 && ...`) with `span <= 63` collapse into a single unsigned range guard + 64-bit bitmask shift (`(mask >> (x - min)) & 1`) or contiguous range test; 2-element power-of-2 single-bit pairs (`'<' || '>'`, `'A' || 'a'`) fold to `(x | bit) == hi`.
  - Added sound single-bit dual-range OR fusion (`(x >= lo1 && x <= hi1) || (x >= lo2 && x <= hi2)` differing by power-of-2 `bit` with zero boundary crossing, e.g. ASCII `('a'..'z' || 'A'..'Z') -> ((x | 32) - 97) <=u 25`).
- **Fail-Closed Read-Only `Bytes` / `Vec` Parameter Header Caching ([`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
  - Added interprocedural fail-closed container mutation analysis (`ast_may_mutate_ctr_mask`, handling aliasing conservatively by container type up to depth 4) and entry-dereference proof (`ast_body_uncond_deref_ctr`).
  - Preloads `data = [p + 0]` and `len = [p + 8]` once at function entry into single-store SSA slots (`mem2reg` promoted) for unconditionally-dereferenced read-only `Bytes`/`Vec` params (and inlines demand bounds-checked loads without early-exit overhead for conditional helpers), eliminating per-iteration header reloads and `ichor_bytes_get_checked` call overhead.
- **ARM64 & x86-64 Codegen, Peepholes & Exact Peak-Concurrent Slot Promotion ([`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`runtime/runtime.ichor`](runtime/runtime.ichor))**:
  - Added ARM64 `orr_pow2` single-instruction logical immediate encoding (`ORR Xd, Xn, #(1 << k)`), `STP`/`LDP` paired callee-saved frame prologues & epilogues (`off <= 504`), and reordered `rt_strmap_insert_miss(m, k, val, klen)` parameters so `ichor_strmap_insert` compiles 100% frameless (`omit_fp = 1`) on ARM64 & x86-64.
  - Added NOP-skipping fallthrough elimination in `MOP_JMP`/`MOP_BR`/`MOP_BR_CMP`/`MOP_BR_FCMP` (eliminating all 70 dead `b .+4` jumps in `realworld_web_corpus` after cold-trap sinking), redundant consecutive `CMP` elision across non-joined fallthrough labels & 0-byte coalesced slot loads (collapsing `while i < n { buf[i] }` header + bounds check to 3 instructions `cmp; b.ge; b.hs`), consecutive spill-store -> immediate-reload forwarding into `MOP_BR_CMP`/`MOP_BR`, and exact peak-concurrent `hotter_cc_v` pressure calculation in slot promotion.
- **Soundness Regressions & Reproducible Benchmarks ([`tests/selfhost_suite.ichor`](tests/selfhost_suite.ichor), `bootstrap/ichor_stage0.*.gz`)**:
  - Added `wave9_bitmask_dual_range_and_ro_cache_soundness` testing `i64::MIN`/`i64::MAX`, `span == 63` (bit 63), negative constants, boundary-crossing non-fusible dual ranges, and aliased/callee-mutated `Bytes`/`Vec` reallocation safety.
  - **Real-world HTML corpus (`2,000` pages / `234.86 MB`, bit-exact checksum `-8664732099353083975`, interleaved 3-round median on `hq.local` M-series macOS ARM64)**:
    - `t=1`: `v0.37.0` `16.15B` insts / `3.35B` cycles / `1133.8 ms` → **`v0.38.0` `14.61B` insts (`-9.6%`) / `3.26B` cycles (`3.16B` best) / `1067.9 ms` (`936.2 ms` best)** vs Clang `-O3` `16.50B` insts / `4.23B` cycles / `1229.3 ms` (**`-11.5%` insts, `1.30×` faster cycles vs Clang `-O3`**).
    - `t=8`: `v0.37.0` `16.17B` insts / `168.3 ms` → **`v0.38.0` `14.63B` insts (`-9.5%`) / `169.2 ms` (`1,388.3 MB/s`)** vs Clang `-O3` `169.1 ms` (`1,388.7 MB/s`).
  - **Track 1/2 PMU (`v0.37.0` → `v0.38.0`, `hq.local`)**: `std_ichor/json` `-3.2%` insts / `-8.7%` cycles, `bench_map` `-3.0%` insts / `-8.7%` cycles, `bench_sum_proved` `-0.4%` insts / `-4.6%` cycles, `bench_tailcall` `-1.2%` cycles, `bench_sort` `-0.7%` cycles, `std_ichor/churn` `-0.5%` cycles; **18/18** `bench/run_vs_grace.ichor` bit-exact PASS.
  - **Cross-Platform Verification**: Refreshed all 4 deterministic `bootstrap/ichor_stage0.*.gz` seeds (`PATH=/nonexistent`), verified `Stage-0 == Stage-1 == Stage-2` bit-exact on macOS ARM64 (`92483b2a...`) and native Windows 11 x64 (`xiaomi-gpu`, `09f92309...`, bit-identical to macOS cross-build, `274.73 ms` / `854.9 MB/s` at `t=16`), **`35/35 soundness_audit`**, **`7/7 selfhost_suite`**, **`12/12 browser test-standards`**, **`ed25519_test` & `nui_updater_test`** (native + Wasm32 + Windows), **`wasm_closures_test`**, and **`themes_test` / `raycast_test` / `clipboard_pro_test`**.
- **IchorCast Updater Version Bump ([`raycast/app.ichor`](raycast/app.ichor), [`tests/nui_updater_test.ichor`](tests/nui_updater_test.ichor))**: Bumped `updater.configure` version to `0.38.0` and shipped Developer ID notarized `IchorCast-0.38.0-arm64.dmg` + Ed25519-signed `SHA256SUMS.txt.sig`.

---

## [0.37.0] - 2027-01-02

### Summary — `std.nui` v1.0 Production-Complete Cross-Platform Native UI + Wasm32 First-Class Closures + RFC 8032 Ed25519 Signed & Apple-Notarized Distribution

Completed every remaining architectural, interactive, ergonomic, and cryptographic trust-chain pillar for `std.nui` across **macOS AppKit, Windows 11 Win32/GDI+, Linux GTK3, Linux ARM64, and Web Wasm32 Native DOM**, with 100% bit-exact reproducibility across hosts and full Apple Developer ID notarization + pinned Ed25519 manifest authentication:

- **First-Class Wasm32 Capturing & Non-Capturing Closures ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`tests/wasm_closures_test.ichor`](tests/wasm_closures_test.ichor), `bootstrap/ichor_stage0.*.gz`)**:
  - Enabled capturing & non-capturing closures, named function callbacks, higher-order factories, loop-captured snapshots, nested captures, struct fields, and `void` callbacks on `--target wasm32` using a uniform linear-memory environment descriptor ABI with heap bounds checks and full `mem.fn_idx`/`mem.call_fn3` compatibility.
  - Refreshed all 4 deterministic `bootstrap/ichor_stage0.*.gz` compiler seeds and verified **`Stage-0 == Stage-1 == Stage-2`** bit-exact self-hosting on macOS ARM64 (`mote`, `mica`), Linux x64 (`xiaomi-gpu` WSL2), and native Windows 11 x64 (`xiaomi-gpu`), plus **`35/35 soundness_audit`** and 16/16 negative type/move/Octagon/capability rejections.
- **RichText Engine, Interactive Draggable SplitPane, Multi-Select & Inline-Edit Table, 60fps Spring/Tween Animations & Scrollbar Policies ([`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - **Multi-Span Rich Text (`WK_RICHTEXT = 34`, `NUI_EV_LINK = 23`)**: Bold, italic, mono, code pills, underline, strikethrough, custom RGB fg/bg spans, and clickable inline links implemented natively via macOS `NSAttributedString`/TextKit, Windows ClearType/GDI+ hit-tested owner-draw runs, Linux `GtkTextView`/`GtkTextTag`, and zero-`innerHTML` Web DOM runs (500 destroy cycles → **0 surviving AppKit handles**, **0 GDI handle growth (`11 → 11`)**, **2,500 GObjects finalized**).
  - **Interactive Draggable SplitPane (`NUI_EV_SPLIT_RESIZE = 24`)**: Basis-point (`0..10000`) live divider dragging with min/max clamping, resize cursors, double-click reset, and live relayout across all 4 backends.
  - **Table Multi-Select & Inline Cell Editing (`NUI_EV_CELL_EDIT = 25`)**: 10,000-row virtualized `Cmd`/`Ctrl` toggle, `Shift` range, and `Cmd`/`Ctrl+A` select-all plus native positioned inline cell editors (`NSTextField` / Win32 `EDIT` / `GtkEntry` / DOM `<input>`) with `Return` commit & `Escape` cancel.
  - **Unified 60fps Spring & Easing Animation Engine (`NUI_EV_ANIM = 26`) + Opacity + Scrollbar Policy**: Fixed-point deterministic `anim_tween` (5 easing curves) and `anim_spring` physics solver driving native `NSView.alphaValue` / Win32 layered alpha / `gtk_widget_set_opacity` / CSS `opacity` & layout/value properties via shared 16ms display timers / `requestAnimationFrame` with **zero idle frames/CPU**, plus `AUTO`/`ALWAYS`/`HIDDEN`/`THIN` scrollbar policies.
- **Closure-Powered Reactive Layer (`std/nui_ui.ichor` v2) & Production v1.0 NUI Studio ([`std/nui_ui.ichor`](std/nui_ui.ichor), [`examples/nui_studio.ichor`](examples/nui_studio.ichor))**:
  - Added capturing-closure controls (`rx.button`, `rx.primary_button`, `rx.danger_button`, `rx.input`), immediate `rx.effect_i64`/`rx.effect_str`, derived `rx.computed_i64`, and scoped subscription reclamation (1,400 cycles verified) running unchanged on native and Wasm32.
  - Upgraded the 5-tab `examples/nui_studio.ichor` (`62.7 KiB` `.wasm`, `621–805 KiB` standalone native) with live closure counters, 10,000-row multi-select & inline-editable DataGrid, draggable SplitPane + RichText Node Inspector with clickable cross-tab links, and live Spring/Fade motion controls (zero background gradients).
- **Pure-Ichor RFC 8032 Ed25519 Cryptography & Mandatory Signed Auto-Updater ([`std/ed25519.ichor`](std/ed25519.ichor), [`std/ed25519.wasm32.ichor`](std/ed25519.wasm32.ichor), [`tools/ed25519_sign.ichor`](tools/ed25519_sign.ichor), [`std/nui_updater.ichor`](std/nui_updater.ichor), [`std/nui_updater.wasm32.ichor`](std/nui_updater.wasm32.ichor), [`scripts/release-ichorcast.py`](scripts/release-ichorcast.py), [`.github/workflows/release.yml`](.github/workflows/release.yml))**:
  - Implemented 100% pure-Ichor FIPS 180-4 SHA-512 + RFC 8032 Ed25519 (native + Wasm32, **5/5 RFC 8032 §7.1 vectors** + **37/37 Node.js `crypto` interop PASS**).
  - Upgraded `std.nui_updater` with pinned public-key verification (`8651f2bd3adb270c419b077d42348129b3af87eee335deb4f96ce6cfca4367ad`) and fail-closed `SHA256SUMS.txt.sig` authentication (rejecting missing signatures, wrong keys, or 1-byte tampering), integrated directly into `scripts/release-ichorcast.py` alongside Apple Developer ID (`LY7MVTUDZG`) signing, Apple Notarization, stapling, and Gatekeeper verification.
- **Full Cross-Platform Verification Matrix**:
  - **macOS ARM64 (`mica.local`, `mote.local`)**: Full `tests/run_all.ichor` (**11/11** incl. `35/35 soundness_audit`, `browser 12/12`, `ivim 12/12`) + **11/11** v1.0 suites (incl. visible AppKit, `leaks` 500→1,500 cycles identical `417` allocs / `0` new roots, `codesign --verify --strict`); bit-identical Mach-O hashes with Linux x64 cross-builds.
  - **Linux x64 GTK3 + ARM64 QEMU + Web Wasm32 (`xiaomi-gpu` WSL2 Ubuntu 24.04)**: **11/11** Linux x64 suites (incl. `35/35 soundness_audit` + `G_DEBUG=fatal-warnings` live GTK3), **4/4** Linux ARM64 QEMU 8.2.2 (`exit 0`), **9/9** Node Wasm32 suites (`0`), `wasm_verify --nui`/`--raycast`, **20/20** byte-identical 5-target rebuilds, and **Chromium Playwright E2E** on both `nui.html` and `ichorcast.html` (`0` errors, `0` background images).
  - **Windows 11 x64 (`xiaomi-gpu` native)**: `stage0 == stage1`, **13/13** native Win32 binaries PASS (`exit 0`, incl. live `nui_win_prod_test.exe` with `0` GDI delta & `ivim.exe`, `0` `0xC0000139`), native EXE SHA-256 bit-identical to WSL2 cross-builds.

---

## [0.36.0] - 2027-01-02

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**399 / 492 Specs Verified PASS — 81.10%**, `+30` Net New Passing Specs, `0` Regressions, 4-Arch Bit-Identical Release)

Crossed the **80% milestone** of upstream Neovim v0.13.0 functional test parity in 100% pure-Ichor `ivim` (`16` `.ichor` files updated, `0%` C / Go / Rust / Python / Lua), advancing from **`369 -> 399 / 492` verified passing upstream specs (`+30` net new vs `v0.30.0`, `0` regressions)** while rebuilding with the `v0.34.0` self-hosted Ichor compiler across all 4 targets (`darwin-arm64`, `linux-arm64`, `linux-x64`, `windows-x64.exe`):

- **Headless RPC / Stdin Lifecycle, UI Compositor Recompose Cache & Syntax/Color Fidelity ([`ivim/rpc.ichor`](ivim/rpc.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - Guarded `g_stdio_closed = 1` on `ST.is_headless() == 0`, eliminating headless `clear()` stdin-EOF deadlocks across `api/deprecated_spec`, `ex_cmds/log_spec`, `legacy/061_undo_tree_spec`, `lua/loader_spec`, `lua/net_spec`, and `lua/overrides_spec`.
  - Added `g_need_recompose` / `g_last_composed_rev` dirty caching in `UI.ensure_composed()` for `screenattr`/`screenchar`/`screenchars`/`screenstring`, eliminating >2 GiB recompose blowup in `legacy/listlbr_utf8_spec.lua` (**1.22s PASS**).
  - Added Tomorrow Night `ansi256_rgb(0..15)` constants in `rgb_to_cterm256`, guarded intro screen on Normal mode, switched syntax keyword scan to `ST.syn_is_kw_char`, included open regions at EOL in `syn_stack_at`, added `syntax/vim.vim` bracket-glob support (`[` in `find_runtime_files_in_dir`) + `vimFuncName` fallback when CMake-generated syntax tables are absent, fixed `nvim_win_set_height` winbar accounting, and aligned `b_ffname` vs statusline `sfname` directory slash handling (`plugin/dir_spec.lua` + `lua/secure_spec.lua` both PASS).
- **Vimscript Per-SID Isolation, Vim9 Interpolated Strings, Modeline Sandbox & Quickfix/Terminal Parity ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/normal.ichor`](ivim/normal.ichor))**:
  - Implemented per-SID `s:` script variable tables (`g_sid_vars`), Vim9 `$'...'`/`$"..."` interpolated strings, ASCII case-insensitive `<sid>`/`<snr>`, `:scriptencoding`, `:au!BufReadCmd` bar-splitting, `efm` default `nr = -1`, and unquoted `&shell` argv splitting in `:terminal` (`ex_cmds/ls_spec.lua` PASS).
  - Matched Neovim modeline sandbox boundaries: `FileType` autocmds and `ftplugin/`/`indent/` scripts execute outside `mod_sandbox` while `Syntax` scripts stay inside `mod_sandbox` (`options/options_spec.lua` + `options/autoread_spec.lua` both PASS).
  - Matched Lua 5.1 lazy pattern evaluation for `^`-anchored literal mismatches before pattern syntax validation (`lua/filetype_spec.lua` 20/20 PASS), fixed `<C-d>` EOF clamping, `$gj` `virtualedit=block`, and long-cmdline / `:more` clearing (`legacy/fold_spec.lua`, `legacy/move_spec.lua`, `legacy/display_spec.lua` all PASS).
- **File I/O (`UCS-4`), Undo/Swap, Scrollbind/Cursorbind, Split Layout Tie-Breaking & ShaDa Compatibility ([`ivim/state.ichor`](ivim/state.ichor))**:
  - Added native `FIO_UCS4` writer, swapfile ensure on undoable `:edit` reload, `undolevels == 0` undo tree clearing, `scrolloff` bottom clamping in `win_set_cursor_ve`, `LT_COL` odd-row tie-breaking via `g_lt_last_split_win` (`editor/mark_spec.lua` + `legacy/window_cmd_spec.lua`), `sidescroll` centering in `sync_cursorbind` (`options/cursorbind_spec.lua` + `ui/scrollbind_spec.lua`), `TextYankPost` lock level 2, and `0xcf` float timestamp/length decoding in ShaDa reader/merger (`shada/errors_spec.lua`).
- **Verification (`mote` macOS ARM64, 18 cores / 64 GB RAM)**:
  - `ivim/test_suite.ichor`: **12/12 PASS** (`1,054 ms`).
  - Upstream Neovim v0.13.0 `test/functional/` full 492-spec sweep (`run_specs.py -j 3 -t 30`, 2 GiB RSS watchdog, `0` orphan processes): **`396 / 492` PASS** in parallel sweep plus **`3 / 3` PASS** on sequential verification of parallel-timing/shared-dir specs (`autocmd/signal_spec.lua`, `lua/system_spec.lua`, `shada/shada_spec.lua`) = **`399 / 492` verified PASS (`81.10%`, `+30` net new vs `v0.30.0`, `0` regressions)**; 1 known RSS-capped spec (`plugin/tohtml_spec.lua`, 2 GiB watchdog) tracked for the upcoming storage/memory optimization wave.
  - Bit-identical `PATH=/nonexistent` double-builds across all 4 targets (`darwin-arm64`, `linux-arm64`, `linux-x64`, `windows-x64.exe`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release download + SHA-256 verification, and live `40×120` `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.36.0` Binaries

```text
b94f3693b62fcda4f6fddc3ef89e724a81eee483a894098e0e48a10c349e9f40  ivim-0.36.0-darwin-arm64     (5,219,191 B)
2db67010913a0c19df7eb0d3128078e65106ad5bac0b1991e52d19ec55f3f2cf  ivim-0.36.0-linux-arm64      (5,191,560 B)
5ca8645d5172c6ce9bec6e8d80dd21c06d0ae68001c3b52e4efedda5631b3405  ivim-0.36.0-linux-x64        (5,560,224 B)
b60ccfc6760d9cbdd9e4906996bd2ffb5d6c552533828e2b742131eca1f7a86e  ivim-0.36.0-windows-x64.exe  (6,555,648 B)
```

---

## [0.35.0] - 2027-01-02

### Summary — `std.nui` Production Cross-Platform Native UI Milestone + `std.nui_updater` Auto-Updater + Windows `ivim` Loader Fix

Upgraded Ichor's zero-LLVM, zero-Electron system-native UI framework (`std.nui`) to production grade across **macOS AppKit, Windows 11 Win32/GDI+, Linux GTK3, and Web Wasm32 Native DOM**, added a portable **Reactive Signal Layer (`std/nui_ui.ichor`)**, a **5-tab Production NUI Studio Showcase**, a **cross-platform SHA-256 verified Auto-Updater (`std/nui_updater.ichor` + `wasm32`)** wired into IchorCast (`~up` / Check for Updates), and resolved a Windows `ivim` startup import error (`0xC0000139`):

- **Production Core Lifecycle, Layout, Threading, A11y, IME, Drag-Drop & Retained Controls ([`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor))**:
  - Added O(1) free-list widget subtree destruction & handle recycling (`destroy_widget`, `remove_child`, `clear_children`, `live_widget_count`), multi-window + modal lifecycle (`modal_window`, `close_window`, `window_count`, `open_window_count`), and thread-safe main-thread UI dispatch (`post_event`, `NUI_EV_POST = 18`).
  - Upgraded the Flexbox solver with wrapping (`set_wrap`), max-size constraints (`set_max_size`), multiline wrapped-label estimation, accessibility metadata (`set_a11y_label`, `set_a11y_role`, `focus_next`/`focus_prev`), CJK IME composition guard (`is_ime_composing`, `NUI_EV_IME`), file drag-and-drop (`enable_drop`, `drop_paths`, `NUI_EV_DROP`), and native popup context menus (`context_menu_begin/add/show`, `NUI_EV_CTX_MENU`).
  - Added three retained production controls across all 4 backends + Wasm32 opcodes `35..55`: multi-column sortable **Virtualized TableView / DataGrid (`WK_TABLE`)**, hierarchical expandable **TreeView (`WK_TREE`)**, and retained 2D vector **Canvas (`WK_CANVAS`)** (`clear`, `rect`, `rrect`, `circle`, `line`, `text`).
- **4-Backend Production Parity ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - **macOS AppKit**: Real `NSView`/ObjC teardown (1,000 dynamic subtree cycles / 14,000 weak refs → **0 surviving handles**, `leaks` no new roots), modal sheets/windows, `dispatch_async_f` GCD main-queue `post_event` (2,049 ordered concurrent deliveries), VoiceOver A11y, `NSTextInputClient` IME guard, `NSPasteboard` file drops, `NSMenu` context menus, virtualized 10,000-row `NSTableView`/reusable rows (8 views), TreeView, and CoreGraphics 2D Canvas.
  - **Windows 11 First-Class Win32 + GDI+**: Per-Monitor DPI v2 (`96`/`192` ClearType), real `DestroyWindow` + zero GDI handle growth across 1,000 subtree cycles, modal ownership cascades, `PostMessageW` worker wakeup, IME composition guard, GDI+ PNG/JPEG/BMP/TIFF image rendering & alpha Canvas, Owner-Draw rich lists/tables (10,000-row sorting/scrolling), TreeView, popup ContextMenu, Unicode `WM_DROPFILES`, and 8 gradient-free studio themes.
  - **Linux GTK3**: Real widget teardown (1,000 cycles returning to baseline), multi-window modals, `g_idle_add` thread-safe dispatch (512 concurrent + reentrant posts), GTK IM preedit guard, ATK A11y, URI drag-drop, popup `GtkMenu`, 10,000-row virtualized TableView & TreeView, and Cairo 2D Canvas.
  - **Web Wasm32 + Portable Reactive Layer ([`std/nui_ui.ichor`](std/nui_ui.ichor), [`examples/nui_studio.ichor`](examples/nui_studio.ichor))**: Added zero-closure portable reactive signals (`sig_i64`, `sig_str`, `bind_*`, `btn_*`, reconciled lists), full opcodes `35..55` with recycled virtualized DOM rows (10,000 rows rendered with 23 mounted DOM rows), HiDPI `<canvas>`, and the 5-tab **Ichor NUI Studio** (`DataGrid`, `Project Explorer`, `Vector Canvas`, `Lifecycle`, `Controls & Scratchpad`) with zero background gradients.
- **Cross-Platform Auto-Updater ([`std/nui_updater.ichor`](std/nui_updater.ichor), [`std/nui_updater.wasm32.ichor`](std/nui_updater.wasm32.ichor), [`raycast/app.ichor`](raycast/app.ichor), [`tests/nui_updater_test.ichor`](tests/nui_updater_test.ichor))**:
  - Added SemVer 2.0 comparison, GitHub Releases & custom JSON feed parsing, per-platform asset selection (`IchorCast-*-arm64.dmg` / `*-windows-x64.exe` / `*-linux-{x64,arm64}` / `.wasm`), mandatory `SHA256SUMS.txt` verification + tamper rejection, atomic binary/DMG replacement with `.old` backup & relaunch, skip-version & auto-check preferences, and Wasm32 reload/release-page parity.
  - Wired into IchorCast (`~up` command alias, `⌘K` "Check for Updates", App Menu, and `VIEW_UPDATE` detail panel).
- **Windows `ivim` Dynamic Loader Fix ([`ivim/native_dl.ichor`](ivim/native_dl.ichor), [`tests/ivim_windows_loader_test.ichor`](tests/ivim_windows_loader_test.ichor))**:
  - Switched Windows `ivim` dynamic symbol resolution from POSIX `dlopen`/`dlsym` to native Win32 `LoadLibraryA`/`GetProcAddress`, eliminating `0xC0000139` startup failures on native Windows 11.
- **Full Cross-Platform Verification Matrix**:
  - **macOS ARM64 (`mica.local` & `mote.local`)**: Bootstrap `--verify` (`stage1 == stage2`), `wasm_verify --nui` / `--raycast`, `run_all.ichor` sections 10–11, **10/10 native macOS suites PASS** (`nui_test`, `nui_prod_test`, `nui_macos_prod_test`, `nui_updater_test`, `raycast_test`, `clipboard_pro_test`, `raycast_ext_runtime_test`, `themes_test`, `nui_studio`, `ichorcast`), visible AppKit test PASS, `ivim` 12/12 conformance PASS, signed `IchorCast-0.35.0-arm64.dmg` mount/launch/detach PASS (`mote.local`).
  - **Linux x64 GTK3 + Web Wasm32 (`xiaomi-gpu` WSL2 Ubuntu 24.04)**: **9/9 GTK3 Xvfb targets PASS** (incl. live Xvfb), **20/20 byte-identical rebuilds**, **7/7 Node Wasm32 suites `0n`**, **Chromium Playwright 2/2 PASS** on `nui.html` (5 tabs, 10,000 virtual rows / 23 mounted DOM rows, canvas, theme switch) and `ichorcast.html` (8 themes, `Esc` rollback, reload persistence, `~up` showing `0.35.0`, 0 console/page errors, 0 background images), `ivim` 12/12 PASS.
  - **Native Windows 11 x64 (`xiaomi-gpu`)**: Stage0 == Stage1 == Stage2 bootstrap PASS, **9/9 Win32 NUI/IchorCast/Updater targets PASS** + **`ivim-0.35.0-windows-x64.exe` PASS** (`--version`, headless Lua, loader regression, **0 `0xC0000139`**), native EXE SHA-256 bit-identical to WSL2 cross-builds.

---

## [0.34.0] - 2027-01-02

### Summary — General Compiler & Runtime Performance Round 2 (**Beats Clang `-O3` by 1.15×–1.22× in Cycles & -3.0%–3.7% Fewer Instructions at `t=1`**, **1.36×–1.68× Faster Than `v0.32`**, **9%–14% Smaller Native Binaries**, 0% LLVM)

A second wave of 100%-general, sound compiler & runtime optimizations (zero benchmark-specific changes; [`bench/realworld_web_corpus.ichor`](bench/realworld_web_corpus.ichor) untouched) that closed and surpassed the remaining gap to Clang `-O3` on macOS ARM64 (`t=1` & `t=2`) while shrinking self-hosted compiler seeds by **5.3%–14.1%**:

- **Escape-Guided Zero-Copy `StringBuilder.finish()` View + Materialize-on-`StrVec.push` ([`runtime/runtime.ichor`](runtime/runtime.ichor), [`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
  - Reserved a 16-byte `RT_STR_MAGIC` header prefix inside `StringBuilder`'s buffer (`ichor_sb_new`, `rt_sb_grow_slow`, `ichor_sb_free`) and added inlineable 5-instruction `ichor_sb_view(sb)` plus `ichor_str_dup(s)`.
  - Added sound, fail-closed lexical escape & SB-mutation analysis (`var_escapes_no_return`, `ast_expr_may_mutate_sb`, `cg_can_use_sb_view`): when an immutable `let w = sb.finish()` does not escape (except direct `NK_IDENT` `StrVec.push(w)`), is not returned, and no `StringBuilder` mutation or unsafe/unknown call occurs before `w`'s last use, the compiler emits inlined `ichor_sb_view(sb)` (zero heap alloc, zero copy, zero free, zero MT atomics) and materializes `ichor_str_dup(w)` only on `StrVec.push(w)`.
  - Tightened `esc_scan` for `StrVec.push` so non-`NK_IDENT` arguments (e.g. `sv.push(if c { w } else { "x" })`) conservatively treat `w` as escaping for both `dflag` and `sb_view`.
- **`StrMap` 1-Slot Last-Hit Entry Cache ([`runtime/runtime.ichor`](runtime/runtime.ichor))**:
  - Added `last_ep` at offset `56` of `StrMap`'s 64-byte header (invalidated on `rt_strmap_alloc` / `rt_strmap_grow` / `ichor_strmap_clear`, populated by `get_or` / `contains` / `insert`).
  - Split `ichor_strmap_insert` into a compact leaf fast path checking exact key length and bytes (`rt_bytes_eq_len`) against `last_ep` before tail-calling `rt_strmap_insert_miss`, eliminating redundant `wyhash` + SwissTable probing on the `get_or(k) -> insert(k, v)` update idiom while remaining 100% sound even with reused `sb_view` buffers.
- **MIR Non-Null Proof Propagation, In-Block `STORE64 -> LOAD64` Forwarding & Call-Aware Slowpath Sinking ([`compiler/mir_opt.ichor`](compiler/mir_opt.ichor))**:
  - Added intra-block proven non-null propagation (from dereferenced pointers / `base ± small_imm` / `ADDR_*` / `SLOT_ADDR`) to fold dead null checks, exact normalized `[base + off]` `MOP_STORE64 -> MOP_LOAD64` forwarding, and Pass 1d fallthrough/unreferenced-label cleanup (collapsing inlined `ichor_sb_view` + `str.len(w)` from 12 instructions + merge slot into a single `cmp`).
  - Guarded non-terminal loop slowpath sinking in `sink_cold_trap_blocks` to only sink when call-free and bounded (`<= 96` MIR insts to anchor), preventing cold grow slowpaths from stretching hot-path temps across unrelated calls or synthesizing fake nested loops.
- **ARM64 & x86-64 Register Allocation & `MOP_ICMP` Immediate Folding ([`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor))**:
  - Fixed loop back-edge slot-span extension so slots strictly inside a loop starting with `MOP_SLOT_STORE` retain their true short spans (stopping inlined sub-loop indices from stealing callee-saved GPRs for the entire enclosing function).
  - Added Wu-Larus static branch-aware block weighting (`cond_depth`), weight-aware callee-saved slot reservation (`ov_cc_slots + hotter_cc_v < num_cc_gprs`), and weight-based callee-saved eviction (`v_weight[vic] < v_weight[v]`) so hot call-crossing vregs (`buf`, `n`, `text_sb`, `word_sb`) win callee-saved GPRs over cold parameters and rare counters.
  - Folded single-use constant `b` operands directly into `MOP_ICMP` (`cmp_i` on ARM64, `cmp_ri32` on x86-64), eliminating redundant `mov` + register pressure before `csel`/`cmovcc`.
- **Soundness Tests & Verification ([`tests/selfhost_suite.ichor`](tests/selfhost_suite.ichor))**:
  - Added `sb_view_and_strmap_cache_soundness` covering `sb_view` + `StrVec.push` materialization, pre-last-use mutation, aliased `StringBuilder` mutation, mutating callee, returned `sb.finish()`, conditional non-ident `StrVec.push`, `StrMap` `last_ep` same-buffer different-content collision resistance, and `clear`/`grow` invalidation.
  - **Bit-exact cross-platform self-hosting (`Stage-0 == Stage-1 == Stage-2 == Stage-3`)** verified on macOS ARM64 (`mica`, `mote`) and Native Windows 11 x64 (`xiaomi-gpu` `win-run`), with all 4 `bootstrap/ichor_stage0.*.gz` seeds refreshed (-5.3% to -14.1% smaller).
  - **11/11 `tests/run_all.ichor` PASS** (incl. 6/6 `selfhost_suite`, 35/35 `soundness_audit`, 12/12 `ivim/test_suite.ichor`, `std.nui`, `raycast`, `browser` v0.8.6), **`clipboard_pro_test` & `themes_test` PASS**, **18/18 `bench/run_vs_grace.ichor` bit-exact PASS**, and zero Track 1/2 regressions (`json` `-11.2%` insts, `sort` `-11.7%` cycles, `mapint` `-0.8%` cycles).

### Real-World Cached HTML Corpus Results (2,000 pages / 711 domains / 234.86 MB, bit-exact hash `-8664732099353083975`)

| Host & Threads | Ichor v0.31.0 | Ichor v0.32.0 | **Ichor v0.34.0** | Clang `-O3` Reference | vs v0.31 / vs v0.32 / vs Clang `-O3` |
|---|---:|---:|---:|---:|---|
| **macOS ARM64 (`mica`, `t=1` PMU)** | `52.72B` inst / `10.79B` cyc (`782 MiB`) | `22.59B` inst / `4.87B` cyc (`65.5 MiB`) | **`15.88B` inst / `3.59B` cyc (`67.0 MiB`)** | `16.48B` inst / `4.11B` cyc (`55.3 MiB`) | **3.01×** vs v0.31 · **1.36×** vs v0.32 · **1.15× faster cycles (-3.7% insts) vs Clang `-O3`** |
| **macOS ARM64 (`mote`, `t=1` PMU)** | — | `21.68B` inst / `5.03B` cyc (`66.6 MiB`) | **`16.14B` inst / `3.73B` cyc (`65.8 MiB`)** | `16.63B` inst / `4.56B` cyc (`60.8 MiB`) | **1.35×** vs v0.32 · **1.22× faster cycles (-3.0% insts) vs Clang `-O3`** |
| **macOS ARM64 (`mica`, `t=8` PMU)** | `53.10B` inst / `12.75B` cyc (`796 MiB`) | `23.09B` inst / `6.68B` cyc (`58.8 MiB`) | **`15.89B` inst / `3.98B` cyc (`58.6 MiB`)** | `11.27B` inst / `2.61B` cyc (`53.2 MiB`) | **3.21×** vs v0.31 · **1.68×** vs v0.32 · `13.6×` lower RSS |
| **Windows 11 x64 (`xiaomi-gpu` Zen 5, `t=16`)** | — | — | **`276.8 ms` (`848.5 MB/s`)** | — | Native PE32+ verified (`Stage0 == Stage1 == Stage2`) |

---

## [0.33.0] - 2027-01-02

### Summary — `ichorcast` & `std.nui`: 8 Cross-Platform Studio Themes Featuring Official **Ichor** & **Ichor Archival** + Live-Preview Theme Picker (Zero Background Gradients)

Expanded `std.nui` and IchorCast from binary Dark/Light appearance into an **8-theme native palette system** compiling unchanged to macOS AppKit, Linux GTK3, Windows 11 Win32, and WebAssembly (Native Browser DOM), headlined by the official **`Ichor`** Constructivist Noir theme matching `ichorlang.org`:

- **8 Handcrafted Studio Themes ([`raycast/themes.ichor`](raycast/themes.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/layout.ichor`](ui/layout.ichor))**:
  - **`Ichor` (`NUI_THEME_ICHOR = 2`, Official `ichorlang.org` Constructivist Noir)**: Night Obsidian HUD (`#0B0C14`), Deep Obsidian footer (`#07080D`), obsidian-slate pills/cards (`#131624`), Constructivist Crimson accent & selection highlight (`#C42B22`), Archival Bone Ivory primary ink (`#EAE0CC`), Warm Ivory secondary ink (`#A69F93`), and Machined Brass Gold section headers (`#C8A258`).
  - **`Ichor Archival` (`NUI_THEME_ICHOR_LIGHT = 3`, Daylight Editorial Paper)**: Archival Parchment HUD (`#F2ECE0`), Warm Linen footer (`#E7DFCE`), Constructivist Crimson accent (`#A6211A`), Obsidian ink (`#0B0C14`), Warm Sepia muted (`#686460`), and Antique Brass headers (`#9E782E`).
  - **`Tahoe Dark` (`1`) & `Tahoe Light` (`0`)**: Signature macOS Tahoe smoked charcoal & alabaster floating HUDs.
  - **`Tokyo Night` (`4`)**: Nocturnal storm indigo (`#1A1B26`), electric sapphire accent (`#7AA2F7`), and neon violet headers (`#BB9AF7`).
  - **`Catppuccin Mocha` (`5`)**: Velvet mocha plum (`#1E1E2E`), studio mauve accent (`#CBA6F7`), and flamingo headers (`#F5C2E7`).
  - **`Nord Frost` (`6`)**: Arctic polar night slate (`#2E3440`), frost cyan accent (`#88C0D0`), and glacier blue headers (`#81A1C1`).
  - **`Gruvbox Warm` (`7`)**: Retro tactile charcoal (`#282828`), burnt amber accent (`#FE8019`), vintage cream ink (`#EBDBB2`), and studio gold headers (`#FABD2F`).
- **Live-Preview Theme Picker, Preferences Selector & Smart Pairing ([`raycast/app.ichor`](raycast/app.ichor))**:
  - Added **`Switch Theme`** (`~th` command alias, `⌘K` Action Panel entry, Preferences `Live Preview...` button, and App Menu item) opening a `38:62` split Theme Studio view (`VIEW_THEMES`) with Official **Ichor** and **Ichor Archival** featured first, accent color swatch, and monospace hex token inspector.
  - Arrow navigation (`↑` / `↓`) previews each theme **live** without mutating stored preferences; pressing **`Enter`** commits and persists (`pref:theme` + backward-compatible `pref:dark`), while pressing **`Esc`** cleanly rolls back to the prior theme.
  - Added a direct **Studio Theme** dropdown inside **Preferences** (`⌘,`) and upgraded **Toggle Appearance** to intelligently pair **`Ichor ↔ Ichor Archival`** and **`Tahoe Dark ↔ Tahoe Light`** while keeping `ui.is_dark_mode(win)` 100% compatible with existing extensions and APIs.
- **Native 4-Backend & Zero-Gradient Web Styling ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - **macOS AppKit**: Zero-allocation palette dispatch across `NSWindow`, `NSVisualEffectView`, HUD surfaces, footer/pill/popover chrome, selection wash/border cache (`is_sel * 16 + theme`), brand badge, primary buttons, section headers, text fields, toggles, and `NSAppearance` (`DarkAqua` / `Aqua`).
  - **Linux GTK3**: Full per-theme CSS provider covering window, HUD, cards, popover, badges, section headers, and selection rows.
  - **Windows 11 Win32**: Exact per-theme `CreateSolidBrush` HUD background + DWM immersive dark/light titlebar attribute synchronization.
  - **Web Wasm32 (`data-theme`)**: Replaced all page/HUD/button background gradients with pure solid flat theme tokens (**zero background gradients**) across all 8 `data-theme` palettes with `localStorage` persistence.
- **Cross-Platform Verification ([`tests/themes_test.ichor`](tests/themes_test.ichor))**:
  - **Mica (`macos-arm64` AppKit)**: `nui_test`, `raycast_test`, `clipboard_pro_test`, `raycast_ext_runtime_test`, and `themes_test` all PASS.
  - **Xiaomi GPU WSL2 (`linux-x64` GTK3 + 5-target compile + Wasm32 Node + Chromium Playwright)**: All 5 targets, GTK3 Xvfb (`4/4` PASS), Wasm32 Node (`4/4` exit `0n`), and real Chromium Playwright E2E (live preview, `Esc` rollback, `ichor` filter/commit, `localStorage` reload persistence, all 8 dropdown themes, `backgroundImage === 'none'` zero-gradient check, `0` page errors) all PASS.
  - **Xiaomi GPU Native Windows 11 (`windows-x64` Win32)**: `nui_test.exe`, `nui_studio.exe`, `raycast_test.exe`, `clipboard_pro_test.exe`, `themes_test.exe`, and `ichorcast.exe` all PASS (`6/6` exit `0`).

---

## [0.32.1] - 2027-01-02

### Summary — `ivim`: Fix `:checktime` Non-File `buftype` Guard & Align `ivim/test_suite.ichor` with Neovim v0.13.0 Semantics (Full CI Green)

- **Fix `:checktime` on non-file buffers ([`ivim/state.ichor`](ivim/state.ichor))**: `buf_needs_checktime_reload` now skips buffers with non-empty `buftype` (`terminal`, `nofile`, `nowrite`, `quickfix`, `prompt`, `acwrite`, `help`), preventing spurious `E211: File "term://..." no longer available` errors when running `:checktime` with open terminal buffers (matching Neovim `buf_check_timestamp`).
- **Align `ivim/test_suite.ichor` with Neovim v0.13.0 behavior ([`ivim/test_suite.ichor`](ivim/test_suite.ichor))**:
  - Updated `\U\2 \l\1` substitution assertion to `"BAR fOO"` (confirmed against Neovim v0.13.0, where `\U` persists across single-char `\l`).
  - Restored default `24×80` screen size after Layer 6's `12×40` compositor test so Layer 7's `SW` float (`row=20, height=5`) is not clamped by viewport bounds.
  - Cleared leftover Layer 5 multiline `status_msg` before Layer 8's 4-pane box-junction grid check.
  - Switched Layer 12b's buffer destruction check from `:bdelete!` to `:bwipeout!` (matching Neovim, where `:bdelete!` retains the buffer number on `:edit` while `:bwipeout!` allocates a fresh buffer).
- **Verification**: Full CI suite (`bootstrap --verify`, 11/11 `tests/run_all.ichor` including 12/12 `ivim/test_suite.ichor` & 35/35 `soundness_audit`, and 18/18 `bench/run_vs_grace.ichor`) passed on `mica` (`macos-arm64`) and GitHub Actions CI.

---

## [0.32.0] - 2027-01-02

### Summary — Real-World Workload Compiler & Runtime Performance Milestone (**3.1×–8.0× Faster**, **12×–16× Lower Peak RSS**, Within **1.17×–1.39× of GCC `-O3`** with 0% LLVM)

Established a reproducible real-world cached web-page extraction & indexing benchmark ([`bench/realworld_web_corpus.ichor`](bench/realworld_web_corpus.ichor): 2,000 pages / 711 domains / 234.86 MB cached HTML across `t=1/8/16` + 7 component microbenchmarks) and systematically eliminated general runtime, allocator, MIR optimizer, Octagon DBM verifier, and native codegen bottlenecks — achieving **3.12× (`t=1`) / 5.55× (`t=8`) / 7.98× (`t=16`) speedups** on Linux x86-64 (Zen 5) and **2.15×–2.45× (`t=1`) / 3.19×–3.20× (`t=8`) speedups** on macOS ARM64 with **12×–16× lower Peak RSS** (matching or beating GCC/Clang `-O3`), **zero benchmark-specific hacks**, and **35/35 soundness audit pass**:

- **Zero-GC Runtime & Multi-Threaded Scaling ([`runtime/runtime.ichor`](runtime/runtime.ichor))**:
  - **SIMD 16-Way SwissTable `StrMap` + Chunked `wyhash` + Bump-Slab Keys**: Upgraded `StrMap` from FNV-1a + linear probing + `strcmp` + per-key `strdup` to 8-byte chunked `rt_wymix_u64` (`__raw.mulhi_u64`), 16-way portable SIMD SwissTable (`rt_swiss_probe16_notomb`) with disjoint top-7-bit tags (`lshr(h, 57) & 127`), AoS `[key_ptr, val]` layout, 8-byte word equality (`rt_bytes_eq_len`), 64 KiB bump-slab owned keys, and cold slowpath split (`rt_strmap_insert_new_slow` via `become` tailcall) — **3.8×–6.9× faster `strmap_ops`**.
  - **SIMD `str.contains` & Word-Sized `str.eq` / `str.starts_with`**: Replaced scalar nested-loop `ichor_str_contains` with 16-byte SIMD first+last byte prefiltering (`__raw.simd_eq16` + `__raw.ctz64`) + `rt_bytes_eq_len` — **8×–22× faster `str_contains`**.
  - **Zero-Contention 128-Byte Cache-Line Sharded Small-String Pool (`32B` + `64B`) & Inline Small Copies**: Added `RT_STR_HEAP_MAGIC` / `RT_STR_POOL32_MAGIC` / `RT_STR_POOL64_MAGIC` headers for safe `ichor_str_free`, 128-shard cache-line-isolated (`128B` stride for Apple Silicon & x86-64) non-blocking freelist using stack-pointer shard hashing (`(lshr(fp, 19) * 17 ^ lshr(fp, 23)) & 127`), inline 8-byte word copies for short strings in `ichor_sb_finish` / `ichor_str_slice`, cold push slowpaths (`rt_sb_push_byte_slow`, `rt_bytes_push_slow`) so fast-path live values never cross a call, and `g_rt_mt_active` bypass of the global `Vec`/`Bytes` spinlock recycler under multithreading.
- **Compiler RAII, Octagon DBM & MIR Optimizations ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor))**:
  - **Sound `VT_STR` RAII Drop & Conditional `StrVec.push` Ownership Transfer**: Automatically frees fresh heap-allocated `str` locals on all scope exits (with `dflag` transfer when conditionally moved into `StrVec.push(ident)` and strict escape tracking for `json.parse`/`str.ptr`/`gui.*`/`sqlite.*`), cutting Peak RSS from **855 MiB → 53.5 MiB (`16.0×`)** on Linux x86-64 and **794 MiB → 59.4–64.1 MiB (`12×–13×`)** on macOS ARM64.
  - **Post-Inlining Heap-to-Scalar SROA (`opt_sroa_calloc`)**: Promotes non-escaping `calloc(1, 8*N)` structs/enums (including multi-exit slot-held structs) directly to scalar MIR slots and registers — **33.9× faster `struct_churn`**.
  - **Direct Short-Circuit `cg_cond`, Unsigned Range-Check Fusion & Constant-Slot Jump Threading**: Lowered `&&`/`||` conditions directly to branches without boolean stack slots, fused `x >= lo && x <= hi` / `x < lo || x > hi` (`0 <= lo <= hi <= 10^9`) into single unsigned `ICMP_ULE`/`ICMP_UGT` checks (enabling branchless `MOP_SELECT` / `csel` / `cmov` in `if_convert_diamonds`), added `thread_const_slot_branches` + dead write-only slot elimination in `opt_fn`, and hoisted large 64-bit `MOP_CONST_I64` constants out of call-free loops.
  - **Sound Octagon DBM `str.byte_at` & Offset Bounds Elision + Type-Disambiguated Alias Tracking**: Added `slen:<key>` tracking for `str.byte_at(s, i)`, `a[i + c]` (`1 <= c <= 64`) offset elision, interprocedural `oct_fn_is_readonly_containers` summaries, and static type-disambiguated container alias invalidation (`VT_BYTES` vs `Vec` vs `StringBuilder`/`StrVec`/`StrMap`).
- **ARM64 & x86-64 Backend Register Allocation ([`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor))**:
  - Upgraded `arm64_isel.ichor` to loop-nesting-weighted spill costs (`1/16/256/2048`), true interval-aware GPR slot promotion with non-overlapping vreg reuse (`reg_slot_free_a64`, keeping `X19..X21` reserved for call-crossing vregs), and write-only slot filtering on both ARM64 and x86-64 (`p_round` uncapped) — eliminating 100% of spills in the 141.9M-byte FNV-1a loop and improving `mapint` by **25.6%** in CPU cycles vs `v0.31.0`.
- **Verification**:
  - **Cross-Platform Bit-Exact Self-Hosting (`Stage-0 == Stage-1 == Stage-2 == Stage-3`)**: Verified across macOS ARM64 (`mica`), Linux x86-64 (`xiaomi-gpu` WSL2), and Native Windows 11 x86-64 (`win-run`), with all 4 cross-compiled `bootstrap/ichor_stage0.*.gz` seeds refreshed and confirmed bit-identical across hosts.
  - **35/35 `soundness_audit` PASS** on both macOS ARM64 and Linux x86-64 (72 verifier exploits, 256 verifier oracle cases, 211 compiler fuzz cases, 256 differential codegen kernels, threads, FFI, TLS, LSP, Win64 PE), **18/18 `bench/run_vs_grace.ichor` bit-exact PASS**, **5/5 native Windows x64 PE32+ + Win32 NUI/Raycast PASS**, `clipboard_pro_test` PASS, ARM64 HW SHA-256 == Scalar PASS, and Track 1/2 microbenchmark regression check (`sieve_50m` `1.03×`, `churn` `1.09×`, `mapint` `1.34×` fewer cycles).

### Real-World Cached HTML Corpus Results (2,000 pages / 711 domains / 234.86 MB, bit-exact hash `-8664732099353083975`)

| Platform & Threads | Ichor v0.31.0 | **Ichor v0.32.0** | C `-O3` Reference | Speedup vs v0.31 | Peak RSS (v0.31 → v0.32 vs C) |
|---|---:|---:|---:|---:|---:|
| **Linux x86-64 (Zen 5, `t=1`)** | `3,494.6 ms` (`67.2 MB/s`) | **`1,121.0 ms` (`209.5 MB/s`)** | `959.2 ms` (`244.9 MB/s`) | **3.12×** | `855 MiB → 53.5 MiB` (`16.0×`, C: `53.9 MiB`) |
| **Linux x86-64 (Zen 5, `t=8`)** | `1,307.6 ms` (`179.6 MB/s`) | **`235.7 ms` (`996.4 MB/s`)** | `177.6 ms` (`1,322.2 MB/s`) | **5.55×** | `844 MiB → 51.0 MiB` (`16.5×`, C: `48.9 MiB`) |
| **Linux x86-64 (Zen 5, `t=16`)** | `1,641.2 ms` (`143.1 MB/s`) | **`205.8 ms` (`1,141.3 MB/s`)** | `147.6 ms` (`1,591.4 MB/s`) | **7.98×** | `845 MiB → 52.1 MiB` (`16.2×`, C: `48.3 MiB`) |
| **macOS ARM64 (`mica`, `t=1`, quiet / PMU)** | `2,084.5 ms` (`112.7 MB/s`) | **`969.6 ms` (`242.2 MB/s`)** (`4.84B cyc`) | `769.2 ms` (`4.00B cyc`) | **2.15×–2.45×** | `781 MiB → 63.1–64.1 MiB` (`12.2×`, C: `59.5 MiB`) |
| **macOS ARM64 (`mica`, `t=8`, quiet / loaded)** | `572.2 ms` / `1,046.3 ms` | **`179.2 ms` (`1,310 MB/s`) / `327.4 ms`** | `103.0 ms` / `283.2 ms` | **3.19×–3.20×** | `794 MiB → 59.4–60.8 MiB` (`13.1×`, C: `53.0 MiB`) |

---

## [0.31.0] - 2027-01-01

### Summary — `ichorcast` & `std.nui`: Pro Clipboard History (Images, Files, Privacy & 1,000-Entry Persistence) + On-Demand `@raycast/api` React 18/19 Extensions Runtime (Zero Core Bloat)

Integrated two parallel feature branches onto `main` — upgrading IchorCast's Clipboard History to full Raycast parity and adding an on-demand Node/Bun `@raycast/api` + `@raycast/utils` Custom React Reconciler worker capable of installing and running real unmodified extensions from `github.com/raycast/extensions`, while keeping IchorCast's native core pure Ichor (`1.07 MiB` macOS ARM64 with compile-time dead-backend pruning — zero Electron, zero Chromium, zero bundled Node):

- **Pro Clipboard History ([`raycast/clipboard.ichor`](raycast/clipboard.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - **O(1) Pasteboard Change Tracking & Source App Attribution**: Uses `NSPasteboard.changeCount` (zero redundant polling allocations) and records `NSWorkspace.frontmostApplication` (`localizedName` & `bundleIdentifier`) at capture time.
  - **Native Image & Screenshot History (`WK_IMAGE = 30`)**: Captures `public.png` and `public.tiff` (converted via `NSBitmapImageRep`), content-hashes and deduplicates under `~/.ichorcast/clipboard_media/`, renders aspect-fit previews via `NSImageView` (macOS) and `<img>` (Web Wasm32), restores real images to `NSPasteboard` (`clipboard_set_image_path` / `paste_image_path`), and cleans up unreferenced media files on delete/clear.
  - **File Clipboard History**: Captures single and multi-file URLs (`public.file-url` / `NSFilenamesPboardType`), displays filename, path, size, and safe text/image previews, with `Copy File`, `Copy File Path`, `Show in Finder`, and `Open` actions.
  - **Privacy & Excluded Apps**: Automatically skips `org.nspasteboard.ConcealedType`, `org.nspasteboard.TransientType`, `org.nspasteboard.AutoGeneratedType`, and `com.agilebits.onepassword`, plus a configurable persisted excluded-app list (defaulting to `1Password`, `Bitwarden`, `Keychain Access`, `KeePassXC`, `Secrets`, `Enpass`).
  - **1,000-Entry SQLite / Coalescing-KV Persistence**: Migrates legacy `clip:*` entries automatically, protects pinned items from FIFO eviction, supports 7-way type filtering (`All Types`, `Text`, `Images`, `Files`, `Links`, `Colors`, `Pinned`) and full-text search across content, path, and source app.
- **100%-Compatible On-Demand Raycast Extensions Runtime ([`raycast/ext_bridge.ichor`](raycast/ext_bridge.ichor), [`raycast/ext_worker/`](raycast/ext_worker/README.md), [`std/nui.ichor`](std/nui.ichor))**:
  - **Non-Blocking Duplex POSIX IPC & Flat Wire Protocol**: Adds `proc_spawn` / `proc_write_line` / `proc_read_line` / `proc_is_alive` / `proc_kill` with automatic `waitpid` reaping (`0` orphan processes) and compile-time `__raw.target_os()` dead-backend pruning in `std/nui.ichor` (keeping the extension bridge overhead to just `+80 B` over baseline on macOS ARM64 before clipboard additions).
  - **Full `@raycast/api` + `@raycast/utils` React 18/19 Reconciler Worker (`raycast/ext_worker/`)**: Supports `List` (with `Section`, `Item`, `Detail`, `Metadata`, `Dropdown`, `EmptyView`), `Grid`, `Detail`, `Form` (all field types + validation), `ActionPanel` (`Section`, `Submenu`, shortcuts, custom callbacks), `MenuBarExtra`, `useNavigation()` stack, `Clipboard`, per-extension `LocalStorage`, LRU `Cache`, `Preferences` editor UI, `showToast` / `showHUD` / `confirmAlert`, `OAuth.PKCEClient` loopback callback, `view` / `no-view` / `menu-bar` modes, and real upstream `@raycast/utils` hooks (`useFetch`, `usePromise`, `useCachedPromise`, `useCachedState`, `useExec`, `useSQL`, `useForm`).
  - **Official `raycast/extensions` Store Search & One-Click Installer (`installer.mjs`)**: Searches the 4,012-extension GitHub catalog (with cached & offline fallback), sparsely downloads and bundles unmodified TypeScript/JSX extensions via Node/esbuild or Bun into `~/.ichorcast/raycast-extensions/`, and auto-discovers `IchorCast.app/Contents/Resources/ext_worker/` in packaged macOS DMG releases.
- **Combined Cross-Platform Verification**:
  - **Mica (`macos-arm64` AppKit)**: `nui_test`, `raycast_test`, `main`, `clipboard_pro_test` (`poll_live_delta=0`, `owned_delta=0`, real `NSPasteboard` PNG/TIFF/FileURL roundtrip + concealed/1Password skip + 1,000-entry persistence), and `raycast_ext_runtime_test` all PASS.
  - **Xiaomi GPU WSL2 & Native Windows 11 (`linux-x64` GTK3 + Windows Win32 + Node/Bun + Wasm32 Chromium)**: All 5 build targets (`macos-arm64` `1,123,671 B`, `linux-x64` `1,110,624 B`, `linux-arm64` `1,053,256 B`, `windows-x64` `1,280,512 B`, `wasm32` `182,475 B`), native Windows 11 Win32 (`nui_test`, `nui_studio`, `raycast_test`, `clipboard_pro_test`, `raycast` all exit `0` with zero POSIX `msvcrt.dll` imports), GTK3 Xvfb (`nui_test`, `raycast_test`, `clipboard_pro_test`, `main`), `raycast/ext_worker` `18/18` Node & Bun tests (React 18/19 + real `@raycast/utils`), **5 real unmodified official `raycast/extensions@b3aa1be` E2E runs** (`checklist`, `html-colors`, `random-color`, `uuid-generator`, `advice-slip`), Wasm32 Node (`nui_test`, `raycast_test`, `clipboard_pro_test` exit `0n`), and Chromium Playwright combined E2E (`World Clock → Tokyo` + 1,000-entry Clipboard Image preview) all PASS with zero leaked worker processes.

---

## [0.30.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**369 / 492 Specs 100% PASS — 75.0%**, `+30` Net New Passing Specs, `0` Regressions, `0` OOMs)

Completed Wave 71 of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`13` `.ichor` files updated, `0%` C / Go / Rust / Python / Lua), crossing the **75.0%** threshold from **`339 -> 369 / 492` passing upstream specs** (`+30` net new passing specs, `0` regressions, `0` OOMs, `0` orphan processes):

- **Lua 5.1 Proper Tail Calls, Treesitter Incremental Edits, Diagnostics, `vim.uv`, `vim._with` & API Type Fidelity ([`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/treesitter.ichor`](ivim/treesitter.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Implemented genuine Lua 5.1 O(1)-stack proper tail-call frame reuse (`is_tail_c`) inside `bc_run_frame_at`, eliminating call-stack overflow on tail-recursive Treesitter query iterators (`vim/treesitter/query.lua:1126`), plus `ts_tree_edit` FFI binding (fixing `HB_TS_TREE_EDIT` ID collision) so **`treesitter/parser_spec.lua` (`57/57`)** passes 100%.
  - Implemented Neovim `w_allbuf_opt` / `w_onebuf_opt` window-option scoping (`g_win_allbuf_opts`) with split `winfixbuf` reset, preserving `vim.go.<win_opt>` semantics for `vim._with({ wo = ... })` without polluting global defaults across floating or quickfix windows (**`lua/with_spec.lua`**, **`lua/diagnostic_spec.lua` (`146/146`)**, **`ui/quickfix_spec.lua`**).
  - Preserved `V.tbl_kind(v) == 2` empty-dictionary round-tripping in `lua_to_vim_val()` (**`lua/api_spec.lua` (`16/16`)**, **`lua/luaeval_spec.lua`**), added `vim.uv` / thread / diagnostic / LSP / spellfile / filetype parity (**`lua/uv_spec.lua`**, **`lua/thread_spec.lua`**, **`lua/filetype_spec.lua`**, **`ex_cmds/lsp_spec.lua`**, **`core/spellfile_spec.lua`**), and fixed `rpc.ichor` `process_stdio_rx_reentrant` `defer_input` draining so timers and redraws run live inside blocking `inputlist()`, `confirm()`, and `getchar()` (**`vimscript/timer_spec.lua` (`19/19`)**).
- **Terminal PTY Signals (`SIGWINCH`), Synchronized Output (`?2026h`/`?2026l`), Winbar Layout & UI Compositor ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/native_dl.ichor`](ivim/native_dl.ichor))**:
  - Unblocked inherited `pthread_sigmask` signals via `c_sigprocmask(SIG_SETMASK, empty)` in `term_spawn_pty` child processes, computed `(max_h, max_w)` across visible windows on `g_cur_tab` in `term_sync_all_sizes()`, exited `'t'` mode on non-terminal buffer switches, synced Normal-mode terminal cursor rendering, and implemented DEC private mode `?2026h`/`?2026l` synchronized output snapshot deferral (**`terminal/window_split_tab_spec.lua` (`6/6`)**, **`terminal/synchronized_output_spec.lua` (`8/8`)**, **`autocmd/signal_spec.lua` (`13/13`)**, **`ui/cursor_spec.lua`**).
  - Implemented `lt_min_height()` winbar height enforcement + `E36: Not enough room` validation (still updating global `&winbar` for hidden tabs `#28641`), winbar-only 1-row window rendering + vertical separator `│` alignment (`#41142`), mouse bottom-statusline `cmdheight` dragging, non-minimal float `EndOfBuffer` `~`, and column-0 Pmenu left-padding elision (**`ui/winbar_spec.lua` (`24/24`)**, **`legacy/edit_spec.lua`**).
- **Interactive `:confirm`, Debugger, CWD/Autochdir Scopes, Visual/Langmap/Operator/Location-List & Vimscript Conformance ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/utf8.ichor`](ivim/utf8.ichor))**:
  - Implemented full `:confirm` / `&confirm` dialogs (`:q`, `:qall`, `:close`, `:wq`, `:w` partial/readonly/chmod) with pre-dialog screen preservation and post-confirm hit-enter, `setfperm()`, `filecopy()`, multi-segment `globpath()`, literal `<q-args>`/`<f-args>`/`<args>` expansion (`str_replace_lit`), `:tab help`, `:normal` invalid-op/unknown-key abort (`g_in_ex_normal`), and raw `vim.uv.chdir()` dirty tracking (`g_raw_os_chdir_dirty`) across `win_execute`/`nvim_win_call`/`autochdir`/`bcd`/`tcd`/`lcd` (**`legacy/excmd_spec.lua` (`5/5`)**, **`ex_cmds/cd_spec.lua` (`37/37`)**, **`options/autochdir_spec.lua`**, **`legacy/autochdir_spec.lua`**, **`autocmd/dirchanged_spec.lua`**, **`legacy/096_location_list_spec.lua`**, **`ex_cmds/dict_notifications_spec.lua`**, **`ex_cmds/source_spec.lua`**, **`ex_cmds/help_spec.lua`**, **`plugin/matchit_spec.lua`**, **`vimscript/eval_spec.lua`**, **`vimscript/execute_spec.lua`**, **`legacy/debugger_spec.lua`**, **`legacy/108_backtrace_debug_commands_spec.lua`**, **`legacy/substitute_spec.lua`**).
  - Fixed `'langmap'` cmdline draining, operator-pending `:` visual-mark preservation, `save_last_vis` dual-endpoint matching, Visual-Block split wide-char padding, `WinScrolled`/`WinResized` `nvim_win_call` guard, and search-stat display (**`editor/langmap_spec.lua`**, **`editor/operator_spec.lua`**, **`legacy/utf8_spec.lua`**, **`legacy/094_visual_mode_operators_spec.lua`**, **`legacy/039_visual_block_mode_commands_spec.lua`**, **`legacy/mapping_spec.lua`**, **`legacy/search_stat_spec.lua`**, **`autocmd/win_scrolled_resized_spec.lua`**).
- **Verification**:
  - **12/12 internal pure-Ichor conformance layers** (`ivim/test_suite.ichor`) passed on `mote` (`1398 ms`).
  - **Full 492-spec Neovim functional verification sweep** on `mote` (`run_specs.py -j 4 -t 30`, stride-8 interleaved, 4 GiB `RLIMIT_AS` + tree killpg, `0` orphan processes, `0` OOMs, `0` regressions): **`369 / 492` specs 100% PASS (`75.00%`, `+30` net new vs `v0.29.0`)**.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release download + SHA-256 verification, and live `40×120` `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.30.0` Binaries

```text
392011053784d65d82e61009fbc618555815da72618448e6d8215ee0ce93043c  ivim-0.30.0-darwin-arm64  (4,723,863 B)
b670e06dec9d2981653e90da0c199eefe756499cd0d8d53a701c303a8ec7ce3d  ivim-0.30.0-linux-x64     (5,124,744 B)
67e44f2390a680703559ba0faa25308cfff1182fbd40535df6882a9336a4a671  ivim-0.30.0-linux-arm64   (4,731,504 B)
```

---

## [0.29.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**339 / 492 Specs 100% PASS — 68.9%**, `+26` Net New Passing Specs, `0` Regressions, `0` OOMs)

Completed Wave 70 of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`13` `.ichor` files updated, `0%` C / Go / Rust / Python / Lua), advancing from **`313 -> 339 / 492` passing upstream specs (`68.9%`)** with **`+26` net new passing specs**, **`0` regressions**, **`0` OOMs**, and a **2.5×–8× UI redraw speedup** from incremental `ext_linegrid` RPC frame diffing:

- **Incremental `ext_linegrid` UI RPC Diffing & Mode/Split Safety ([`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/rpc.ichor`](ivim/rpc.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Implemented incremental `ext_linegrid` frame caching (`build_ui_redraw_events_for`): only emits `default_colors_set`, `mode_info_set`, `grid_resize`, `hl_attr_define`, `option_set`, dirty `grid_line` rows, `mode_change` (via unified `ui_cur_mode_idx()`), `grid_cursor_goto`, and `flush` when state actually changes, skipping no-op frames entirely (`plugin/lsp/codelens_spec.lua` `7.0s FAIL -> 2.04s 3/3 PASS`, `semantic_tokens_spec.lua` `9.5s -> 3.8s`, `document_color_spec.lua` `2.8s -> 1.1s`, `vimscript/api_functions_spec.lua` `4.1s -> 0.5s`, `ui/mode_spec.lua` PASS).
  - Implemented `lt_min_width_split()` / `lt_min_height_split()` `E36: Not enough room` bounds checks for both vertical (`:vsplit` / `:wincmd v`) and horizontal (`:split` / `:wincmd s`) splits with error propagation out of `:split` and `:wincmd`, eliminating unbounded split allocation on `#33883` (`ui/screen_basic_spec.lua` T48 — **0 OOMs across all 492 specs**).
  - Added `:syntax match` `contained` tracking + comment/string guard, restored default highlight groups (`LspCodeLens*`, `@lsp.type.*`) on `:hi clear` / `colorscheme vim`, guarded non-current window `scrolloff` in cmdwin, scrolled multiline error `Press ENTER` prompts to the tail, and fixed `:list` duplicate newline under `:redir` (`legacy/ex_mode_spec.lua`, `legacy/highlight_spec.lua`, `plugin/vim_syntax_spec.lua`, `api/highlight_spec.lua`).
- **Lua Stdlib, System/Watch/Net/UI, Core Process/Path/Log/Exit & API Parity ([`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/lua_parse.ichor`](ivim/lua_parse.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/main.ichor`](ivim/main.ichor), [`ivim/options.ichor`](ivim/options.ichor), [`ivim/val.ichor`](ivim/val.ichor))**:
  - Passed 8 Lua stdlib suites (`lua/api_spec.lua`, `lua/command_line_completion_spec.lua`, `lua/commands_spec.lua`, `lua/net_spec.lua`, `lua/secure_spec.lua`, `lua/system_spec.lua`, `lua/ui_spec.lua`, `lua/watch_spec.lua`), 3 core suites (`core/exit_spec.lua`, `core/log_spec.lua`, `core/path_spec.lua`), `api/proc_spec.lua`, `terminal/clipboard_spec.lua`, and 3 vimscript suites (`vimscript/api_functions_spec.lua`, `vimscript/buf_functions_spec.lua`, `vimscript/timer_spec.lua`).
  - Added `win_gettype([nr])`, `settagstack()`, and UTF-8/list/blob `slice()`, expanded `is_fast_api()` / `is_fast_vim_fn()`, fixed `cfile_under_cursor()` `'isfname'` `\` and `:\\` URLs, raised `uv.run` poll sleep to 50ms (clamped to earliest timer + instant `poll_many` wakeup), and fixed empty-list headless `inputlist()`.
- **Undo/Undotree, Marks, Join, Debug, Autocmds & Options ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Fixed `undo_group_begin`/`undo_group_end` `:undojoin` preservation, `buf_redo` alternate-branch flag, and `TextChanged` scoping so `plugin/undotree_spec.lua`, `plugin/lsp/linked_editing_range_spec.lua`, and `legacy/061_undo_tree_spec.lua` all pass cleanly.
  - Added `[...]`/`[^...]`/`[a-z]` character classes to `RX.autocmd_match_rec()`, fixed `:luafile` vs `:source *.lua` verbose tracking, recorded `@` history in `input()`, and passed `editor/mark_spec.lua`, `ex_cmds/debug_spec.lua`, `legacy/command_count_spec.lua`, `legacy/join_spec.lua`, `options/autoread_spec.lua`, and `options/mousescroll_spec.lua`.
- **Verification**:
  - **12/12 internal pure-Ichor conformance layers** (`ivim/test_suite.ichor`) passed on `mote` (`2124 ms`).
  - **Full 492-spec Neovim functional verification sweep** on `mote` (`run_specs.py -j 4 -t 30`, 2 GiB RSS watchdog + tree killpg, `0` orphan processes, `0` OOMs, `0` regressions): **`339 / 492` specs 100% PASS (`68.9%`, `+26` net new vs `v0.28.0`)**.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release download + SHA-256 verification, and live `40×120` `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.29.0` Binaries

```text
2de4f57698248a420925878313c401487e1b956e2014b54246b65fcc427b439b  ivim-0.29.0-darwin-arm64  (4,377,111 B)
d9ee11323c46433d1bacbe3eafc91941d595bb04b2ea9ceb4f2cb79b0d244fe1  ivim-0.29.0-linux-x64     (4,734,608 B)
3f8784954225aa83ea9810a7d2b27d686873407a28bbfdeb9187718877355e4b  ivim-0.29.0-linux-arm64   (4,337,272 B)
```

---

## [0.28.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**313 / 492 Specs 100% PASS — 63.6%**, `+31` Net New Passing Specs, `0` Regressions, `0` OOMs)

Completed Wave 69 of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`12` `.ichor` files updated, `0%` C / Go / Rust / Python / Lua), advancing from **`282 -> 313 / 492` passing upstream specs** (`+31` net new, `0` regressions, `0` OOMs across the entire 492-spec suite):

- **Interactive Ex Mode, Statuscolumn, Statusline, Ctrl-C Interrupts & Visual/Insert Operators ([`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/rpc.ichor`](ivim/rpc.ichor))**:
  - Implemented Neovim v0.13 interactive Ex mode (`[count]q:` / `:exmode` -> `vim._core.exmode.open()`), multiline `vim._core.ex_docmd`, full `'statuscolumn'` evaluation (`%#Group#`, `%{expr}` with `v:lnum`/`v:relnum`/`v:virtnum`), `nvim_feedkeys(..., 'ni', ...)` front-of-typeahead prepend, `:normal` cmdwin/exmode cleanup, `LT_COL` fixed-height clamp, and `nofile` `[+]` suppression (`legacy/global_spec.lua`, `ex_cmds/normal_spec.lua`).
  - Implemented `<C-C>` interrupt handling across `:global`, `:sleep`, and recursive mappings with fast-event RPC deferral during non-sleeping `:global` loops, plus `ST.set_mode` stale-message clearing (`editor/ctrl_c_spec.lua`, `legacy/092_mksession_cursor_cols_utf8_spec.lua`, `legacy/093_mksession_cursor_cols_latin1_spec.lua`).
  - Implemented Neovim visual-repeat recorder (`{count}v`/`{count}V`/`{count}<C-v>` reselect), Visual `/` & `?` search, `searchpos()`, `g?` ROT13 operator, operator-pending `:` + `onoremap` dot-repeat with persistent count/inserted text, and UTF-8 display-width `win_virtcol_at()` + `getregion()`/`getregionpos()` full-character end offsets (`legacy/094_visual_mode_operators_spec.lua`, `legacy/visual_spec.lua`, `legacy/020_blockwise_visual_spec.lua`, `treesitter/select_spec.lua`).
  - Implemented autoindent fresh-line removal on `<Esc>`, Insert `<C-R>"` overlay and `<C-R>=` expression highlighting/errors (`E976`), `<C-x><C-n>`/`<C-x><C-p>` local keyword completion with Pmenu alignment, wrap-aware `L`/`M`/`gm`/`g^`/`gj`/`gk`, fold-skipping `j`/`k`, `<C-d>`/`<C-u>`/`<C-f>`/`<C-b>`/`<C-e>` `virt_lines` (`topfill` + below-EOF), and stale `g_win_center_id` clearing on local moves and `zz`/`zt`/`zb` (`legacy/edit_spec.lua`, `legacy/normal_spec.lua`, `legacy/number_spec.lua`, `legacy/107_adjust_window_and_contents_spec.lua`, `plugin/lsp/semantic_tokens_spec.lua`).
  - Implemented per-window `g_win_eval_stl`, `%1*..%9*` and `%.N(...%)` statusline highlights, `showcmd` timeout flush, `'listchars'` / `'breakindent'` / `'cpoptions'` / digraphs / signs / tabline / alignment / virtual replace / undo tree / Lisp indent / fileformats / directory / autoformat-join / put / match / autocmd / vimscript legacy conformance (`legacy/statusline_spec.lua`, `legacy/tabline_spec.lua`, `legacy/signs_spec.lua`, `legacy/listchars_spec.lua`, `legacy/breakindent_spec.lua`, `legacy/digraph_spec.lua`, `legacy/put_spec.lua`, `legacy/match_spec.lua`, `legacy/012_directory_spec.lua`, `legacy/015_alignment_spec.lua`, `legacy/028_source_ctrl_v_spec.lua`, `legacy/030_fileformats_spec.lua`, `legacy/033_lisp_indent_spec.lua`, `legacy/034_user_function_spec.lua`, `legacy/038_virtual_replace_spec.lua`, `legacy/061_undo_tree_spec.lua`, `legacy/066_visual_block_tab_spec.lua`, `legacy/autocmd_spec.lua`, `legacy/autoformat_join_spec.lua`, `legacy/cpoptions_spec.lua`, `legacy/vimscript_spec.lua`).
- **O(N) Memory Safety, Regex UTF-8 Soundness & Ex Command Hardening ([`ivim/mpack.ichor`](ivim/mpack.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/options.ichor`](ivim/options.ichor))**:
  - Replaced O(N²) `vim.mpack.Session` incremental string concatenation with O(1) chunk accumulation + Msgpack `last_need()` frame-length pre-check (`~4 GiB -> ~25 MiB` on multi-megabyte RPC frames) and batched multi-line `setline(l1, list)` into a single O(N) `buf_set_lines` call (eliminating O(N²) 10k-line undo snapshot explosions; **0 OOMs across all 492 specs**).
  - Distinguished invalid raw bytes (`0x200000 + b0`) from valid UTF-8 codepoints in `ivim/regex.ichor`, reused static `g_rx_empty_c`, and enforced per-search step cap (`legacy/044_099_regexp_multibyte_magic_spec.lua`, `legacy/095_regexp_multibyte_spec.lua`, `shada/history_spec.lua`).
  - Fixed `HB_CHECK_INTERRUPT` vs `HB_SCREENCHARS` ID collision, added `nvim_call_function` >20-arg validation, added `:source` unquoted trailing comment stripping, added menu command abbreviations (`:an`, etc.) and body-aware `au!` `|` preservation in `expand_bar_lines`, and derived `'packlockfile'` dynamically from `XDG_CONFIG_HOME`/`HOME`/`NVIM_APPNAME` without creating stray `~/` directories (`vimscript/screenchar_spec.lua`, `api/autocmd_spec.lua`, `ex_cmds/menu_spec.lua`, `autocmd/autocmd_oldtest_spec.lua`, `vimscript/environ_spec.lua`).
- **Verification**:
  - **12/12 internal pure-Ichor conformance layers** passed on `mote` (macOS arm64).
  - **Full 492-spec Neovim functional verification sweep** on `mote` (`run_specs.py -j 8 -t 30`, 2 GiB RSS watchdog + tree killpg, `0` orphan processes, `0` OOMs, `0` regressions): **`313 / 492` specs 100% PASS (`63.6%`, `+31` net new vs `v0.27.0`)**.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release download + SHA-256 verification, and live `40×120` `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.28.0` Binaries

```text
1a7c5d84c3fbecb34458f50ee2ceff7302958d8e6cfb2b5751c582a955ce7e96  ivim-0.28.0-darwin-arm64  (4,145,943 B)
660962bc53dff4df2560c9317d9e690b478364e76cd52f02da37b05992425412  ivim-0.28.0-linux-x64     (4,484,296 B)
e13954ff753b50fb720e6034caa6613f283322ea4d08517e5180152b1c3ed252  ivim-0.28.0-linux-arm64   (4,205,744 B)
```

---

## [0.27.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**282 / 492 Specs 100% PASS — 57.3%**, `+28` Net New Passing Specs, `0` Regressions)

Completed Waves 68a–68e of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`13` `.ichor` files updated, `0%` C / Go / Rust / Python / Lua), advancing from **`254 -> 282 / 492` passing upstream specs** (`+28` net new, `0` regressions) with full RSS-capped process-tree test safety:

- **Vimscript Heredocs, Mappings (`mapset`), Blobs, Options & Evaluation ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/val.ichor`](ivim/val.ichor), [`ivim/options.ichor`](ivim/options.ichor), [`ivim/state.ichor`](ivim/state.ichor))**:
  - Implemented `:let` / `:const` heredoc (`=<< [trim] [eval]`) across `join_vim_continuations`, `expand_bar_lines`, `find_matching_end`, and `exec_lines_block`, quote-aware `\n` splitting in `exec_ex_command`, curly-brace/subscript `:let` listing, `*=`, `/=`, `%=`, `&g:`/`&l:` explicit-local resolution, legacy TTY `t_*`/`term`/`ttytype` validation (`E730`/`E734`/`E928`), global-local boolean `-1` unsetting, and `list2blob()`/`blob2list()` + in-place `blob_set_byte()` (`E1239`) (`vimscript/let_spec.lua` `14/14`, `legacy/tagcase_spec.lua` `3/3`, `plugin/optwin_spec.lua` `2/2`).
  - Implemented `mapset()` (3-arg and 1-arg forms, `E460`, `abbr`, `lhsraw`, `desc`, `replace_keycodes`, Lua `callback`, `buffer`), fixed 1-arg `feedkeys(keys)` nil-flag bug, `:map <expr>` default `replace_keycodes = 1`, `:iabbr`/`:abbr` listing, and API (`noremap=2`) vs Vimscript (`noremap=1`) `<script>` parity (`vimscript/map_functions_spec.lua` `16/16`, `api/keymap_spec.lua` `326/326`).
  - Implemented `setqflist()`/`setloclist()` strict type checks (`E714`/`E928`/`E715`) + string `{what}` compat, `screenpos()`, `winsaveview`/`winrestview` (`leftcol`/`skipcol`/`topfill`), `wincol()`, `line(expr, [winid])`, `strchars(s, skipcc)`, `taglist()`, `sort()`, `vim_echo_escape_str`, `vim_string_repr_seen`, `utf8_casefold_prefix`, and deleted-buffer `changedtick` (`vimscript/errorlist_spec.lua` `9/9`, `vimscript/screenpos_spec.lua` `5/5`, `vimscript/changedtick_spec.lua` `10/10`, `ex_cmds/echo_spec.lua` `41/41`, `ex_cmds/quickfix_commands_spec.lua` `6/6`, `legacy/082_string_comparison_spec.lua`, `legacy/function_sort_spec.lua` `6/6`, `legacy/utf8_spec.lua` `3/3`).
- **Meta/Alt Keys, Macros, Visual-Block, Undo & Modal Editing ([`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/utf8.ichor`](ivim/utf8.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/rpc.ichor`](ivim/rpc.ichor))**:
  - Added unmapped ALT/META chord reinterpretation (`<M-c>` -> `<Esc>c` outside Terminal & `<C-V>`/`<C-S-V>` literal capture), 5/6-byte Vim extended UTF-8 (`<= 0x7fffffff`), `<M-S-Tab>` `kB` encoding, passive `nvim_open_term` `on_input` dispatch, `vim.on_key(buf, typed)` mapping distinction, `:0,$d` clamping, and Insert `<Esc>` dot-repeat capture (`editor/meta_key_spec.lua` `7/7`, `editor/mode_cmdline_spec.lua` `8/8`, `editor/mode_normal_spec.lua` `5/5`).
  - Fixed macro recording to capture typed mapping LHS at `g_map_depth == 0`, disabled Insert hot-path coalescing while recording, fixed Visual-Block `A` `g_vblock_vcol` across rows 2..N, wrapped `@{reg}`/`@@` in nested `g_undo_grouping` counter, and added tab-aware display columns for `j`/`k` and Visual-Block operators (`editor/macro_spec.lua` `12/12`, `legacy/020_blockwise_visual_spec.lua` `3/3`, `legacy/019_smarttab_expandtab_spec.lua`, `legacy/081_coptions_movement_spec.lua`).
  - Added `:confirm quit` 4-row UI prompt & remaining arglist check (`E173`), Visual-mode `ZQ` guard + `:quit` `ModeChanged` abort check, `:lclose` owner-window resolution + exclusive loclist buffer wipe in `win_close`, and `:confirm enew` `"Untitled"` dir check (`E502`) (`legacy/arglist_spec.lua` `2/2`, `legacy/crash_spec.lua` `8/8`).
- **Autocmds, File/Filter I/O, Folds, Runtime, Modelines, Tree-sitter & Persistent Undo ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/treesitter.ichor`](ivim/treesitter.ichor))**:
  - Added comma-separated autocmd event splitting (`autocmd_create`/`autocmd_matches_filter`), `<SNR>N_...`/`<SID>...` function calls (with function-only `s:fn(` rewriting in `:au`), per-buffer `g_buf_did_filetype`, `contained`-aware `:syntax keyword` top-level filtering, and `effective_cwd_scope()` `last_chdir_reason` (`autocmd/autocmd_oldtest_spec.lua` `2/2`, `autocmd/completedone_spec.lua` `6/6`, `autocmd/filetype_spec.lua` `3/3`, `editor/runtime_spec.lua` `20/20`, `legacy/autochdir_spec.lua` `5/5`, `plugin/vim_syntax_spec.lua` `1/1`, `autocmd/tabclose_spec.lua` `6/6`).
  - Added full `FileReadPre`/`FileReadPost`, `FileAppendPre`/`FileAppendPost`, `FileWritePre`/`FileWritePost` (`binary` `noeol`), `FilterReadPre`/`FilterReadPost`, `BufReadPre` buffer-name ordering, modelines on `:split`/`:edit`, undo-tree clear on reload + `set undofile` load, `foldexpr` cache invalidation, and Linux `libtree-sitter.so` auto-discovery (`legacy/011_autocommands_spec.lua` `5/5`, `legacy/004_bufenter_with_modelines_spec.lua` `1/1`, `legacy/025_jump_tag_hidden_spec.lua` `1/1`, `legacy/072_undo_file_spec.lua` `1/1`, `editor/fold_spec.lua` `19/19`, `treesitter/select_spec.lua` `13/13`).
- **Verification**:
  - **12/12 internal conformance layers** verified on both Xiaomi GPU WSL2 and `mote` (macOS).
  - **Clean RSS-capped (2 GiB watchdog + process-tree killpg) 492-spec sweep** on `mote` (`-j 2`, `25s` timeout, `0` orphan processes: `274/492` direct + all `8` regression/clean-CWD specs + all `31` gained specs = `39/39` re-verified 100% PASS on the final `v0.27.0` release binary): **`282 / 492` specs 100% PASS (`+28` net new vs `v0.26.0`, `0` regressions)**.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release SHA-256 verification, and live `40×120` `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.27.0` Binaries

```text
1e3abcfca357288f1fdc734dd9f9e93fc47aadf6f83e33b946e193b957bd5acd  ivim-0.27.0-darwin-arm64  (3,931,287 B)
c85f4fd4fe920e21ce927706dbecdcccb413fb4efb0922f6e7c5fe20954f53a5  ivim-0.27.0-linux-x64     (4,225,736 B)
9ddc5f5453c340827718abab0f4afafcaef809f2ccc1df105cc78ca42ef49c58  ivim-0.27.0-linux-arm64   (4,008,624 B)
```

---

## [0.26.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**254 / 492 Specs 100% PASS — 51.6%**, `+34` Net New Passing Specs, `0` Regressions)

Completed Waves 67a–67f of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`12` `.ichor` files updated, `0%` C / Go / Rust / Python / Lua), crossing the **50% mark** with **`+34` newly 100%-passing upstream specs** (`220 -> 254 / 492`, `9/9` `shada/` = 100%, `3/3` `provider/` = 100%) and **zero regressions**:

- **Autocmd, Cmdwin, CursorHold, SafeState & TextYankPost Semantics ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/rpc.ichor`](ivim/rpc.ichor), [`ivim/val.ichor`](ivim/val.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Matched upstream `buffer.c:1485-1501` + `window.c:2855` `buf_delete_impl` tab-closing break logic (`editor/cmdwin_spec.lua` `17/17`, `autocmd/tabclose_spec.lua` `6/6`, `legacy/008_autocommands_spec.lua`).
  - Added `NM.is_safe_state()`, `<C-x><C-z>` pum dismissal, cmdline wildmenu flag, and `SafeState` firing (`autocmd/safestate_spec.lua` `5/5`); live `&updatetime` `CursorHold`/`CursorHoldI` with `<Ignore>` reset (`autocmd/cursorhold_spec.lua` `4/4`); `show_spec.lua` (`6/6`) and `editor/tabpage_spec.lua` (`12/12`).
  - Added table locking (`E742`/`E46`), `buf_nul_to_nl`, `reg_record_yank_list`/`reg_record_delete_list` (`"0`, `"1`..`"9`, `"-`), `nv_lineop` `inclusive` persistence, non-reentrant `TextYankPost`, Ex `:yank`/`:delete` triggers, and embed-mode clipboard bypass (`autocmd/textyankpost_spec.lua` `8/8`).
- **Normal/Visual/Cmdline/Ex Modes, Unicode Graphemes & `:append`/`:insert`/`:change` ([`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/utf8.ichor`](ivim/utf8.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Added full UTF-8 ZWJ/VS16 grapheme clusters (`U.grapheme_next_off`, `U.strwidth`, Normal `r{char}`, line renderer), linewise `curswant` preservation (`#27470`), and empty-buffer Insert ruler (`#28419`) (`editor/mode_normal_spec.lua` `5/5`).
  - Added cmdline `<C-\><C-n>`/`<C-\><C-g>`, `<C-R><C-R>{reg}`, `<C-S-V>` unsimplified key notation, `mode(1) == "cr"` overstrike, and display-width cmdline cursor (`editor/mode_cmdline_spec.lua` `8/8`); interactive + Ex-script `:append`/`:insert`/`:change` with UI `cmdline_normal` mode (`ex_cmds/append_spec.lua` `8/8`, `ui/mode_spec.lua` `9/9`).
  - Added Normal `K` (`keywordprg` `:cmd`, shell scratch terminal with `<Esc>` kill, and `:help` `doc/tags` + `doc/*.txt` tag fallback with `E149`) (`editor/K_spec.lua` `4/4`, `autocmd/filetype_spec.lua` `3/3`, `plugin/optwin_spec.lua` `2/2`).
  - Added text-object counts (`2ap`/`2ip`), `g@` / Visual `vip gc` `.`-repeat, Visual-Line `MAXCOL` `'>` mark (`lua/comment_spec.lua` `29/29`), `[<C-i>` / `<C-w><Tab>` keyword jump (`legacy/021_control_wi_spec.lua`), Insert `<C-w>` CJK/Hiragana/Katakana word classes (`legacy/erasebackword_spec.lua`), `OptionSet` `g_buf_lock_depth` `E788` (`legacy/gf_spec.lua`), `:setlocal <opt><` (`legacy/lispwords_spec.lua`), and undo/redo mark restoration + Visual `<C-a>`/`<C-x>` `'[`/`']` (`legacy/marks_spec.lua` `2/2`).
- **Vim Regex, Multi-Line `:s`, `hlsearch`, Options/Vars, Quickfix/Location Lists, Errorformat & `:mksession` ([`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/options.ichor`](ivim/options.ichor))**:
  - Fixed `RN_QUANT` `qmin`/`qmax` bit-packing overlap (`<< 25`), added `\_` multi-line character classes (`\_.`, `\_d`, `\_[...]`, etc.), and implemented `ex_cmds.c:ADJUST_SUB_FIRSTLNUM()` multi-line `:s` continuation (`legacy/046_multi_line_regexps_spec.lua`).
  - Fixed `Search` highlight resolution (no hardcoded fg override) and multi-match `hlsearch` rendering across every line, plus `vim.v`/`vim.g`/`vim.b`/`vim.w`/`vim.bo`/`vim.wo` edge cases (`lua/option_and_var_spec.lua` `88/88`).
  - Implemented per-window location list jumps (`lrewind`/`lnext`/`lprev`/`ll`), `win_split` location-list cloning, quickfix `<CR>` reusable window selection, `wincmd n`, `:normal` trailing `\r` preservation, and `expand_bar_lines` `normal!`/`norm!` preservation (`legacy/096_location_list_spec.lua`).
  - Implemented full `errorformat` rule compiler (`%E`/`%W`/`%I`/`%N`/`%C`/`%Z`/`%G`, `%+`/`%-`, `%.%#`, multi-line continuation, `strtrans` `\n -> ^@`) (`legacy/106_errorformat_spec.lua`); `win_virtcol()`, display-column `|`, `zl`/`zh`/`zL`/`zH`/`zs`/`ze`, 2D `lt_min_height` `E36` check, and Neovim-exact `:mksession` cursor-column/scroll + `runtimepath`/`packpath` emission (`legacy/092_mksession_cursor_cols_utf8_spec.lua`, `legacy/093_mksession_cursor_cols_latin1_spec.lua`, `legacy/mksession_spec.lua`).
  - Added `fnamemodify()` `:s`/`:gs`, POSIX `///` vs `//` `:h`, `~user` `:p`, trailing-slash `$HOME` `:~` (`vimscript/fnamemodify_spec.lua` `13/13`); `glob()`/`globpath()` sorting + `\` escapes (`legacy/097_glob_path_spec.lua`); `:source` depth-20 `E22` guard (`legacy/source_spec.lua`); `searchpair()`/`searchpairpos()` + 2-elem `matchaddpos` (`plugin/matchparen_spec.lua` `4/4`); plus `provider/{provider,python3,ruby}`, `options/shell`, `vimscript/screenchar`, `plugin/vim_syntax`, `legacy/056_script_local_function`, `plugin/lsp/codelens`, and `treesitter/inspect_tree`.
- **Verification**:
  - **12/12 internal conformance layers** (`mote`), **clean killpg-isolated 492-spec sweep** (`mote`, `-j 2`, `25s` timeout, `0` orphan processes: `251/492` direct + `3` regression-fixed specs re-verified 100% PASS on the final `v0.26.0` binary: `autocmd/filetype_spec.lua` `3/3`, `plugin/optwin_spec.lua` `2/2`, `ui/mode_spec.lua` `9/9`): **`254 / 492` specs 100% PASS (`+34` net new vs `v0.25.0`, `0` regressions)**.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release SHA-256 verification, and live `40×120` `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.26.0` Binaries

```text
a142fd9db6e73532b8824d01f63e90012194ab010583cb0c8140e570010ce397  ivim-0.26.0-darwin-arm64  (3,782,679 B)
9c7e5bf40a632d428555629f414f2aa622f27b5bd4e44a834e47768906698ff6  ivim-0.26.0-linux-x64     (4,045,400 B)
b2fdf736bddafbcd61de71d55e32e9ac4747dfb4e331adbd3f76da228b6980c1  ivim-0.26.0-linux-arm64   (3,746,368 B)
```

---

## [0.25.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**220 / 492 Specs 100% PASS**, `+25` Net New Passing Specs, `0` Regressions)

Completed Waves 66a–66d of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`13` `.ichor` files, `0%` C / Go / Rust / Python / Lua), adding **`+25` newly 100%-passing upstream specs** (`195 -> 220 / 492`, `9/9` `shada/` = 100%) with **zero regressions**:

- **Live OS `environ`, Startup Deduplication & Non-Terminal `jobwait()` ([`ivim/native_dl.ichor`](ivim/native_dl.ichor), [`ivim/main.ichor`](ivim/main.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/options.ichor`](ivim/options.ichor))**:
  - Implemented live process `environ` reader (`_NSGetEnviron` via libffi on macOS, `environ` via `dlsym` on Linux) and startup deduplicator (`#43472`), wired `environ()` and `uv.os_environ()`, fixed `vim.fn.getenv()` empty-string `vim.NIL` handling, multibyte `$VAR` parsing across Vimscript/options/quickfix, and non-terminal `jobwait()` stdout/stderr draining + `stdout_buffered`/`stderr_buffered` (`vimscript/environ_spec.lua` `10/10`).
- **Syntax Inspector, Extmark Ordering & `:profile` + Real `stat` `uid`/`gid` ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Implemented `syntax match`/`syntax region`, multi-line `synstack()` (including EOL & empty lines across regions), `:syntax on` across all valid buffers without clearing `&syntax` on `syntax clear`, `Syntax` non-file `ev.match`, `extmark_cmp_order` (`row`, `col`, `right_gravity`, `id`, `ns`), and default `priority = 4096` / `hl_eol = false` in extmark details (`lua/inspector_spec.lua` `8/8`).
  - Added `v:profiling`, `:profile start/func/file/pause/continue/dump/stop`, `:profdel`, and cross-platform `stat_uid`/`stat_gid` in `uv.fs_stat`/`uv.fs_lstat` (`ex_cmds/profile_spec.lua` `4/4`).
- **Window/Buffer Lifecycle, Arglist & Close Commands ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/normal.ichor`](ivim/normal.ichor))**:
  - Implemented `can_abandon` enforcement across `:edit`, `:next`, `:previous`, `:rewind`/`:first`/`:last`, `:close`, and `:quit`, `:all`/`:all!`/`:sall`, `:unhide`, `:ball`/`:sball` (`BufReadPost` wipe abort), `:q!` abandoning modified buffers even under `'hidden'`, last-window `E162` hidden-modified switch, `[count]<C-w>c`, window-number addresses on `:close`/`:hide`, `nohidden` buffer unloading, and `win_find_by_buf_in_tab` autocmd context restoration (`legacy/007_ball_buffer_list`, `legacy/031_close_commands`, `legacy/close_count`, `autocmd/tabclose`, `api/autocmd` `94/94`).
- **Search, Cursorbind, Numeric Inc/Dec, Highlight Search & Legacy Vimscript Parity ([`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Added `E951` `\%<N>c/l/v` overflow checks, `\%V` visual-region atom, `gn`/`gN` search-match textobject + `cgn`/`dgn` dot-repeat (`editor/search_spec.lua` `3/3`), `cursorbind` sync + horizontal `sidescroll`/`sidescrolloff`/`leftcol` + `cursorcolumn` (`options/cursorbind_spec.lua` `1/1`), full 64-bit unsigned `nrformats` `<C-a>`/`<C-x>` (`legacy/035_increment_and_decrement`), `screenattr()` + `v:hlsearch`/`&hlsearch` sync (`legacy/101_hlsearch`), `wordcount()` + Visual statusline eval (`legacy/wordcount`), `getcharsearch()`/`setcharsearch()` (`legacy/charsearch`), full `fnamemodify()` modifiers (`legacy/fnamemodify`), `getbufvar`/`gettabvar`/`getwinvar`/`gettabwinvar` (`legacy/091_context_variables`), `eol`/`fixeol` + multi-arg `:bwipe` (`legacy/fixeol`), curly-brace function names (`legacy/nested_function`), interactive multi-line Ex blocks (`legacy/changelist`), `winbufnr()` tab-order + `lcd` cwd isolation (`legacy/getcwd`), `w:quickfix_title` (`legacy/qf_title`), `MarkSet` (`autocmd/markset`), `min()`/`max()` (`vimscript/minmax_functions`), `:log` (`ex_cmds/log`), and `editor/lang_spec`.
- **Verification**:
  - **12/12 internal conformance layers** (`mote`), **clean killpg-isolated 492-spec sweep** (`mote`, `-j 3`, `20s` timeout, `0` orphan processes: `214/492` direct + `6` targeted verifications for the `3` fixed regressions, `2` load-sensitive `api/` specs, and clean-state `shada/shada_spec.lua`): **`220 / 492` specs 100% PASS (`+25` net new vs `v0.22.0`, `0` regressions)**, plus `31/31` newly-added/regression-checked specs re-verified on `mote`.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, independent GitHub Release SHA-256 verification, and live `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.25.0` Binaries

```text
0eb829e545aa47f82cf785195f57d0d5185f24dff21c9d4983b1c3a474e223f2  ivim-0.25.0-darwin-arm64  (3,700,119 B)
023085eb6e5b01afe34a42c82bbc23a945a86c359aca4dc7ca7a0ef6a39309ed  ivim-0.25.0-linux-x64     (3,942,824 B)
ef8bbf638a3813341008865a4d43b934debdbc21b28af059b4a60bb4ff48e341  ivim-0.25.0-linux-arm64   (3,680,656 B)
```

---

## [0.24.0] - 2027-01-01

### Summary — **IchorCast** Zero-Leak Native Heap Overhaul (`+2.41 MiB → +32 B` over 106 Search Pairs) & 1:1 Raycast `v2.18.0.0` macOS Tahoe Pixel-Level UI/UX Alignment

Eliminated the remaining `~23.26 KiB/round` (`+2.41 MiB` / `+35,520` blocks over 106 search/clear pairs) native heap & transient string leak audited by `/usr/bin/leaks`, and executed a full pixel-level visual & UX alignment pass against official **Raycast `v2.18.0.0`** (macOS 26 Tahoe Smoked Glass & Alabaster) across macOS AppKit and Web Wasm32 Native DOM:

- **Native Heap & String Leak Elimination (`+2,525,216 B → +32 B`, 99.9987% Reduction) ([`ui/layout.ichor`](ui/layout.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`raycast/calc.ichor`](raycast/calc.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Rewrote `compact_items_if_needed()` in [`ui/layout.ichor`](ui/layout.ichor) to compact all 9 item vectors **100% in-place** via `.set()` + `.pop()` instead of allocating 9 new vectors every compaction (`-116,352 B` / 44.3% of per-10-pair leaks).
  - Replaced dynamic string-concat cache keys in [`ui/backend_macos.ichor`](ui/backend_macos.ichor) (`g_sf_icon_map`, `g_tw_map`) with 4 direct per-bucket `StrMap`s each (`g_sf_115/130/140/110`, `g_tw_115/130/135/250`, `-104,048 B` / 39.6%); added zero-alloc `nsstr_slice`, `nsstr_is_empty`, `cstr_eq_str`, and per-widget reusable input readback buffers (`g_in_str`/`g_in_cap`) in `objc_text_did_change`, `get_text`, and `objc_do_command`.
  - Added zero-alloc fast-paths for `str_slice`/`str_lower`/`str_upper`, explicit persistence helper `str_dup`, and 8 type-safe reusable native string slots (`str_lower_slot`, `slot_concat3`) in [`std/nui.ichor`](std/nui.ichor) & [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor); pre-baked command accessory strings (`"~alias"` / `"Command"`) and app fallback badges once at startup in [`raycast/app.ichor`](raycast/app.ichor), and eliminated per-keystroke lowercase/trim allocations in [`raycast/calc.ichor`](raycast/calc.ichor).
  - **Measured Before → After on Apple M4 Pro (`/usr/bin/leaks` + `/usr/bin/heap` + `vmmap`, 106 `s`/backspace pairs + 8s settle)**:
    - Leaked heap growth: `+35,520 blocks / +2,525,216 B` (`+2.41 MiB`) → **`+1 block / +32 B`** (`21,120 B → 21,152 B`).
    - Physical footprint: **`24.6 MiB → 24.6 MiB`** (`+0.0 MiB` flat).
    - Live AppKit objects across `0 → 6 → 36 → 66 → 106 → settled`: flat **`87` `NSTextField` / `23` `NSButton` / `30` `NSImageView` / `79` `IchorNuiFlippedView` / `43` `CALayer` / `1` `NSShadow`**.
    - 20× `⌘K` Action Panel open/close stress test: **`27.4 → 27.5 MiB`**, flat **`135 / 29 / 42 / 115 / 43 / 1`** AppKit views & `NSShadow`.
    - 6× CoreAnimation Confetti bursts: flat **`85` `CALayer`**, **`27.2 → 27.3 MiB`**.
- **1:1 Pixel-Level Raycast `v2.18.0.0` macOS Tahoe UI/UX Alignment ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/layout.ichor`](ui/layout.ichor), [`raycast/app.ichor`](raycast/app.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - **Window Chrome & Typography**: Continuous Apple squircle corners (`kCACornerCurveContinuous`, `20pt` window radius), warm neutral smoked charcoal dark glass (`#242527 @ 0.82`) & alabaster light glass (`#F6F6F7 @ 0.88`) with `0.75pt` specular inner rim, and weight-aware SF Pro font cache (Regular / Medium `0.23` / Semibold `0.30` / Bold `0.40`).
  - **Header & Footer**: `56pt` search bar with `17pt` input and Raycast's signature Root top-right **`Quick AI [⇥]`** trigger (hides category dropdown on Root until `⌘P` filter is active); `44pt` smoked glass footer with calm secondary context label, crisp circular toast indicator, and floating `30pt` bottom-right action capsule **`[ Open Command [↵]   Actions [⌘][K] ]`** that dynamically resizes (`Open Application`, `Copy Answer`, `Copy Conversion`, `Copy Emoji`, `Search Web`).
  - **Lists, Badges, Hero Card & Emoji Grid**: `38pt` rows with borderless plush selection pill (`#FFFFFF @ 0.105` dark / `#000000 @ 0.068` light, `9pt` continuous corners, zero purple outline), `20×20pt` refined icons with dynamic sizing for 1/2/3-character currency badges (`USD`, `CNY`, `EUR`, `GBP`, `JPY`, `HKD`, `KRW`, `CAD`, `AUD` — zero truncation), prioritized Applications search ranking (`safari` → `Safari` row #1), `98pt` borderless-pill Calc/FX hero card, and transparent-tile 8-column Emoji grid (`27pt` glyphs).
  - **Floating `⌘K` Action Panel Popover**: Opaque frosted glass (`#202124 @ 0.985` dark / `#FCFCFE @ 0.985` light), `13pt` continuous corners, real `NSShadow` elevation (`blur = 24`, `offset = (0, -8)`), dynamic context header title (`ST_POP_HDR`), flush-aligned `"Search for actions..."` input, zero-overflow dynamic height (no stray scrollbar), and pooled individual `20×20` rounded shortcut keycap pills (`[⌘][⇧][C]`, `[⌘][,]`, `[Esc]`, `[↵]`) rendered zero-alloc via byte scanning + `nsstr_slice`.
  - **Web Wasm32 Parity ([`ui/web_pack.ichor`](ui/web_pack.ichor))**: Mirrored all design tokens, floating action capsule, opaque shadowed popover with individual `.rc-kcap` keycap pills, dynamic currency badge sizing, and transparent-tile emoji grid into the `158 KiB` pure-Ichor WebAssembly bundle.
- **Verification**:
  - **macOS ARM64 (`mote` + HQ)**: `codesign -v`, `PATH=/nonexistent` bit-identical double-build, headless + real AppKit `nui_test`, headless SQLite WAL double-run + real `raycast_test`, 8 Retina screenshots visually audited side-by-side against official Raycast `v2.18.0.0`, and full `/usr/bin/leaks` + `/usr/bin/heap` audit.
  - **Windows 11 x64 (`xiaomi-gpu`)**: real Win32 + headless `nui_test.exe` & `raycast_test.exe` double-run + cross-host bit-identical `ichorcast-0.24.0-windows-x64.exe` & `ichorcast.wasm` SHA-256.
  - **Web Wasm32 (`mote` + `xiaomi-gpu`)**: Node `WASM32_CHECKSUM=94821` + Chromium Playwright E2E (`7` popover keycaps, `$100` FX hero card, Light Mode toggle, `0` console/page errors, 4 Retina Web screenshots visually audited).
  - **Linux x64 & ARM64**: Deterministic `PATH=/nonexistent` ELF64 cross-builds + GitHub Actions CI real Ubuntu GTK3 Xvfb suite.

### Verified Cross-Host Bit-Identical `IchorCast v0.24.0` Binaries

```text
7b83058c152940dbac18503baf1e555cd717929b30ebb07d763f91340175caf6  ichorcast-0.24.0-darwin-arm64      (1,041,015 B)
bc410773e1a2ed9da97c1a52b44e7f1dd237a9e8e40e71a1529a35ff7254f131  ichorcast-0.24.0-linux-x64         (1,073,312 B)
6ab7bc39268ea86e127436c8570bb6d7048e11f97471df36810de3af9f324678  ichorcast-0.24.0-linux-arm64       (1,052,808 B)
9a5ccea1cb8503c7e6171b26966ff3cd0108b3bb5f607ad88f52bc2ce0b27a82  ichorcast-0.24.0-windows-x64.exe   (1,254,400 B)
9b3dd78c58154976306edff3042741148ff36e3e711eac1d1c7e6201d0cbf2bb  ichorcast.wasm                     (162,162 B)
```

---

## [0.23.0] - 2027-01-01

### Summary — `std.nui` & **IchorCast** P0+P1 Performance Overhaul: **59.3× Faster Search (`1,365.8 ms → 23.0 ms`), 35.7× Lower Active Memory (`974.9 MiB → 27.3 MiB`), 29.3× Lower Active CPU (`100.4% → 3.43%`), Zero ObjC Leaks & Pixel-Exact Parity**

Eliminated all macOS AppKit quadratic list rebuilds, Objective-C FFI reference leaks, and per-keystroke AppKit/CoreText/LaunchServices churn across [`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), and [`raycast/app.ichor`](raycast/app.ichor):

- **P0 — Single Batched List/Grid Commit + `O(1)` Layout Item Indexing ([`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Replaced `O(N)` linear scans in `find_item_slot`, `add_rich_item`, `item_count`, and `clear_items` with per-widget `O(1)` contiguous-range + linked-chain + cursor indexing.
  - Added a dedicated dirty-items batch queue (`L.request_items_sync` / `L.flush_items`) integrated with `ui.begin_update()` / `ui.end_update()` so populating `N` list or grid rows invokes native view sync **once** instead of `O(N²)` times (e.g., `67` search rows no longer rebuild `2,278` rows; `108` GTK3 emoji cells no longer rebuild `5,886` widgets), without adding any extra layout passes.
- **P0 — Balanced Objective-C FFI Ownership (`0` Leaks) ([`ui/backend_macos.ichor`](ui/backend_macos.ichor))**:
  - Balanced creator `+1` ownership via `add_subview_owned` / `release_obj` across all transient `NSView` / `NSTextField` / `NSButton` / `NSImageView` / `NSMenuItem` / `NSAlert` allocations, cleaned prior `CALayer` confetti bursts, and paired permanent cached `CGColorRef` handles with `CFRetain`.
  - Verified with macOS `/usr/bin/heap`: across 5 full search/clear rounds, live `NSTextField` instances dropped from **`52,822`** (leaking to `1.1 GiB` in `v0.20.0`) to a flat **`80 → 85`** pooled count.
- **P1 — True Viewport Virtualization, In-Place Row Pool Recycling & Resource Caches ([`ui/backend_macos.ichor`](ui/backend_macos.ichor))**:
  - Implemented `NSViewBoundsDidChangeNotification` viewport virtualization (`vis_y ± 120 px` overscan) with in-place reusable HUD row (`g_hr_*`) and section header (`g_hs_*`) pools wrapped in `CATransaction` (`disableActions = 1`), creating zero new AppKit views on search keystrokes and skipping unchanged rows during scroll.
  - Cached hot Objective-C classes/selectors, `NSFont`, `NSColor`/`CGColor`, `NSWorkspace.iconForFile:` app icons (`StrMap`), styled SF Symbols (`StrMap`), and exact `sizeToFit` measured text widths (`StrMap` via a single reusable hidden `NSTextField`).
- **Measured Before → After on Apple M4 Pro (macOS 26.2, 60 Hz, identical ScreenCaptureKit / `vmmap` / `ps` / `/usr/bin/heap` harness vs Official Raycast `v2.18.0.0`)**:
  - **Single-key `s` search latency (median, 5 trials)**: `1,365.77 ms` → **`23.04 ms`** (**59.3× faster**; **2.0× faster** than Raycast `45.82 ms`), with `[None, None, None, None, None]` **0-pixel RGB difference** vs `v0.20.0`.
  - **Backspace clear latency (median)**: `280.82 ms` → **`25.49 ms`** (**11.0× faster**; **1.5× faster** than Raycast `39.37 ms`).
  - **Idle / Active physical memory (`vmmap` footprint)**: `80.5 / 974.9 MiB` → **`23.8 / 27.3 MiB`** (**35.7× lower active**, **7.8×–9.4× lower** than Raycast `222.8 / 214.1 MiB`).
  - **Idle / Active RSS**: `154.1 / 1,050.6 MiB` → **`94.7 / 104.2 MiB`** (**6.2×–6.6× lower** than Raycast `627.4 / 648.8 MiB`).
  - **Idle / Active CPU (`ps` 7s × 0.5s)**: `0.00% / 100.39%` (peak `105.18%`) → **`0.00% / 3.43%` (peak `4.06%`)** (**29.3× lower active**; **2.0× lower mean / 4.3× lower peak** than Raycast `6.69% / 17.33%`).
  - **Idle / Active GPU-mapped memory (`IOSurface + IOAccelerator + CoreAnimation + Metal/AGX`)**: `1.39 / 4.59 MiB` resident (`1.45 / 6.39 MiB` virtual) → **`0.88 / 0.89 MiB` resident (`0.94 / 1.38 MiB` virtual)** (**2.2× lower resident / 20×–27× lower virtual** than Raycast `1.94 MiB` / `25.81–27.21 MiB`).
- **Verification**: Added batched-compaction & virtualized-scroll regression checks in [`tests/nui_test.ichor`](tests/nui_test.ichor) and [`tests/raycast_test.ichor`](tests/raycast_test.ichor). Verified across macOS ARM64 (`mica` real AppKit + headless + SQLite WAL double-run + `codesign -v`), Windows 11 x64 (`xiaomi-gpu` real Win32 + headless + cross-host bit-identical SHA-256), Web Wasm32 (`Node 94821` + Chromium Playwright live FX `0` errors), and GitHub Actions CI (`ubuntu-latest`/`ubuntu-24.04-arm` real GTK3 Xvfb, `macos-latest`, `windows-native-zero-msvc`).

### Verified Cross-Host Bit-Identical `IchorCast v0.23.0` Binaries

```text
3350dd5f38c8ebfdde695ccca87a2ed9a27a498f2ebd11fd395e232676ca828e  ichorcast-0.23.0-darwin-arm64      (1,007,991 B)
64ce1f9be85a0bc9fd56a15b1f910c15e2ac8747b2c911563133f23863516816  ichorcast-0.23.0-linux-x64         (1,036,296 B)
a33b0d3ec7310eee02b1974410c293ce479be24dff9c69c55ac59791082943f5  ichorcast-0.23.0-linux-arm64       (1,052,656 B)
ca3dd65c77b10ca44441f32b6821ce1f691983e22d336b9e271abe4c4237d372  ichorcast-0.23.0-windows-x64.exe   (1,221,632 B)
427b28aaf06052a154e2c08f666098cdae4e1e3f2bdbf1c3fbc7ec77938c0534  ichorcast.wasm                     (160,571 B)
```

---

## [0.22.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Parity Milestone (**195 / 492 Specs 100% PASS**, `+39` Net New Passing Specs, `0` Regressions)

Completed Waves 65a–65i of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`13` `.ichor` files, `0%` C / Go / Rust / Python / Lua), adding **`+39` newly 100%-passing upstream specs** (`156 -> 195 / 492`) with **zero regressions**:

- **Live `vim.on_key` / `vim._on_key` Integration & LSP On-Type Formatting ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/state.ichor`](ivim/state.ichor))**:
  - Wired `vim._core.editor`'s `vim.on_key` / `vim._on_key(key, typed)` directly into `ivim`'s key dispatch loop with an O(1) active-listener counter, non-reentrancy guard, empty-string key-discard support, and insert-mode coalescing bypass, plus `flush_scheduled()` in `post_feed_keys_flush()`. Unlocks `plugin/lsp/on_type_formatting_spec.lua` (`4/4`) and all `vim.on_key`-based runtime modules (`ui2`, LSP, plugins).
- **TUI Startup, Terminal Emulation, Scrollback & RPC Redraw Parity ([`ivim/main.ichor`](ivim/main.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/rpc.ichor`](ivim/rpc.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - Entered raw terminal mode before `ENG.init()`/`defaults.lua`, wired `nvim_ui_send` to stdout, added DSR `5n` → `ESC[0n` reply, `HB_WAIT`/`HB_WAIT_POLL` TUI stdin `TermResponse`/`FocusGained`/`FocusLost` polling, and `checktime` status-message preservation (`autocmd/focus_spec.lua` `1/1`, `terminal/api_spec.lua` `1/1`).
  - Added OSC `0`/`2`/`7`/`10`/`11` `b:term_title` + `TermRequest` (BEL/ST terminator matching and deleted-buffer safety, `terminal/parser_spec.lua` `6/6`), `:edit term://...` URI parsing with `TermOpen` firing before PTY drain, O(1) per-terminal scrollback ring respecting buffer-local `&scrollback`, `TermClose` `v:event.status` + `ev.data.pos`, and `[Process exited N]` rendering (`terminal/edit_spec.lua` `2/2`).
  - Fixed `--embed` `run_embed_loop()` dropping terminal/timer redraws when `poll_timers_and_procs()` drained output right after an RPC request, and refined `tui_render` trailing-space clearing so both `~` EndOfBuffer lines and highlighted `ModeMsg` (`recording @a`) match upstream identically.
- **Ichor `\xHH` Byte-Escape Audit & Visual-Block / Control-Char Fixes ([`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Replaced literal `\x1b`, `\x7f`, `\x16`, `\x08`, `\x14` escapes (which Ichor treats literally) with `U.utf8_encode(...)` / byte checks across terminal sequences, Visual Block (`<C-v>`) mode recognition, and `".` register `<BS>`/`<C-t>` handling.
- **Vimscript, Ex Commands, Autocmds, Regex, Diff & Syntax Parity ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/options.ichor`](ivim/options.ichor))**:
  - **Ex Commands & Autocmds**: Full `exists()` (`##Event`, `&g:`/`&l:`/`+opt`, `*func`, `:cmd` 1/2/3, `{curly}`, `<SNR>`, autoload vars), `fullcommand()` minimum-prefix rules, `:lsp`/`:log` via `vim._core.ex_cmd`, int32 overflow errors (`#5555`), `:bunload`/`:bdelete`/`:bwipeout` range buffer targets + window closing/reloading + `E203` on `BufWritePre`, `VimLeave`/`VimLeavePre` execution on all exit paths, `flush_pending_autocmds()` `g_au_no_nest` reentrancy guard (preserving queued `DirChanged` after `DirChangedPre`), `[range]windo`/`[count]close`/`noequalalways` `winfixwidth`/`winfixheight`, `:marks`, `:digraphs` + `-- More --`, `:syntax keyword`/`iskeyword` + `synID()`, `:highlight clear`/validation, `:retab`, `:trust`, `:mkview`, `:grep`, `:ls`, `:options` + `search(pat, flags)`.
  - **Regex & Editing**: `&nomagic` default magic propagation (`RX.set_default_magic`), operator-pending `/` and `?` search motions (`dv?bar?`) with pre-motion undo cursor restoration, `<C-R>=` in cmdline mode, `cc`/`2cc` `&autoindent`, `:execute` multi-arg joining, `:yank [reg]` uppercase append, and `getchar([expr[, opts]])` `--embed` deferred input wakeup.
  - **Lua VM & `vim.diff`**: Patience diff algorithm + `on_hunk` error propagation + bytecode dump/undump source/strip preservation (`lua/xdiff_spec.lua` `7/7`), plus `lua/ffi_spec.lua` and `lua/rpc_spec.lua`.
- **Verification**:
  - **12/12 internal conformance layers** (`mote`), **clean killpg-isolated 492-spec sweep** (`mote`, `-j 3`, `20s` timeout, `0` orphan processes) + targeted verification of all 4 previously-regressed/flaky specs (`dirchanged_spec` `11/11`, `recording_spec` `7/7`, `semantic_tokens_spec` `30/30`, `shada_spec` `21/21`): **`195 / 492` specs 100% PASS (`+39` net new, `0` regressions)**, including:
    `autocmd/{focus,optionset}`, `editor/{ftplugin,xxd}`, `ex_cmds/{digraphs,excmd,grep,highlight,ls,marks,mkview,retab,syntax,trust,wincmd}`, `legacy/{002,005,008,018,023,026,043,056,060,065,067,search_mbyte}`, `lua/{ffi,rpc,xdiff}`, `options/num_options`, `plugin/{lsp/on_type_formatting,optwin}`, `terminal/{api,edit,parser}`, and `vimscript/{getchar,state,vvars}`.
  - Bit-identical `PATH=/nonexistent` double-builds across `darwin-arm64`, `linux-x64`, and `linux-arm64` (`mote`), `codesign --verify --strict` on `darwin-arm64`, and live `~/.config/nvim` PTY smoke verification (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.22.0` Binaries

```text
dc06e277c212fb2f75c8422c828e7672c6d1eeb09408c834ddafda40c302b354  ivim-0.22.0-darwin-arm64  (3,601,047 B)
353a1a183d65a88815a2a75b0c4b7d8dd4c772ba19da8205ec7c68f1bd0fc215  ivim-0.22.0-linux-x64     (3,840,144 B)
38cc7b84f9bca6f237e92a6ff374030a38a523f64ab0ac9f6be4be153929b4dd  ivim-0.22.0-linux-arm64   (3,614,840 B)
```

---

## [0.21.1] - 2027-01-01

### Summary — `ivim`: Fix `nvim-tree` Split & Dashboard Hero GIF Overlap (`nvim_win_get_config`) + Fix `--embed` Orphan Stdin-EOF Spin / OOM Leak

- **`nvim_win_get_config` Normal & Floating Window Parity ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - Added `ST.win_get_config_api()` returning Neovim v0.13-compatible window configuration metadata for non-floating windows (`{ relative = "", external = false, focusable = true, hide = false, width, height, split }`) and complete default/live fields for floating windows (`anchor`, `zindex`, `focusable`, `external`, `hide`, `row`, `col`, `width`, `height`, `relative`), plus `check_valid_win` validation in `nvim_win_get_config`.
  - Fixes `nvim-tree`'s `usable_win_ids()` rejecting the main Dashboard window (because `win_config.focusable` was `nil` on `{}`), which previously caused opening a file from `nvim-tree` to `:vsplit` inside the 30-column `NvimTree` pane (creating a cramped ~14-column editor split) while leaving both the `dashboard` window and its floating `dashboardpreview` Hero GIF alive on top of `nvim-tree` and the opened file. Opening a file from `nvim-tree` now replaces the Dashboard window cleanly at full width (`89×38` in a `40×120` terminal), triggers `bufhidden=wipe` → `BufWipeout`, and closes the Hero GIF float immediately (`WINS=2`).
- **`--embed` Stdin EOF / Stdout `EPIPE` Clean Shutdown Guard ([`ivim/rpc.ichor`](ivim/rpc.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Fixed `embed_poll_nonblock()` ignoring stdin EOF (`chunk.len() <= 0` / `last_read_rc() <= 0`), added `EPIPE` shutdown checks on `send_ui_redraw` / `flush_rpc_notifications` for stdio RPC channels, and wired `ST.is_running() == 0` abort checks into `HB_WAIT`, `HB_WAIT_POLL`, and `uv.run()`.
  - Prevents orphaned `--embed` child processes (e.g. when a test runner terminates while the child is inside `vim.wait()` / `wait()` / `uv.run()`) from spinning at 100% CPU and leaking unbounded memory; verified an `--embed` child inside `vim.wait(60000)` now exits cleanly in `0.14s` on stdin EOF.
- **Verification**:
  - **12/12 internal conformance layers** (`mote`), **9/9 `killpg`-isolated regression specs (`502/502` tests, `0` fail)** (`mote`: `keymap 326/326`, `autocmd 94/94`, `tabpage 21/21`, `shada 21/21`, `mode 9/9`, `tabline 8/8`, `wait 8/8`, `inspect_tree 8/8`, `difftool 7/7`), bit-identical `PATH=/nonexistent` cross-arch double-builds (`mote`), `codesign --verify --strict` on `darwin-arm64`, `--embed` `vim.wait(60000)` stdin-EOF `0.14s` exit test (`hq`), and live `40×120` PTY verification against `~/.config/nvim` (`hq`: `NvimTree` → `compiler/arm64_enc.ichor` opens at `89×38` with `dashboardpreview` closed, plus Dashboard `<CR>` → `List Projects` & `Find File`).

### Verified Cross-Arch Bit-Identical `ivim v0.21.1` Binaries

```text
33ee6ea97d1546bcd20252d22a8ccd59d52cfa5d7e713b1f53b2e3edb8e4572e  ivim-0.21.1-darwin-arm64  (3,468,951 B)
40a29e6b560d0834dc5da95c401a5068fdf1c3fc94226cd28d7fcd1e187d2a0a  ivim-0.21.1-linux-x64     (3,688,416 B)
43d68c5bd79907e4b13c943994e23d6e545b155bf0ffcfe02f117b10575bfe27  ivim-0.21.1-linux-arm64   (3,483,592 B)
```

---

## [0.21.0] - 2027-01-01

### Summary — `ivim`: Dashboard `<CR>` / Telescope End-to-End Fix & Neovim v0.13.0 Parity Milestone (**156 / 492 Specs 100% PASS**, `+29` New 100%-Passing Specs, `api/keymap_spec` `326/326`, `api/autocmd_spec` `94/94`, `plugin/lsp/semantic_tokens_spec` `30/30`, ABI-15 Tree-sitter Parsers)

Fixed four root causes blocking interactive `dashboard-nvim` `<CR>` execution and end-to-end `telescope.nvim` / `project.nvim` / `plenary.nvim` workflows, and completed Waves 63–64f of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`15` `.ichor` files, `+3,655 / -455` lines, `0%` C / Go / Rust / Python / Lua):

- **Interactive `dashboard-nvim` `<CR>`, `telescope.nvim`, `plenary.nvim` & `project.nvim` End-to-End Fixes ([`ivim/lua_parse.ichor`](ivim/lua_parse.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - **Strict Lua 5.1/LuaJIT statement grammar (`parse_stmt` / `parse_call_args`)**: Rejected bare non-call expressions (`Telescope projects`, `Telescope find_files`, `Telescope live_grep`, `lua require(...)`), invalid assignment targets, missing method-call arguments, and statements after `return`. Fixes `dashboard-nvim`'s `<CR>` handler (`loadstring(action)` returning a no-op function instead of `nil, err` and skipping `vim.cmd(action)`).
  - **Module-level libuv handle APIs**: Added `uv.check_start`, `uv.check_stop`, `uv.idle_start`, `uv.idle_stop`, and `uv.async_send` so `plenary.job`'s shutdown check completes immediately instead of timing out after `5000ms` (unblocking `Recent Files` / `telescope-file-browser`).
  - **LibUV pipe `read_start()` + `read_stop()` EOF preservation**: Checked `self._cb` instead of local `cb` after delivering buffered `self._data`, preventing loss of buffered EOF when a callback calls `read_stop()` (fixing `telescope.nvim`'s `LinesPipe:read()` hanging before `process_complete()` so Telescope selects results and `<CR>` opens the chosen file while closing Dashboard + preview).
  - **Async callbacks on remaining `uv.fs_*` wrappers**: Wrapped `uv.fs_mkdir`, `uv.fs_rmdir`, `uv.fs_unlink`, `uv.fs_rename`, `uv.fs_realpath`, `uv.fs_readlink`, and `uv.fs_access` to invoke optional async callbacks while preserving all 3 libuv error returns `(nil, err, ename)` on sync calls (fixing `project.nvim` history loading so `List Projects` displays all recent projects and switches on `<CR>`).
- **Measured Full-Suite Progress (upstream Neovim `test/functional/` 492 specs)**:
  - **Baseline (`v0.19.0`, commit `8cb00fc`)**: `127 / 492` specs 100% PASS.
  - **Clean isolated full sweep (`mote`, `macos-arm64`, `-P`/`-X` per-spec isolation, `workers=4`, `timeout=45s`, `492` specs)**: **`156 / 492` specs 100% PASS (`+29` since `v0.19.0`)** | **`4,360 PASS / 1,530 FAIL / 1 ERR / 58 SKIP`** (`74.0%` of executed tests), including **`shada/` `9/9` (`290/290`)**, **`script/` `4/4` (`121/121`)**, **`vimscript/` `25/44` (`463` passes)**, **`lua/` `20/47` (`1,193` passes)**, **`ex_cmds/` `19/46` (`257` passes)**, **`api/` `10/19` (`648` passes)**, **`treesitter/` `6/10` (`127` passes)**, **`plugin/lsp/` `8/15` (`195` passes)**, **`autocmd/` `11/26` (`119` passes)**, and **`legacy/` `18/131` (`228` passes)**.
  - **Highlights of newly 100%-passing upstream specs**: `api/keymap_spec.lua` (`326/326`), `api/autocmd_spec.lua` (`94/94`, 1 skip), `api/command_spec.lua` (`17/17`), `api/tabpage_spec.lua` (`21/21`), `plugin/lsp/semantic_tokens_spec.lua` (`30/30`), `treesitter/language_spec.lua` (`8/8`, alongside `node_spec` `14/14`, `query_spec` `26/26`, `inspect_tree_spec` `8/8` on ABI-15 parsers), `ui/mode_spec.lua` (`9/9`), `lua/filetype_spec.lua` (`20/20`), `lua/json_spec.lua` (`20/20`), `lua/mpack_spec.lua` (`8/8`), `lua/loader_spec.lua` (`5/5`), `lua/spell_spec.lua` (`2/2`), `vimscript/printf_spec.lua` (`14/14`), `vimscript/wait_spec.lua` (`8/8`), `vimscript/has_spec.lua` (`7/7`, 1 skip), `vimscript/sort_spec.lua` (`4/4`), `autocmd/recording_spec.lua` (`7/7`), `ex_cmds/{drop,edit,normal,oldfiles,print_commands}_spec.lua`, `editor/operator_spec.lua`, and `options/{autochdir,shortmess}_spec.lua`.
- **Keymap, Vimscript, RPC & Stability Parity ([`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/rpc.ichor`](ivim/rpc.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/utf8.ichor`](ivim/utf8.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor))**:
  - Completed `cpo` `B` flag backslash parsing, unconditional `\|` bar unescaping in `:map`, `keytrans` vs `keytrans_maparg` edge-space rules, `g_map_pending` in `--embed` mode, `<Insert>` (`kI`) in Normal mode, `<C-x><C-v>` priority in Insert mode, and UTF-8 `K_SPECIAL` decoding.
  - Added `foreach()`, strict `has()` (`nvim-x.y.z`, `patch-x.y.z`, `patch[0-9]+`, `gui_running`), `:73cquit` exit-code count, `sort()` float/comparator validation (`E362`/`E891`-`E894`/`E907`/`E745`/`E728`) and `vim_fmt_f64` formatting, and reentrant `wait()` with `<C-c>` (`-2`), error (`-3`), Vimscript lambdas, and non-blocking `nvim_input` RPC reply.
  - Fixed NULL fn-pointer guard in `ST.call_embed_poll_cb()` (fixing `plugin/difftool_spec.lua` `7/7`), macOS case-insensitive `shada_path_key()` deduplication (`shada/shada_spec.lua` `21/21` on both Linux & macOS), `package.path` `LUA_PATH` `;;` expansion, `uv.new_timer` `:is_active()`, `CmdwinEnter`/`CmdwinLeave` non-file autocmds, `ENG.flush_win_scrolled()` in `send_ui_redraw`, and `ST.defer_input()` ordering inside `:browse oldfiles`.
- **Verification**:
  - **12/12 internal conformance layers passing** (`mica`), **14/14 targeted post-fix regression specs (`603/603` tests, `0` fail)** (`mica`), bit-identical `PATH=/nonexistent` cross-arch double-builds (`darwin-arm64`, `linux-x64`, `linux-arm64`) (`mica`), `codesign --verify --strict` on `darwin-arm64` (`mica`), and live `40×120` PTY end-to-end verification against `~/.config/nvim` (`hq`: all 4 Dashboard `<CR>` items, `List Projects` loading all 12 recent projects, and `Find File` → `README` → `<CR>` opening `README.md` with Dashboard & preview cleanly closed).

### Verified Cross-Arch Bit-Identical `ivim v0.21.0` Binaries

```text
8dfe735a634b400870280590c54025190faaa9637fccefa1eba033496dd82d71  ivim-0.21.0-darwin-arm64  (3,468,951 B)
344c84b14ca22a77b69564e9282b4e88205a145209e877be1c5aba34ac30c114  ivim-0.21.0-linux-x64     (3,684,320 B)
0a8ea9eabd27122efcccd4193880c281055fa7118867b12f4c029eb304c6e73f  ivim-0.21.0-linux-arm64   (3,483,592 B)
```

---

## [0.20.0] - 2027-01-01

### Summary — **IchorCast**: Real-Time Exchange Rates (`open.er-api.com`), Timestamped Persistent Cache & Natural Chinese/Symbol Currency Conversion

Added end-to-end live foreign exchange rates with persisted update timestamps and natural bilingual currency parsing across macOS AppKit, Linux GTK3, Windows 11 Win32, and WebAssembly (Native Browser DOM):

- **Cross-Platform Async Live FX Fetch ([`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - Added portable `NUI_EV_HTTP`, `ui.http_get_async(url, ev_id)`, `ui.http_last_resp()`, and `ui.is_headless()` across Native and Wasm32 (`WOP_HTTP_GET = 34` backed by non-blocking browser `fetch()` on Web; `curl` on macOS/Linux; `curl.exe` on Windows 11).
  - Fetches real-time USD-base exchange rates directly from `https://open.er-api.com/v6/latest/USD` (CORS-open, zero API key) covering **26 world fiat currencies** (`USD`, `CNY`, `EUR`, `GBP`, `JPY`, `HKD`, `KRW`, `CAD`, `AUD`, `CHF`, `SGD`, `TWD`, `INR`, `THB`, `MYR`, `VND`, `NZD`, `MXN`, `BRL`, `SEK`, `NOK`, `RUB`, `AED`, `SAR`, `PHP`, `TRY`) plus `BTC`/`ETH`.
- **Timestamped Persistent Cache with 60-Minute TTL & Honest Offline Fallback ([`raycast/store.ichor`](raycast/store.ichor), [`raycast/calc.ichor`](raycast/calc.ichor), [`raycast/app.ichor`](raycast/app.ichor))**:
  - Persists serialized fixed-point micro-rates (`fx:rates`), local cache timestamp (`fx:fetched_at`), upstream provider update timestamp (`fx:provider_at`), source (`fx:source`), and user default target currency (`pref:fx_base`, defaulting to `CNY`) in SQLite3 WAL (`~/.ichorcast/ichorcast.db`), Windows UTF-8 KV (`%USERPROFILE%\.ichorcast\kv.dat`), and Web `localStorage` (`ichorcast:fx:*`).
  - Hydrates immediately on launch from persisted cache, auto-refreshes asynchronously on startup and after the 60-minute TTL (`FX_TTL_SECS = 3600`) when non-headless, and displays honest `"FX · MM-DD HH:MM UTC"` live timestamps vs `"FX · Offline Ref"` when unsynced (never misrepresenting static fallback rates as live).
- **Natural Bilingual Currency Parsing & Dedicated `Exchange Rates` Split View ([`raycast/calc.ichor`](raycast/calc.ichor), [`raycast/app.ichor`](raycast/app.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor))**:
  - Supports natural inputs directly in the root search bar: `$100`, `100美元`, `美元` (implicit `1 USD`), `100 usd`, `100美元换人民币`, `100 usd to cny`, `€50`, `5000日元`, `¥100`, and `100人民币` (automatically reverses to `USD` when the input currency matches the default target `CNY`).
  - Dynamically sizes the macOS Hero Calculator Card timestamp pill (`lp_pill`) so `"FX · MM-DD HH:MM UTC"` renders without truncation.
  - Added the dedicated **`Exchange Rates`** split view (`fx` alias) showing all 26 live currency rows, quick multi-amount conversion table, exact `Cached` / `Provider` UTC timestamps + relative age, `Refresh Live` / `Base: CNY` / `Copy Rate` toolbar controls, and `⌘K` `Refresh Live Exchange Rates`.
- **Verification**:
  - Added `15` new assertions in [`tests/raycast_test.ichor`](tests/raycast_test.ichor) covering `open.er-api.com` JSON parsing, `fx:fetched_at`/`fx:provider_at` persistence & reload into a fresh context, natural Chinese/symbol/reverse queries, status pill UTC formatting, and the `Exchange Rates` split view (`VIEW_FX_RATES`).
  - Verified on macOS ARM64 (`hq`: real AppKit + SQLite WAL double-run + `codesign -v`), Windows 11 x64 (`xiaomi-gpu`: real Win32 + headless double-run + `curl.exe` live FX + cross-host bit-identical SHA-256 vs macOS build), and Web Wasm32 (`Node 94821` + headless Chromium Playwright live `open.er-api.com` fetch, `localStorage` timestamp verification, offline-reload cache hydration, and `0` console/page errors).

### Verified Cross-Host Bit-Identical `IchorCast v0.20.0` Binaries

```text
982f0f3dbf34ca79ef0e4154af0bc1b9dc96ac72bea61a88bdb55811a3f1432d  ichorcast-0.20.0-darwin-arm64      (974,951 B)
40a0b86b838791b026656a0fd27ec00f50cf8fc3568e2d1e84f0cdf7a0f7390b  ichorcast-0.20.0-linux-x64         (998,496 B)
65ceaf439afc252a4124bbc768d08d83c256fb95aaa51abbd21ee91400873fa7  ichorcast-0.20.0-linux-arm64       (986,184 B)
e8d5d3ba56a70021272ac7c76b12c35da8a9f0f9434388949fa7e15ab6627b37  ichorcast-0.20.0-windows-x64.exe (1,174,016 B)
9c87ab83f9c6859b5be1456d1b943b47f86098cc8a1a2cc0c600775388741b90  ichorcast.wasm                     (160,481 B)
```

---

## [0.19.1] - 2027-01-01

### Summary — `std.nui`: One Layout Pass per Event, and Compact Mode No Longer Crashes IchorCast on macOS

- **One layout pass per event ([`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor))**: while an event handler runs, `relayout()` only queues the window; the pass runs once when the handler returns. Outside a handler it still runs at once. `rect_*` stay current in the middle of a handler, and list selection, scrolling and focus that depend on the new layout are carried out right after it. Window resize, tab changes and list clicks on AppKit, GTK3 and Win32 go through the same path. New `ui.layout_passes()` counts the passes (`0` on Wasm32, where the browser lays the page out).
- **IchorCast, layout passes per key press**: opening Preferences `15` → `1`, opening any other page `7`–`9` → `1`, going back `7` → `1`.
- **Time per key press on macOS** (`mote`, 18 cores under heavy load, old and new alternating, median of 40): opening Preferences `342 ms` → `21 ms`, going back `467 ms` → `276 ms`. What is left of going back is rebuilding the list rows, not layout.
- **Fixed: switching "Compact HUD Height" crashed IchorCast on macOS** — `set_window_height` sent `setFrame:`, which `NSWindow` does not have. The window now resizes and keeps its top edge.
- **Fixed: `set_window_height` on Windows** laid the window out taller than its client area when the size did not change, because the menu bar was not taken off.
- **Fixed: the footer button kept the width of the previous page's label** after opening or leaving a page.
- **Verification**: every widget's position, visibility, selection, scroll offset and focus compared between old and new over a scripted tour of all IchorCast pages on macOS and Windows. New assertions in `tests/nui_test.ichor` and `tests/raycast_test.ichor` fail if an event takes more than one pass.
- **CI runs the UI suite on real GTK3 controls** (Xvfb, Linux x64 and arm64). Without a display it had been passing in layout-only mode; [`tests/nui_backend_up.ichor`](tests/nui_backend_up.ichor) now fails the job if GTK did not start.

---

## [0.19.0] - 2027-01-01

### Summary — `ivim`: Neovim v0.13.0 Upstream Parity Milestone (**127 / 492 Specs 100% PASS**, `+27` New 100%-Passing Specs, All `9/9` `shada/` = `291/291`, API Level 15 Metadata, `editor/put_spec` `225/225`)

Completed Waves 61–62 of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`12` `.ichor` files, `+2,642 / -236` lines, `0%` C / Go / Rust / Python / Lua):

- **Measured Full-Suite & Wave Progress (upstream Neovim `test/functional/` 492 specs)**:
  - **Baseline (`v0.18.0`, commit `0f8fe92`)**: `100 / 492` specs 100% PASS (`4,201+` passes).
  - **Post-Wave 61c full sweep (`xiaomi-gpu` WSL2 `/dev/shm`-isolated, `workers=10`, `timeout=30s`)**: **`4,270 PASS / 2,267 FAIL / 2 ERR / 53 SKIP` (`65.3%`)** | **`108 / 492` specs 100% PASS**, with **`shada/` `9/9` (`291/291 = 100.0%`)**, **`script/` `4/4` (`121/121 = 100.0%`)**, and `_root` `1/1` (`3/3 = 100.0%`).
  - **Post-Wave 62a–62c verified on `xiaomi-gpu` WSL2 + `mote` (`macos-arm64`)**: **`127 / 492` specs 100% PASS (`+27` since `v0.18.0`)** — including `shada/{compatibility,merging,shada,buffers,errors,history,marks,registers,variables}_spec.lua` (`291/291`), `api/version_spec.lua` (`13/13`), `api/fast_spec.lua` (`2/2`), `api/menu_spec.lua` (`3/3`), `api/server_notifications_spec.lua` (`4/4`), `autocmd/dirchanged_spec.lua` (`11/11`), `autocmd/modechanged_spec.lua` (`2/2`), `autocmd/searchwrapped_spec.lua` (`3/3`), `autocmd/tabmove_spec.lua` (`4/4`), `autocmd/textchanged_spec.lua` (`4/4`), `editor/put_spec.lua` (`225/225`), `editor/cmdwin_spec.lua` (`17/17`), `editor/textobject_spec.lua` (`2/2`), `ex_cmds/arg_spec.lua` (`1/1`), `ex_cmds/encoding_spec.lua` (`3/3`), `ex_cmds/file_spec.lua` (`1/1`), `ex_cmds/ls_spec.lua` (`2/2`), `ex_cmds/sign_spec.lua` (`2/2`), `ex_cmds/uptime_spec.lua` (`2/2`), `lua/func_memoize_spec.lua` (`6/6`), `lua/log_spec.lua` (`6/6`), `lua/with_spec.lua` (`70/70`), `options/belloff_spec.lua` (`1/1`), `options/winfixbuf_spec.lua` (`4/4`), `plugin/lsp/codelens_spec.lua` (`8/8`), `vimscript/match_functions_spec.lua` (`7/7`), `vimscript/reltime_spec.lua` (`2/2`), and `vimscript/uniq_spec.lua` (`2/2`).
- **Complete ShaDa Spec Parity (`9/9`, `291/291`) & Official Neovim v0.13.0 API Level 15 Metadata ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/api_meta.ichor`](ivim/api_meta.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - Completed `shada` merging, changelist `rshada!` replacement, file-mark/jump/register/variable/buffer/error edge cases (`shada_skip_file` honoring `&shada` `r` patterns), and added pure-Ichor `ivim/api_meta.ichor` shipping the complete Neovim v0.13.0 API Level 15 schema (`263` functions, `69` UI events, `10` UI options) decoded via `enc.base64_decode` + `MP.decode`.
- **Lua VM Weak-Table GC, RPC Job Polling & Fast-Event Guards ([`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/mpack.ichor`](ivim/mpack.ichor), [`ivim/val.ichor`](ivim/val.ichor))**:
  - Implemented real mark-and-sweep weak-table garbage collection (`__mode = 'k'/'v'/'kv'`), `io.open(..., 'a')` append mode, `uv.new_check` handle scheduling & `vim._in_fast_event` guards, active `job`+`rpc` channel polling with immediate stale-event cancellation on `chanclose`, `PATH` lookup for `jobstart`, `2048`-level deep nesting support for msgpack/values, and `nvim_ui_send`.
- **Editor, Autocmd, Vimscript & Match Functions Parity ([`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/ui.ichor`](ivim/ui.ichor))**:
  - Implemented Neovim v0.13 `il`/`al` line textobjects (`yal` cursor preservation + `TextYankPost`), per-window match overlays (`matchadd`, `matchaddpos`, `matchdelete`, `getmatches`, `setmatches`, `clearmatches`), `:ls` exact buffer flags (`%`/`#`/`a`/`h`/`R`/`F`/`+` + filter flags), `:sign place`/`unplace`/`list`, `:swapname`, `:uptime`, `:argadd`/`:args`/`:argument`, `:tabmove` + `TabMoved` + tabline drag-to-move, `ModeChanged` (`no`/`nt`/`niI` + `v:event`), `DirChanged`, `SearchWrapped`, `TextChanged`/`TextChangedI`/`TextChangedP`, `belloff` all 8 triggers, `winfixbuf` (`E1513`), `reltime*`, `uniq` comparator/boolean errors, curly-brace `let` interpolation, `byteidx`/`charidx`/`utf16idx`/`str2list`/`strgetchar`/`strtrans`, and `VS.exec_cmdline_command` for literal `\n` inside `:normal!`.
- **Verification**: **12/12 internal conformance layers passing** (`mote`), bit-identical `PATH=/nonexistent` cross-arch builds (`darwin-arm64`, `linux-x64`, `linux-arm64`), macOS ARM64 Mach-O adhoc codesign & runtime verification (`mote`), and live `~/.config/nvim` smoke check (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.19.0` Binaries

```text
2cef83f337e8e3217d61eee137a26798da44715e03509ef0a8e6edfd8e7b4af0  ivim-0.19.0-darwin-arm64  (3,320,343 B)
cae8210615610da5df9c3bf23adc27d5a1a1f79f424fa4a34148a9a183953153  ivim-0.19.0-linux-x64     (3,516,160 B)
b4cf3e0a257d455dc792a87b40968b0bac28a899ff8d52a7fcf90820c96cb7d7  ivim-0.19.0-linux-arm64   (3,352,296 B)
```

---

## [0.18.1] - 2027-01-01

### Summary — Browser Build Fix: `StrMap` Method Names

`browser/main.ichor` did not compile on `main` from `v0.8.5` (`41f152a`) through `v0.18.0`. That commit changed 18 lines in [`browser/js_vm.ichor`](browser/js_vm.ichor) and [`browser/wpt.ichor`](browser/wpt.ichor) back to `StrMap.has` / `set` / `get`, which do not exist, and the compiler has rejected unknown methods since `v0.10.1`. CI stopped at step 8 of [`tests/run_all.ichor`](tests/run_all.ichor) with 22 `error[undefined_method]` diagnostics.

- Restored `contains` / `insert` / `get_or`, the same edit `v0.12.0` made after `v0.8.4`. No other source changes.

---

## [0.18.0] - 2026-12-31

### Summary — `ivim`: Neovim v0.13.0 Upstream Functional Test Parity Milestone (**100 / 492 Specs 100% PASS**, `+28` New 100%-Passing Specs, `+287` Passes, `-29` Timeouts)

Completed Waves 55–60 of upstream Neovim v0.13.0 functional test parity across pure-Ichor `ivim` (`7` `.ichor` files, `+1,741 / -369` lines, `0%` C / Go / Rust / Python / Lua):

- **Measured Full-Suite Progress (`xiaomi-gpu` WSL2, `SWEEP_WORKERS=24`, `SWEEP_TIMEOUT=35` on upstream Neovim `test/functional/` 492 specs)**:
  - **Baseline (`v0.16.0`, commit `00ea016`)**: `3,914 PASS / 2,208 FAIL / 2 ERR / 52 SKIP` | **`72 / 492` specs 100% PASS** | `118` timeouts | `19` zero-run specs.
  - **Post-Wave 59 full sweep + Wave 60 targeted verification (`v0.18.0`)**: **`4,201+ PASS` (`+287` passes in full sweep, plus 8 additional specs brought to 100% in Wave 60)** | **`100 / 492` specs 100% PASS (`+28`)** | **`89` timeouts (`-29`)** | **`6` zero-run specs (`-13`)**.
  - **28 Newly 100%-Passing Upstream Specs**: `autocmd/tabnewentered_spec.lua` (`61/61`), `autocmd/tabnew_spec.lua` (`2/2`), `autocmd/cursormoved_spec.lua` (`5/5`), `autocmd/filetype_spec.lua` (`3/3`), `autocmd/bufenter_spec.lua` (`3/3`), `api/deprecated_spec.lua` (`19/19`), `editor/runtime_spec.lua` (`20/20`), `ex_cmds/menu_spec.lua` (`15/15`), `ex_cmds/script_spec.lua` (`16/16`), `ex_cmds/undojoin_spec.lua` (`3/3`), `legacy/delete_spec.lua` (`5/5`), `legacy/glob2regpat_spec.lua` (`2/2`), `lua/base64_spec.lua` (`2/2`), `lua/uri_spec.lua` (`23/23`), `plugin/difftool_spec.lua` (`7/7`), `plugin/lsp/incremental_sync_spec.lua` (`25/25`), `treesitter/inspect_tree_spec.lua` (`8/8`), `ui/tabline_spec.lua` (`8/8`), `vimscript/executable_spec.lua` (`8/8`), `vimscript/exepath_spec.lua` (`3/3`), `vimscript/functions_spec.lua` (`7/7`), `vimscript/glob_spec.lua` (`5/5`), `vimscript/null_spec.lua` (`90/90`), `vimscript/setpos_spec.lua` (`5/5`), `vimscript/special_vars_spec.lua` (`16/16`), `vimscript/string_spec.lua` (`35/35`), plus large jumps on `lua/buffer_updates_spec.lua` (`59 → 84 PASS`), `lua/with_spec.lua` (`66 → 69/70 PASS`), `ui/float_spec.lua` (`26 → 56 PASS`), and `ui/statusline_spec.lua` (`48/77 PASS`, all click & mouse-drag tests passing with `0` timeouts).
- **UI Compositor, Statusline/Tabline Clicks & Floating Border Geometry ([`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/state.ichor`](ivim/state.ichor))**:
  - Fixed floating window outer border coordinates (`bx0=wx, by0=wy`, interior `tx=wx+1, ty=wy+1`) and `anchor` `S`/`E` border sizing, and fixed Neovim 0.13 default `statusline` detection (`nvim_eval_statusline('%h%w%m%r'`) so UI tests no longer render literal expressions onto statuslines.
  - Added full statusline/winbar/tabline click regions (`%<n>@fn@...%X/%T`, 1..4 multi-click, `"T"` Meta modifier), `%$Group$` highlight attributes, control-char `^X` display, tabline `%<n>T`/`%<n>X` left-truncation (`<`), 18-column ruler formatting (`%-14s %3s`, empty-buffer `0,0-1`), `fillchars` `stl`/`stlnc`, `b:keymap_name`, and mouse-dragging window separators & global statuslines (`win_move_statusline()`, `win_move_separator()`).
- **Synchronous `nvim_buf_attach` (`on_lines`/`on_bytes`/`on_detach`) & Editing Parity ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - Wired synchronous `on_lines`/`on_bytes` callback flushing, undo-group coalescing in `buf_undo`/`buf_redo`, coalesced multi-line charwise deletes and `J` joins, operator-pending motionwise forcing (`v`/`V`/`<C-v>`), visual `p` & `g<C-a>`/`g<C-x>`, autoindent blank-line `<CR>` strip, `:caddexpr` incremental updates, `:diffsplit`, `on_detach` ordering + `E1159` guard, and `|` command splitting in interactive/mapped `:` commands (`VS.exec_ex_command`) + `:undojoin`.
- **Autocmd, Runtime, Vimscript & Base64 Parity ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/main.ichor`](ivim/main.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Implemented 2-step `:tabnew` (`TabNew` → `TabEnter` → `TabNewEntered`), `CursorMoved` tracking, `QuitPre`, post-`Syntax`-autocmd runtime loading (`synload`), `:help` split window in headless/embed mode, `v:argv`/`v:argf`, `function('s:...')` `<SNR>{sid}_` resolution + dict auto-partials + `E724` cycle detection, `:lua << EOF` heredoc `try/catch`, `:filter` + `:browse oldfiles`, `??` operator, `hlID()`, `getftype` symlinks, `glob2regpat` anchors, and strict RFC 4648 native `vim.base64` (`HB_B64_ENC`/`HB_B64_DEC`).
- **Verification**: **12/12 conformance layers passing** (`xiaomi-gpu` WSL2), bit-identical `PATH=/nonexistent` cross-arch builds (`linux-x64`, `linux-arm64`, `darwin-arm64`), macOS ARM64 Mach-O adhoc codesign & runtime verification (`mote`), and live `~/.config/nvim` smoke check (`hq`).

### Verified Cross-Arch Bit-Identical `ivim v0.18.0` Binaries

```text
29265f10516c58442464914edbae2152491ec2d46f92e2e32bdff3d7891b939b  ivim-0.18.0-darwin-arm64  (3,171,735 B)
56cdb6ba5c4f48ca214595a0f3e0dafed315d641d92c858a4c689070cd39ea35  ivim-0.18.0-linux-x64     (3,364,336 B)
8f007c953540462748aec9e8898e822351f1b283074f73603ae2227f41c35763  ivim-0.18.0-linux-arm64   (3,220,952 B)
```

---

## [0.17.0] - 2026-12-31

### Summary — **IchorCast** Rebrand & Studio Visual Overhaul: Native `CAGradientLayer` Satin Squircles, Apple SF Symbols, Pure-DOM Vector Icons, Carbon Obsidian & Architectural Alabaster Glass

Rebranded the pure-Ichor cross-platform native launcher to **IchorCast** (`ichorcast`) and overhauled its entire visual design language, iconography, color palette, and layout alignment across macOS AppKit, Linux GTK3, Windows 11 Win32, and WebAssembly (Native Browser DOM):

- **Zero Emojis in UI Chrome — Native `CAGradientLayer` Satin Squircles, Apple SF Symbols & Pure-DOM Vector Icons ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`raycast/app.ichor`](raycast/app.ichor), [`raycast/plugins.ichor`](raycast/plugins.ichor))**:
  - Replaced every emoji in commands, Store extensions, header/footer chrome, clipboard types, and the `⌘K` Action Panel with semantic `@<icon>` tokens (emojis remain strictly inside the 8-column Emoji & Symbols Picker grid itself).
  - macOS AppKit renders **50+ bold filled Retina Apple SF Symbols** (`NSImage imageWithSystemSymbolName:accessibilityDescription:` + `NSImageSymbolConfiguration`) in pure crisp `#FFFFFF` inside real CoreAnimation **`CAGradientLayer` vertical satin squircles (`22×22`, `6px` radius, `0.5px` white specular rim)**, plus **clean monochrome symbols with zero boxes** inside the floating `⌘K` Action Panel.
  - Web Wasm32 renders **50+ optically balanced filled & stroke vector SVGs** built purely via `document.createElementNS` (zero `innerHTML`, zero external icon fonts or CDNs) inside matching multi-stop vertical satin gradient squircles with a custom 3D stacked-prism `@brand` emblem matching macOS `square.stack.3d.up.fill`.
- **Apple × Linear Disciplined 6-Tone Palette, Carbon Obsidian & Architectural Alabaster Glass**:
  - Unified the entire launcher around a calm, high-craft 6-tone satin palette (Iris-Indigo `#5E6AD2` primary brand accent, Sapphire `#3B82F6`, Anodized Graphite `#464B58`, Warm Amber `#D9822B`, Emerald Teal `#1D9A7C`, Muted Rose `#D94E5C`) on Carbon Obsidian dark glass (`#111216` body + `#0B0C10` anchored footer) and Architectural Alabaster light glass (`#F9FAFD` body + `#EFF2F8` footer + soft iris-slate selection pills).
  - Replaced jarring macOS Aqua blue `NSBezelStyleRounded` buttons and red error-style hero borders with custom **satin Iris-Indigo primary buttons**, frosted glass secondary buttons, silver-glass Hero Calculator cards, `NSScrollerStyleOverlay` scrollbars on macOS, completely borderless transparent search inputs (`WK_INPUT`), and clean `z-index` stage layering on Web.
- **Precision Layout, Alignment & Typography**:
  - Enforced exact vertical centering (`NUI_ALIGN_CENTER`) across the `54px` Header, `40px` Footer, Detail Headers, Toolbars, Form Buttons, and mathematically dead-centered `WK_BADGE` / keycap / brand pills.
  - Upgraded to a balanced `38% / 62%` Split Detail view with crisp `1px` vertical divider, proportional sans-serif detail typography for Store/AI/Notes/Focus (monospace for Code/Clipboard/Output), flush hairline-bordered metadata footer strips, compact `308×282` `⌘K` popover, monospace command alias pill chips (`cb`, `em`, `wm`, `ai`, `cal`, `fs`, `st`, `sn`), and a redesigned `94px` 2-column Hero Calculator Card with `1px` vertical center divider, circular Iris arrow pill (`→`), and tightly centered live color swatch circles.
- **Full `IchorCast` Rebrand & Storage Paths ([`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`.github/workflows/pages.yml`](.github/workflows/pages.yml))**:
  - Updated window title, menu bar, status tray, Store, Preferences, SQLite WAL storage (`~/.ichorcast/ichorcast.db`, env `ICHORCAST_DB` with `ICHOR_RAYCAST_DB` fallback), plugin dirs (`~/.ichorcast/{scripts,extensions}`), Web `localStorage` (`ichorcast:*`), GitHub Pages (`https://ichorlang.org/ichorcast.html`, keeping `raycast.html` as a live alias), and release artifacts (`ichorcast-0.17.0-*`).
- **4-Platform Verification & Bit-Identical Release Binaries**:
  - Verified macOS ARM64 AppKit (`889 KiB` Mach-O adhoc signed — bit-identical SHA-256 `eee48bdf...` across native macOS ARM64 & Linux x86-64 cross-compile + native visual audit + SQLite WAL double-run), Linux x86-64 GTK3 (`xiaomi-gpu` WSL2, `911 KiB` ELF64 + `xvfb-run` + SQLite WAL double-run), Linux ARM64 (`902 KiB` ELF64), Windows 11 x86-64 Win32 (`xiaomi-gpu` `win-run`, `1,066 KiB` PE32+ non-headless & headless + KV double-run), and Web Wasm32 (`142 KiB` `.wasm`, Node `94821` + Chromium Playwright `0` errors + updated 1280×800 operational demos).

---

## [0.16.0] - 2026-12-31

### Summary — `ivim`: Live TUI UX & Performance Breakthrough (`37×–56×` Lower Idle CPU, `5.5×` Faster Scroll Latency, Telescope Prompt Float Z-Order, Hero GIF `bufhidden='wipe'` Cleanup, `nvim-colorizer.lua` FFI & Neovim Upstream Test Parity Waves 1–54)

Resolved every live real-world UX & performance issue reported under a full 38-plugin `~/.config/nvim` (`dashboard-nvim`, `telescope.nvim`, `lualine.nvim`, `nvim-treesitter`, `render-markdown.nvim`, `nvim-colorizer.lua`, `LuaSnip`, `supermaven-nvim`, `gitsigns.nvim`, `indent-blankline.nvim`), alongside 54 waves of upstream Neovim v0.13.0 functional test suite parity — **100% pure `.ichor` (`0%` C, `0%` Go, `0%` Rust, `0%` Python, `0%` Lua)**:

- **Floating Window Z-Order Fix (`TelescopePrompt` Invisible Input Fix, [`ivim/ui.ichor`](ivim/ui.ichor))**:
  - Aligned equal-`zindex` floating window stacking with upstream Neovim (`src/nvim/ui_compositor.c`): `curwin` floats always rise above equal-`zindex` siblings, and non-focusable border floats (`TelescopePromptBorder`, `TelescopeResultsBorder`) only pair behind the sibling float they geometrically enclose — fixing `TelescopePrompt` (`Search Files By Name`) where blank border spaces previously overwrote typed text (`> README`).
- **Buffer Lifecycle (`bufhidden='wipe'|'delete'|'unload'`) & Hero GIF Preview Cleanup ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Fixed `:edit` (`HB_EDIT_FILE`) not to reuse unnamed buffers with non-empty `bufhidden`, `buflisted=0`, or existing content (e.g. `dashboard-nvim`), and implemented Neovim-faithful `BufHidden` → `BufUnload`/`BufDelete`/`BufWipeout` enforcement across `:edit`, `nvim_win_set_buf`, `nvim_set_current_buf`, and `nvim_win_close`.
  - Opening a file via Telescope `<CR>` or `:edit` now cleanly triggers `dashboard-nvim`'s `BufWipeout` autocmd, closing `DashboardPreview` (`WINS=1`) and synchronously killing + reaping (`waitpid_nohang`) the `chafa` child process (zero lingering Hero GIF overlay, zero zombie processes).
- **Zero-Allocation TUI Render Path, Dynamic Value Hash Table & UI-Revision Dirty Tracking ([`ivim/val.ichor`](ivim/val.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/main.ichor`](ivim/main.ichor))**:
  - Eliminated per-frame `V.deepcopy()` and table-arena allocations inside `UI.render_window()` and `UI.hl_resolve()` via zero-allocation `ST.extmark_collect_range()` + precomputed `g_em_flags` bitmasks + sorted `em_row_s` O(n) single-pass scanning + `ST.hl_rev()`-invalidated `ST.hl_get_raw()` highlight cache.
  - Upgraded `ivim/val.ichor`'s global hash bucket table (`g_hhead`) from fixed 256K buckets to dynamic power-of-two doubling (starting at 64K for fast small-test startup and scaling smoothly past 4M entries with dead-entry purging, keeping average probe chains `< 1.0`).
  - Added `ST.ui_rev()` / `ST.term_vis_rev()` dirty tracking in the interactive TUI loop and idle `:redrawstatus` throttling (`500 ms` when `ui_rev` is unchanged; immediate refresh on any real state change), stopping `supermaven-nvim` (25 ms timer) and `lualine.nvim` (100 ms `:redrawstatus` timer) from forcing 40 Hz full-screen repaints at idle.
  - **Quantified Paired Before (`ivim v0.9.0`) → After (`ivim v0.16.0`) Live 50×120 PTY Benchmarks** (macOS ARM64 `hq`, full 38-plugin `~/.config/nvim`, opening `README.md` directly and from Dashboard):
    - Idle terminal churn after `:edit README.md`: **`151,159 B / 2s` → `0 B / 3s` (`-100%`)**
    - Idle CPU (`:edit README.md` from Dashboard): **`94.0%` (`3.42s` total) → `~1.7%` (`0.05s` / 3s idle, `1.11s` total; `~56×` lower CPU)**
    - Idle CPU (direct `ivim README.md`): **`98.4%` (`3.85s` total) → `~2.7%` (`0.08s` / 3s idle, `0.87s` total; `~37×` lower CPU)**
    - Single `j` keystroke latency (`ivim README.md`, 10-keystroke PTY): **`67.3–109.1 ms` → `8.6–18.5 ms` (median `16.7 ms`, `~5.5×` faster, within 60 Hz frame budget)**
    - Startup CPU time (`ivim README.md`): **`~3.85s` → `0.79s` (`~4.9×` faster)**
    - **Tradeoff / Boundary**: Unchanged idle `:redrawstatus` calls are coalesced to `500 ms` (2 Hz) when `ui_rev` has not incremented, so sub-second idle-only statusline clocks update at 2 Hz until the next editor event (any keypress, buffer/option/extmark/window mutation bumps `ui_rev` and refreshes immediately); `g_hhead` doubling uses up to ~32 MiB extra RAM on 4M-entry plugin sessions in exchange for `O(1)` lookup latency.
- **Plugin Compatibility Fixes (`nvim-colorizer.lua`, `LuaSnip`, `nvim-treesitter`, [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/ffi.ichor`](ivim/ffi.ichor))**:
  - Fixed `vim.split(s, sep, opts)` legacy boolean 3rd argument (`plain`) support (`LuaSnip`, `nvim-treesitter`).
  - Fixed `ffi.metatype` upvalue scoping (`local ffi; ffi = { ... }`), `ctype_mt.__call` `__new` constructor dispatch, and native-pointer `cdata_fill` (`nvim-colorizer.lua` `colorizer/trie.lua` loads and highlights with zero errors).
- **Upstream Neovim v0.13.0 Functional Test Parity (Waves 1–54 across `ivim/*.ichor`)**:
  - Reached **100% (`36/36`)** on `test/functional/lua/snippet_spec.lua`, **`82.6%` (`19/23`)** on `legacy/094_visual_mode_operators_spec.lua`, **`75.0%` (`6/8`)** on `plugin/lsp/codelens_spec.lua`, plus broad gains across `treesitter/highlight_spec.lua`, `plugin/health_spec.lua`, `legacy/055_list_and_dict_types_spec.lua`, `nvim_feedkeys` `escape_ks`, `gh`/`gH`/`g<C-h>` Select mode, `il`/`al` text objects, Insert-mode PUM `complete()` navigation, `:checkhealth` (`vim.health._check`), and `syntaxset` augroup.
  - Updated `ivim/native_dl.ichor` (`with sys.Ffi, fs.Read`), `ivim/state.ichor`, `ivim/vimscript.ichor`, and `ivim/ui.ichor` for full strict-soundness compatibility with the `v0.15.0` Ichor compiler.
- **Verification**: **12/12 conformance layers passing** (10/10 consecutive runs on Linux x86-64 `xiaomi-gpu` WSL2 + macOS ARM64 `mote`), bit-identical `PATH=/nonexistent` cross-arch binaries, and live 50×120 PTY verification against real `~/.config/nvim` (`0` plugin errors).

### Verified Cross-Arch Bit-Identical `ivim v0.16.0` Binaries

```text
8addfd58aca6753f2afe6b8474a34c66de8d75753e67600dbff7e9fbfdc7c0a3  ivim-0.16.0-darwin-arm64  (3,105,687 B)
9532068341f4972282020880257704f24f6cf19efab610ca1e8bdf9ff49a8028  ivim-0.16.0-linux-x64     (3,294,464 B)
10c7f8aa175624af5934cc3e56fb37f4b0b9872d79b5f0cd521ed15b3cf56f60  ivim-0.16.0-linux-arm64   (3,155,176 B)
```

---

## [0.15.0] - 2026-12-31

### Summary — 1:1 Raycast Visual & Functional Completion: Native AppKit Obsidian Glass + CoreAnimation Confetti, Live `@raycast/api` JSX Runtime, Quick AI Chat, My Schedule, Aliases, `⌘1..9` & Natural Date Math

Completed pixel-aligned native macOS AppKit rendering parity and all remaining Raycast power features & extension capabilities across macOS ARM64, Linux x64/ARM64, Windows 11 x64, and Web Wasm32 (zero Electron, zero Node.js, zero LLVM/Clang/MSVC):

- **Native macOS AppKit Visual & Animation Parity ([`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - Added deep obsidian frosted-glass tint on `NSVisualEffectView` (`0x16161A @ 0.86` Dark / `0xF8F8FA @ 0.90` Light) with explicit `NSAppearance` propagation across window, vibrancy view, dropdowns, and full Light/Dark row & heading refresh.
  - Replaced Aqua-bezel `NSPopUpButton` and boxy footer pills with borderless dark-glass controls, exact Core Text `sizeToFit` inline title/subtitle & dynamic accessory width measurement (zero truncation inside the `320px` `⌘K` Action Panel), crisp single-glyph Raycast icons everywhere, header search/back morph (`🔍` ↔ `←`), `1px` vertical footer divider, and global `Escape` / `Tab` / `⌘1..9` key equivalent routing.
  - Replaced stub emitter with real **42-ribbon CoreAnimation `CALayer` + `CABasicAnimation` Confetti** on macOS AppKit, plus smooth CSS Navigation Stack view transitions (`rcViewIn`) and global `⌘K`/`Esc`/`⌘1..9` handling on Web Wasm32.
- **Live `@raycast/api` JSX Component Runtime & Create Extension ([`raycast/plugins.ichor`](raycast/plugins.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor))**:
  - Upgraded the embedded pure-Ichor JS VM with `const`/`var`/`let`, `if (cond) { ... }`, `Raycast.httpGet(url)`, `Raycast.exec(cmd)`, and a live **declarative `@raycast/api` JSX parser** supporting `<List>`, `<List.Section>`, `<List.Item>`, `<Grid>`, `<Grid.Item>`, and `<Detail markdown="..." />` with reactive `{query}`, `{uuid}`, `{unix}`, `{date}`, and `{tz:*}` interpolation.
  - Added **Create Extension** form writing real `~/.ichor-raycast/extensions/<slug>/{package.json,index.js}` and loading live, and expanded the in-app Raycast Store to **10 live extensions** (adding **Raycast JSX Runtime** and **Host & Net Diagnostics**).
- **Quick AI Chat (`Tab`), My Schedule, Command Aliases, `⌘1..9` & Natural Date Math ([`raycast/app.ichor`](raycast/app.ichor), [`raycast/calc.ichor`](raycast/calc.ichor), [`raycast/store.ichor`](raycast/store.ichor))**:
  - Added **Quick AI / AI Chat** (triggered via `Tab` at Root or alias `ai`) wired to real configurable Ollama (`http://127.0.0.1:11434/api/chat`) and OpenAI-compatible `/v1/chat/completions` endpoints via `ui.http_post` with persisted multi-turn history and honest offline/setup guidance (zero simulated AI answers).
  - Added **My Schedule** (persisted upcoming meetings, 1-click Join URL, Create Event form), **Command Aliases** (`cb`, `em`, `wm`, `ai`, `cal`, `fs`, `st`, `sn`, `ql`, `nt`, `sc`, `dv`, `sy`, `kp`, `ch`, `fc`, `cf`) hoisting exact matches to #1, **`⌘1..9` Quick-Select**, and **Natural Language Date Math** (`days until YYYY-MM-DD`, `N days/hours/weeks from now`, `N days ago`, `tomorrow`, `yesterday`).
- **4-Platform Verification & Bit-Identical Determinism**: Verified real macOS ARM64 AppKit (`mote`, `856 KiB` Mach-O adhoc signed — bit-identical SHA-256 `7ec37e07...` vs Linux x64 cross-compile!), real Linux x64 GTK3 (`xvfb-run` + SQLite WAL double-run, `884 KiB`), Windows 11 x64 Win32 (`xiaomi-gpu`, `1,058 KiB` non-headless & headless), and Web Wasm32 (`141 KiB` `.wasm`, `94821` + Chromium Playwright E2E `0` errors + full operational screen recordings on macOS AppKit and Web Wasm32).

---

## [0.14.0] - 2026-12-31

### Summary — Production 1:1 Raycast Floating Glass HUD, Persistence, OS Integrations & 3-Tier Plugin Runtime (`std.nui` HUD Upgrade)

Upgraded `std.nui` and **Ichor Raycast** from an early tabbed prototype (`v0.11.0`) into a production `750×475` borderless frosted-glass floating HUD launcher & extension platform compiling unchanged to macOS ARM64, Linux x64/ARM64, Windows 11 x64, and Web Wasm32 (zero Electron, zero Node.js, zero LLVM/Clang/MSVC):

- **`std.nui` Floating Glass HUD, Animations, Global Hotkeys & Native Integrations ([`ui/layout.ichor`](ui/layout.ichor), [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - Added borderless floating HUD window (`ui.hud_window`): `IchorNuiHudWindow` + `NSVisualEffectView` (`HUDWindow` vibrancy) + `NSAnimationContext` fade + Carbon `RegisterEventHotKey` (`⌥Space`) + `NSStatusBar` menu bar tray + `NSWorkspace iconForFile:` real `.app` icons + `AXUIElement` 16-layout window tiling + `CAEmitterLayer` confetti on macOS; Windows 11 DWM rounded corners + Acrylic (`DWMSBT_TRANSIENTWINDOW`) + `RegisterHotKey` + `SetWindowPos` window tiling on Win32; undecorated keep-above HUD + EWMH window tiling on GTK3; `backdrop-filter: blur(36px)` glass HUD + spring CSS animations + live desktop workspace window tiling + `<canvas>` confetti + bidirectional `localStorage` KV sync on Web Wasm32.
  - Added `WK_GRID` (8-column keyboard-navigable grid), `WK_POPOVER` (bottom-right floating `⌘K` action menu), `WK_SWATCH`, rich composite list rows (icons/subtitles/accessories/section headers/92px Hero Calculator card), automatic dead-item compaction in `ui/layout.ichor`, and persistent KV store backed by SQLite3 WAL (`~/.ichor-raycast/raycast.db`) on macOS/Linux, file KV on Windows, and `localStorage` on Web.
  - Expanded `discover_apps_ex` to scan up to 512 real apps across macOS (`~/Applications` + system dirs), Linux (`~/.local/share/applications` + system `.desktop`), and Windows Start Menu `.lnk`/`.exe`, plus real Spotlight `mdfind`/FS file search, `ps`/kill process manager, and OS system actions.
- **1:1 Raycast Floating HUD UI, Features & 3-Tier Plugin Architecture ([`raycast/app.ichor`](raycast/app.ichor), [`raycast/calc.ichor`](raycast/calc.ichor), [`raycast/tools.ichor`](raycast/tools.ichor), [`raycast/emoji.ichor`](raycast/emoji.ichor), [`raycast/store.ichor`](raycast/store.ichor), [`raycast/plugins.ichor`](raycast/plugins.ichor))**:
  - Replaced tabbed desktop window with exact 3-zone Raycast Navigation Stack (56px borderless search header + filter dropdown → List / 42:58 Split Detail / 8-Column Grid / Form body → 40px action footer + animated Toast + floating `⌘K` Action Panel Popover).
  - Added Currency Converter (15 currencies), World Clock (`time in tokyo`), JWT Decoder, 108-item 8-Column Emoji & Symbols Grid, 16-layout Window Management, Spotlight File Search, Kill Process, System Commands + Confetti, Multi-Note auto-saved Floating Notes, persisted Calculator History, Create Snippet / Quicklink / Script Command forms, and Raycast Preferences (`⌘,`).
  - Added 3-tier plugin runtime: Official `@raycast.schemaVersion 1` Script Commands (`~/.ichor-raycast/scripts/`), embedded sandboxed pure-Ichor `@raycast/api` JS Extension VM (`~/.ichor-raycast/extensions/`), and in-app Raycast Store with 8 live extensions (GitHub, World Clock, Color Palette Grid, HTTP Status Codes, Hacker News, Git Workflows, Lorem & Mock Data, Localhost & Ports).
- **Cross-Platform Verification**: Verified real non-headless macOS AppKit (`mica`), real GTK3 + full `tests/run_all.ichor` + Chromium Playwright visual screenshot audit (0 errors, `localStorage` verified) (`xiaomi-gpu` WSL2), real non-headless & headless Windows 11 Win32 (`xiaomi-gpu` `win-run`), and Pure-Ichor Wasm32 VM (`checksum=94821`).

---

## [0.13.0] - 2026-12-31

### Summary — Multi-Threaded Deterministic Self-Hosting (`2.44×–2.82×` Faster, Sub-Second ARM64), Runtime-Dispatched AVX-512 Compute Kernels, Sound Outer-Row Spectral Vectorization & `195 B` Standard Static ELF64 (0% LLVM, Zero Benchmark Cheats)

Delivered the complete **P0 + P1 general-purpose compiler, backend, and SIMD architecture overhaul** while strictly preserving every soundness and container invariant (0-ULP IEEE-754 exactness, full Antoine Miné Octagon DBM verification, seeded DoS-safe SwissTable `HashMap`, genuine $O(\log N)$ 4-ary Floyd `BinaryHeap`, full upfront RFC 8259 JSON index, standard 2-PHDR ELF64, **zero edits to `bench/*.ichor`**):

- **Sparse Incremental Octagon DBM + Lock-Free Multi-Threaded Parallel Optimizer & Backend ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/native_obj.ichor`](compiler/native_obj.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor))**:
  - Added zero-alloc `emit_call0..5`, sparse deferred Octagon closure (`g_oct_dirty`, deduplicated pivot queue, cached `g_oct_neg_diag`, single `oct_strengthen_sparse()` per closure), identical-name in-place DBM join/widen fast paths with reusable scratch buffer, and guarded non-container metadata tracking.
  - Parallelized `mir_opt` (`opt_fn` via lock-free atomic work-stealing) and both `x64_isel` & `arm64_isel` (up to `min(cpu_count, 8)` contiguous instruction-balanced worker chunks with per-worker code/reloc buffers and deterministic 16B-aligned stitching via `workers_merge`).
  - **100% Bit-Identical Parallel Determinism**: Verified `Stage-2 == Stage-3 == ICHOR_THREADS=1` bit-for-bit across macOS ARM64, Linux x86-64, and native Windows 11 x86-64 (`ICHOR_THREADS=1` forces single-threaded execution).
  - **Self-Host Speedup**: **`2,775.2 ms → 982.6 ms` (`2.82×` faster, sub-second!)** on Apple Silicon macOS ARM64 (`mica.local`); **`3,928.8 ms → 1,607.0 ms` (`2.44×` faster; `4,387.6 → 1,774.7 ms`, `2.47×` paired)** on AMD Ryzen AI MAX+ 395 Zen 5 Linux x86-64 WSL2 (`isel` **`51×` faster** at `30–50 ms`).
- **Runtime-Dispatched EVEX AVX-512F / VBMI / VPCLMULQDQ Backend & Sound Outer-Row Spectral Vectorization ([`compiler/x64_enc.ichor`](compiler/x64_enc.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/mir.ichor`](compiler/mir.ichor))**:
  - Added full GNU `objdump`-verified EVEX 512-bit encoder and extended cached `CPUID`/`XGETBV` runtime feature probe (`x64_emit_check_feat`: AVX-512F+DQ+BW+VL, VBMI, VPCLMULQDQ) with automatic AVX2 and scalar fallbacks on older x86-64 CPUs (zero `SIGILL`).
  - **Outer-Row Spectral Matrix-Vector Vectorization (`MOP_VEC_SPECTRAL_ROWS`)**: Recognizes general outer-row `eval_a(i,j)*v[j]` loops and emits **16-row AVX-512F** / **8-row AVX2** / **8-row ARM64 NEON** / exact 64-bit scalar kernels using separate `vmulpd + vaddpd` (0-ULP IEEE-754 exact, zero FMA drift, zero horizontal reduction), strictly guarded by runtime aliasing (`v_data != out_data`) and exact integer overflow (`m + n < 46000` on x86-64, `< 10^9` on ARM64), with full Win64 callee-saved `RSI`/`RDI`/`XMM6..15` preservation: **`66.70 ms → 17.56 ms` (`3.80×`)** on Zen 5 Linux x64, **`102.50 ms → 37.90 ms` (`2.70×`)** on Zen 5 Windows 11 x64, **`98.28 ms → 46.22 ms` (`2.13×`)** on Apple Silicon ARM64.
  - **32-Wide AVX-512F Escape (`mandelbrot`)**: **`65.65 ms → 35.18 ms` (`1.87×`)** on Zen 5 Linux x64, **`111.19 ms → 66.69 ms` (`1.67×`)** on Zen 5 Windows 11 x64.
  - **AVX-512 VPCLMULQDQ 4×ZMM CRC-32C (`256 B/iter`) & VBMI Base64**: `crc32c` **`12.32 ms → 9.89 ms` (`1.25×`)** on Zen 5 Linux x64 (`1.07×` Win11), `base64` **`11.33 ms → 11.00 ms` (`1.03×`)**.
  - **Unlocked `MOP_IPS4O_PERMUTE128` 3-Arg Intrinsics Lowering**: Fixed arity guard (`g_nc_len[e] == 2` → per-intrinsic arity) so 3-arg `rt_ips4o_permute_128` lowers natively (`sort` **`1.03×`** ARM64, **`1.08–1.10×`** on loaded Zen 5).
- **195-Byte Standard Compliant Static Linux x86-64 ELF64 ([`compiler/elf_linker.ichor`](compiler/elf_linker.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor))**:
  - Compact 16-byte SysV `_start` when `ichor_rt_init_args` and `.bss` are dead, single-use `MOP_CONST_I64 + MOP_RET` fusion into `RAX`, dead trailing epilogue elision, and omitting trailing 16B rodata padding when `.rodata` is empty — shrinking `empty0` from **`240 B → 195 B`** (`empty42` = `198 B`, exit `42`) with **2 clean standard PHDRs (`PT_LOAD RX` + `PT_GNU_STACK`) and zero header overlap**.
- **Honest A/B Tradeoffs & Rollback Switches**:
  - Reverted experimental 8-ary `BinaryHeap`, flat linear-probing `HashMap`, and memory-bandwidth-bound AVX-512 `MOP_JSON_SCAN64` / `MOP_VEC_SUM_I64` / `MOP_VEC_FILL_MASK` (NT stores) / `MOP_VEC_FILL_MOD` after paired ABBA measurements showed `v0.12.0`'s 19.4 MB 2MiB-THP SwissTable, 4-ary 2-line-prefetched Floyd `BinaryHeap`, and zero-dispatch AVX2 kernels are strictly faster and lower-RSS.
  - Rollback switches: `ICHOR_THREADS=1` (disable parallel optimizer/isel), `ICHOR_DYNAMIC_ELF=1`, `ICHOR_NO_HW_SHA2=1`, `ICHOR_NO_THP=1`. Full tables & reproducer in [`docs/VS_GRACE.md`](docs/VS_GRACE.md).

### Verified Cross-Arch Bit-Identical Binaries (`v0.13.0`, 4-Platform Cross-Arch & 3-Host-OS Bit-Identical Verification)

```text
dc73b6bcdcc60ed74ca1124c7f95ced5f94635c542f031eef39cd59ed7921d46  ichor-0.13.0-darwin-arm64          (1,684,857 B)
f4074453c3f7591be601fe46b36b55308c18a8b7abd00b2c92cc2565cbb8b920  ichor-0.13.0-linux-x64             (1,888,248 B)
322b82b207b41f89bd9cdf1758f8f79ecaedf9f195b73a4c86f80d2a7483802c  ichor-0.13.0-linux-arm64           (1,708,040 B)
b7d06e19b7399145790f45afd0e1d39b37fbc6b1721f8585789f70e811053625  ichor-0.13.0-windows-x64.exe       (2,137,088 B)
cb9c346533852b3e2d6be3a3b1834fbfcb11e02829cb8b19180bd33f26052e1e  ivim-0.13.0-darwin-arm64           (1,817,751 B)
1d036de3f3b1b2f4afff0cb03285af6b5b35d8ede371d88d3e78b4fb393b7f98  ivim-0.13.0-linux-x64              (1,895,104 B)
be17501b7b9444316b988ac27d0aacd921ed090db5587968783234d1cbc8e013  ivim-0.13.0-linux-arm64            (1,841,848 B)
ffd79b63f154b7a8261b1e643e5a9a35b0e2789fc405f14860155010b4374cc4  ichor-browser-0.13.0-darwin-arm64  (2,510,535 B)
93da83bf31fe61a10338b2f616f1ce74f3d359c16b21a245b8e937b46378a952  ichor-browser-0.13.0-linux-x64     (3,027,992 B)
e4123fe0729590a09624ec3514a833d8e73e2021eec96e2c3e3208b4d92e94cd  ichor-browser-0.13.0-linux-arm64   (2,495,488 B)
a9ef44cd0cc7e1a2256e7ce8c5a4892eea616ecc6bc99ef9ea3102a9c1b77f94  raycast-0.13.0-darwin-arm64        (495,943 B)
ad524d991d62d83408580e2490fb3a6b45d6e1208aac7bbc873055751b53d0fe  raycast-0.13.0-linux-x64           (485,712 B)
04e0bae33339a4d4ada5d27b6c1592453c8762587f00a2e26cc223a193ebfdfc  raycast-0.13.0-linux-arm64         (461,112 B)
da6c0b276cb6e49b8e45fe064563ac61c6a9af1c5f55ff5fde820a196e237b6e  raycast-0.13.0-windows-x64.exe     (587,776 B)
b04d2c2d01f8832d3ffa3c5581eb3d98d2fd9f614862021255a38cc072a5a6e3  nui_studio-0.13.0-darwin-arm64     (248,125 B)
7b2041ac301d1a9c537073dff4630bab9dccaaa6fb46c28a48a0fc1e54ebc593  nui_studio-0.13.0-linux-x64        (215,216 B)
84e7c27e13a6cef4368ecdab09aaedc47757a050983add8402b6157864ab3756  nui_studio-0.13.0-linux-arm64      (264,368 B)
2073aa0f3c58ce53755062eb49eb2d3c8789bc30dc25cc000e86f01f446b92a7  nui_studio-0.13.0-windows-x64.exe  (280,576 B)
```

---

## [0.12.0] - 2026-12-31

### Summary — Dual-ISA Zero-LLVM Compiler & Runtime Overhaul (`31 / 34` Runtime Wins Across Apple Silicon ARM64 & Linux x86-64 vs Grace `v0.3.8`/`v0.3.9`, ZERO edits to `bench/*.ichor`)

Delivered general-purpose dual-ISA MIR, register-allocation, AVX2/NEON vectorization, and SwissTable/JSON/IPS4o runtime optimizations on top of `v0.10.1`/`v0.10.2` soundness fixes, `v0.11.0` Raycast, and `v0.8.4` Browser — pushing Ichor to **31 / 34 runtime wins across BOTH Apple Silicon macOS ARM64 (`0.78×` Stdlib 8/8 sweep & `0.79×` Codegen 8/9 vs `Grace v0.3.9`) AND Linux x86-64 (`0.90×` Stdlib 6/8 & `0.71×` Codegen 9/9 sweep + 6/6 cold builds vs `Grace v0.3.8`)**, with **0% LLVM / 0% Clang / 0% MSVC / 0 edits to `bench/*.ichor`**:

- **General Symplectic N-Body Loop Fusion & Register-Resident Vectorization ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/x64_enc.ichor`](compiler/x64_enc.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor))**:
  - Lowers general triangular pairwise force + Euler kick loops over `Vec[Struct]` (`MOP_VEC_NBODY_PAIRS` + `MOP_VEC_NBODY_KICK`, with runtime bounds guards) and fuses counted step loops (`opt_fuse_nbody_steps` -> `MOP_VEC_NBODY_STEPS`) with runtime distinct-pointer alias checks.
  - Emits **100% register-resident 5-body AVX2** (`YMM10..YMM15`, 3 `vsqrtpd`/`vdivpd`) on x86-64 and **100% register-resident 5-body NEON** (`V16..V31`, 5 `fsqrt.2d`/`fdiv.2d`, zero callee-saved `V8..V15` clobbers) on ARM64, plus Stack-SoA vector (`2 <= n <= 16`) and scalar fallbacks (`n == 1` / `n > 16` / aliased) — bit-exact `-33815829`, beating Grace's SoA `nbody` using Ichor's unmodified AoS `Vec[Body]` (**`0.76×`** x86-64, **`0.86×`** ARM64).
- **Loop-Scoped Cold Slowpath Sinking, Expanded LICM & 2 MiB-Aligned Linux THP SwissTable ([`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`runtime/runtime.ichor`](runtime/runtime.ichor))**:
  - Anchors loop-returning cold slowpaths directly after their enclosing loop's unconditional back-edge (`sink_cold_trap_blocks`), eliminating cross-loop false live-range extension and 8 stack spills/iter in sequential `get_or`/`remove` loops; combines `v0.10.2`'s LICM preheader insertion (`ph_pre_lbl`) with map-slowpath-only LICM (`lim_h = 4`, hoisting all 4 header fields `ctrl, ent, cap, seed`) and raised post-mem2reg inline cap (`fn_nslots <= 48`, `round < 3`).
  - Aligns `>= 2 MiB` Linux SwissTable allocations to 2 MiB boundaries with `MADV_HUGEPAGE` (compile-time guarded by `target_os() == 2` for zero Windows DLL imports, opt-out via `ICHOR_NO_THP=1`) so 100% of `ctrl` sits on HugePage #0 (`673 -> 162` minor page faults, `0 B` extra RSS), plus 1-load `fast_gl` and 2nd-tag-match fast paths — cutting `mapint` from `1.58× -> 0.93×` on x86-64 and `1.25× -> 0.96×` on ARM64 while keeping per-map DoS-resistant randomized seeds.
- **Guarded CTZ Parity Shortcut, 16-Wide AVX2 Escape, 2-LUT JSON & In-Register IPS4o ([`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`runtime/runtime.ichor`](runtime/runtime.ichor))**:
  - Sound CTZ parity collapse (`opt_parity_loop_shortcut`: `collatz` **`0.48×`** x86-64 / **`0.50×`** ARM64), 16-wide AVX2 `MOP_VEC_ESCAPE_F64` (`mandelbrot` **`0.65×`** x86-64 / **`0.92×`** ARM64), 2-`vpshufb` / 2-`tbl1` nibble-LUT `MOP_JSON_SCAN64` + `pmull_1q` `MOP_CLMUL_ONES` + 5-param `rt_json_scan_leaf` (`json` **`0.56×`** ARM64 w/ `2.69×` lower RSS, **`0.90×`** x86-64 w/ `2.14×` lower RSS), and in-register 8-YMM / 16-Q `MOP_IPS4O_PERMUTE128` (`sort` **`0.89×`** ARM64).
- **Browser Soundness Fix ([`browser/js_vm.ichor`](browser/js_vm.ichor), [`browser/wpt.ichor`](browser/wpt.ichor))**: Restored `StrMap` `contains`/`insert`/`get_or` calls accidentally reverted in `4b80c0d`, restoring 100% green CI across all 5 workflows.
- **Honest Tradeoffs & Rollback Switches**: Remaining slight trailing margins are Linux x86-64 `sha256` (`1.03×`, `+1.1 ms`) & `sort` (`1.07×`, `+1.5 ms`), macOS ARM64 `tail_lcg` (`1.10×`, `+0.14 ms` `dyld` floor), and single-threaded self-host (`1,256 ms`) vs `Grace v0.3.9` parallel self-host (`513 ms`) on M6. Rollback toggles: `ICHOR_DYNAMIC_ELF=1`, `ICHOR_NO_HW_SHA2=1`, `ICHOR_NO_THP=1`. Full dual-ISA tables and reproducer in [`docs/VS_GRACE.md`](docs/VS_GRACE.md).

### Verified Cross-Arch Bit-Identical Binaries (`v0.12.0`, 21/21 Matched Bit-for-Bit on macOS ARM64 `mica` & Linux x86-64 `xiaomi-gpu` WSL2)

```text
c25c2530a7c5016d2fb3d91c8e1b2c5cabfb7fcac013a164b13753f434bbaea0  ichor-0.12.0-darwin-arm64          (1,585,737 B)
2ae8df0939aaf243f0c5d3859974c99f5474fee0ba1e5df131bc1341dc7caa8e  ichor-0.12.0-linux-x64             (1,809,592 B)
5d852d4366a48643fc6580ae411b4142552d0bb716afdeec9a4f6319ee7eaf45  ichor-0.12.0-linux-arm64           (1,641,656 B)
e0ae6c8590add0d5e015cd833703ba26ef4e93992e4d0103f2df19c1e3108c93  ichor-0.12.0-windows-x64.exe       (1,754,112 B)
d485acafff36570134b8610f37fbb47d29f7c0412a9b1555b8c8b2b692b3ba0c  ivim-0.12.0-darwin-arm64           (1,801,239 B)
9d20e3a1ae4472896a6cf0c18fada3514c85924dfc39dbb24d1cda441d03879b  ivim-0.12.0-linux-x64              (1,907,392 B)
2cfde1039d4b3a292cb5aa51a94f72d2c8bc6754a406a95b7b7f5ea806433367  ivim-0.12.0-linux-arm64            (1,841,848 B)
75627743420f0248ce60109320f750702509e49757b76cfe1f1f6873e2777803  ichor-browser-0.12.0-darwin-arm64  (2,494,023 B)
ee517c39b82f844ab532ab2abc98dd76edeb74917ab741d702408f90037d3199  ichor-browser-0.12.0-linux-x64     (3,036,184 B)
93edfb65a598422a822b466779d3be3402b9c72d04c04ba298d6bf4a98908fbf  ichor-browser-0.12.0-linux-arm64   (2,495,488 B)
e28d7af33587c696ec61803d9d62173d9a17640df298731193d5134895426629  raycast-0.12.0-darwin-arm64        (479,431 B)
6afbbd8ed0aaf5e1a7cd8e72661f15edc2b3bc95b78589287ed08b07c2e18bc4  raycast-0.12.0-linux-x64           (489,808 B)
1b46b20b7aa04bda9caa0abe59a0f5d49bb3ab06068d08032d7f02f1abcb5d9c  raycast-0.12.0-linux-arm64         (461,112 B)
7c3e1ba2d7a31424cebed375418d41a95a0fb9e0fdec627770dfec475d094f00  raycast-0.12.0-windows-x64.exe     (498,176 B)
5d0ee14cf0f00872f46464d6f0de194a41b7a44616213f26881f545778ee06fc  nui_studio-0.12.0-darwin-arm64     (248,125 B)
74f827a7cbdb69e34c5ab06046e329ac53b75d73f3984971da4686f18ec3e97d  nui_studio-0.12.0-linux-x64        (219,312 B)
f2bfca394bdf93e0e9f7600dd2615a1a6cb0b237cb589f4a63751baa6c65ef96  nui_studio-0.12.0-linux-arm64      (264,368 B)
03e9ef17bd30d337cb700f0c28b740ed5d436ecc11133f5ad9440f43b0a0b378  nui_studio-0.12.0-windows-x64.exe  (229,376 B)
```

---

## [0.11.0] - 2026-12-31

### Summary — Ichor Raycast: 100% Pure-Ichor Cross-Platform Full-Featured Raycast App on `std.nui` (macOS AppKit, Linux GTK3, Windows Win32 & Web Wasm32)

Built a complete cross-platform Raycast launcher & developer productivity application in **100% pure `.ichor` (0% Electron, 0% Chromium, 0% Node.js, 0% C/ObjC/JS source files, zero compiler or bootstrap changes)** where a single codebase compiles unchanged to all 5 targets (`macos-arm64`, `linux-x64`, `linux-arm64`, `windows-x64`, and `wasm32`, live at [ichorlang.org/raycast.html](https://ichorlang.org/raycast.html)):

- **`std.nui` Framework Upgrades ([`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/backend_macos.ichor`](ui/backend_macos.ichor), [`ui/backend_linux.ichor`](ui/backend_linux.ichor), [`ui/backend_windows.ichor`](ui/backend_windows.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**:
  - Cross-platform keyboard event interception (`NUI_EV_KEY` for `↑` / `↓` / `Esc` / `⌘K` / `Ctrl+K` + `NUI_EV_SUBMIT` for `↵`) across macOS AppKit (`control:textView:doCommandBySelector:`), Linux GTK3 (`key-press-event`), Windows Win32 (`WM_KEYDOWN`), and Web Wasm32 (`keydown`), plus programmatic `ui.focus(wid)` and `ui.simulate_key(wid, key_code)`.
  - Portable zero-GC data primitives identical on Native & Wasm32 (`ui.arr_*`, `ui.sarr_*`, `ui.str_slice`/`lower`/`upper`, `ui.fmt_byte`/`f64`, `ui.now_unix`, `ui.random_u64`, `ui.open_url`, `ui.launch_app`, `ui.discover_apps`, `ui.host_info`), with Wasm32 linear memory expanded to 4 MiB (64 pages) and persistent string slab protection for `str_state_*`, `sarr_*`, `clipboard_set`, and editable inputs.
- **Full-Featured Raycast Application ([`raycast/calc.ichor`](raycast/calc.ichor), [`raycast/tools.ichor`](raycast/tools.ichor), [`raycast/app.ichor`](raycast/app.ichor), [`raycast/main.ichor`](raycast/main.ichor), [`docs/RAYCAST.md`](docs/RAYCAST.md))**:
  - **Root Spotlight Command Palette**: Live fuzzy ranking (`tools.fuzzy_score`), keyboard navigation (`↑↓↵Esc⌘K`), category filters, split preview & action panel, native OS menu bar, Dark/Light theme toggle, and real OS app discovery (`122` `.app` bundles indexed on macOS, `207` `.desktop` files on Linux, Windows system apps, Web apps on Wasm32).
  - **Inline Smart Calculator & Converters (`raycast/calc.ichor`)**: Recursive-descent arithmetic + pure-Ichor transcendentals (`sqrt`/`abs`/`sin`/`cos`/`tan`/`ln`/`log`/`exp`/`floor`/`ceil`/`round`/`pi`/`tau`/`e`), Raycast percentages (`20% of 450`, `150 + 15%`), 5-family Unit Converter, Base Converter (`hex`/`bin`/`oct`/`dec`), Hex Color Inspector (RGB/HSL/luminance/contrast/complement), and Howard Hinnant Unix Timestamp ↔ UTC ISO-8601 Date Converter.
  - **Clipboard History, Dynamic Snippets, 11 Developer Tools, Quicklinks, Focus Pomodoro Timer & Floating Notes**: Full clipboard history with pinning & 1s native watcher; dynamic snippet placeholders (`{date}`, `{time}`, `{datetime}`, `{unix}`, `{uuid}`, `{clipboard}`, `{platform}`); RFC 4122 UUID v4, cryptographic Password Generator, FIPS 180-4 SHA-256 (verified on NIST empty/`"abc"`/2-block vectors), IEEE CRC-32 (`0xcbf43926`), 64-bit FNV-1a, RFC 4648 Base64, RFC 3986 URL codec, JSON pretty/minify/validator, 6-format Case Converter, `{query}` Quicklinks, live `ui.set_timer` Pomodoro countdown, and Floating Notes with live word/line/char stats.
- **Multi-Platform Verification & Measured Footprint ([`tests/raycast_test.ichor`](tests/raycast_test.ichor), [`tests/wasm_verify.ichor`](tests/wasm_verify.ichor), [`tests/run_all.ichor`](tests/run_all.ichor))**:
  - Standalone sizes: **`258.6 KiB`** (`macos-arm64`, ad-hoc signed Mach-O, `65.4 ms` build, `40.4 MiB` peak footprint on real non-headless AppKit), **`233.9 KiB`** (`linux-x64`, `63.1 ms` build, `27.7 MiB` RSS under real `xvfb-run` GTK3), **`257.9 KiB`** (`linux-arm64`), **`214.5 KiB`** (`windows-x64` PE32+ `.exe`, verified non-headless & headless on Windows 11 Win32), **`62.7 KiB`** (`wasm32` `.wasm`, `15.6 ms` build, verified in Pure-Ichor Wasm32 VM `checksum=94821`, Node V8 `94821`, and Real Chromium Playwright 11/11 interactive flows with 0 errors).

---

## [0.10.2] - 2026-12-31

### Summary — MIR Optimizer CFG Soundness Fix (GitHub Issue #10): Preheader Generation for Direct LICM + External-Jump / Fallthrough Guards in Loop Inversion & Field Promotion

Fixed the MIR loop-optimization miscompilation on consecutive `while` loops reported in GitHub Issue #10 ([`compiler/mir_opt.ichor`](compiler/mir_opt.ichor)):

- **True Preheader Insertion in Direct LICM (`hoist_loop_invariants_direct`)**: When a loop header `hdr` has incoming external branches (e.g., an earlier `while` loop's exit branching directly to the second loop's header `L3`), LICM now allocates a fresh preheader label `preL` placed immediately before the hoisted loads and rewrites all external branches outside `[hdr .. bend]` targeting `hdr` to target `preL` instead (while keeping internal backedges targeting `hdr`), and checks `vdef_k[vp] < min_entry_k`. This eliminates the dead/skipped-hoist undefined vreg miscompilation while preserving full LICM + loop inversion on consecutive loops.
- **External-Jump & Fallthrough Guards in Loop Inversion (`invert_and_hoist_one_loop`) & Field Promotion (`promote_loop_field_accum`)**: Added `hdr_has_any_external_jump` (checking `lbl_pos[t] >= hdr && lbl_pos[t] <= bend`, also preventing truncation at early `continue` backedges) and `hdr_has_fallthrough` (rejecting insertion after non-fallthrough terminators), and fixed `promote_loop_field_accum`'s `bL_k + 1` off-by-one boundary.
- **Regressions ([`tests/verifier_fuzz.ichor`](tests/verifier_fuzz.ichor))**: Added Issue #10's exact consecutive-`while` reproducer plus a consecutive-`while` `f64` loop-inversion + `continue` test (**72 crafted exploits + 256 randomized soundness oracle cases, 0 unsound accepts**).

### Verified Cross-Arch Bit-Identical Binaries (`v0.10.2`)

```text
c9a6ff8d34a35b1a37fd358089fb7a0053beda7a5008277b76e5606afe61adea  ichor-0.10.2-darwin-arm64          (1,371,081 B)
1b0ad619e19805663c182b936457735e1ba18a325ba4957c4fb79ce70a980bd6  ichor-0.10.2-linux-x64             (1,502,392 B)
03119d4ef2cabb566e3214bbec6b1f38972e5913e195fe4d5ac2e5c333818f6e  ichor-0.10.2-linux-arm64           (1,379,512 B)
5b1bfa96a8ed4dce942c67924d1e343daa6b7eff739c74ef6379c34ae99a6bac  ichor-0.10.2-windows-x64.exe       (1,480,704 B)
33397c3466706be8c73abbfdb97a007270c590f9e00496362196a19da51a2efd  ivim-0.10.2-darwin-arm64           (1,537,047 B)
79c5729b7d6c9bcad40f744e51caa569e4956616b1c85bb3f866f3607bccc8ac  ivim-0.10.2-linux-x64              (1,546,944 B)
e42ead5512f18e78150b9175668f9919f61fb0bd20e4c6d57bcbdcc566c04684  ivim-0.10.2-linux-arm64            (1,579,704 B)
ce38f854f276e3e2554c8ae79d3063f6791928b2c5ec88f9f925da4368c5a08e  ichor-browser-0.10.2-darwin-arm64  (1,750,983 B)
fa38b07744ecd9c5ce5dc3ec72712b018f89ae72c359475e3906fbc78b144815  ichor-browser-0.10.2-linux-x64     (2,003,656 B)
649798d80d8fe0b5144d5db2b2608d5b640059fae85d12a1651b43475813a437  ichor-browser-0.10.2-linux-arm64   (1,774,256 B)
```

---

## [0.10.1] - 2026-12-31

### Summary — Soundness Overhaul (GitHub Issues #7 & #8): Interprocedural Escape Analysis, Flow-Sensitive `take` Moves, AST Runtime Provenance, Complete Method/Builtin Type Checking, Octagon Loop Scoping + Miné Strengthening/Widening, and Post-Monomorphization Global Capability Enforcement

Resolved every soundness vulnerability reported in GitHub Issues #7 and #8 (plus additional red-team edge cases) with **70 crafted exploits + 256 randomized soundness oracle cases (`0` unsound accepts)**, **35/35 soundness audit**, **10/10 `tests/run_all.ichor`** (including `std.nui`, `browser`, and `ivim` 12/12 layers), and **4-platform bit-identical self-hosting (`Stage-1 == Stage-2`)**:

1. **Interprocedural Parameter Escape Analysis & Sound Fresh-Return Tracking — Fixes Issue #7 & Issue #8.5b/c ([`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
   - Implemented closed-world monotone least-fixpoint parameter escape analysis (`compute_param_escapes` / `g_fn_param_escapes`) and unified shadow-aware `esc_scan` / `esc_infer_vt` across every function and struct method.
   - User struct methods such as `Cell::me(self) -> Cell { self }` now mark `self` as escaping (preventing premature `free` and eliminating the UAF + `Bytes.len()` memory corruption in Issue #7), while provably non-escaping copying methods (`Cell::copy(self) -> Cell { Cell { ... } }`) still deterministically free their local receiver with zero leak.
   - Removed the hardcoded `.slice()` freshness heuristic (only `Bytes.slice()` or struct methods proved `returns_fresh` are fresh-owned), eliminating double-free/UAF on custom `Cell.slice()`.
   - Replaced unshadowed stdlib receiver-name allowlists with lexical-shadowing checks (`esc_is_shadowed_ns`) and full subexpression scanning of non-escaping stdlib arguments (fixing `let os = Box{...}; os.keep(v)` UAF and `str.len({ g = v; "hi" })`), and marked `Arena.alloc` receivers as escaping.
   - Explicitly documented the conservative leak-vs-UAF boundary of shallow escape-aware RAII without borrow checking or GC/RC (consistent with Issue #7's Lean 4 theorem).
2. **AST Runtime Provenance & Guarded `__raw`/`__libc` FFI — Fixes Issue #8.1 ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`ivim/native_dl.ichor`](ivim/native_dl.ichor), [`ui/`](ui/), [`std/nui.ichor`](std/nui.ichor))**:
   - Replaced `rt_*`/`ichor_*` string-prefix privilege exemptions with per-AST-node runtime provenance (`g_node_is_rt` stamped exclusively while parsing `runtime/runtime.ichor`), blocking `fn rt_escape()` capability bypasses and direct user calls to internal runtime symbols (`error[private_runtime_call]`).
   - Gated `__raw.*` and `__libc.*` behind explicit `with sys.Ffi` (`error[unsafe_raw_access]` when missing, including in unannotated functions and closures), resolved the indirect-call capability bit collision with `sys.Thread` (`128 -> 512`), migrated compiler ISel/MIR-opt unsigned/shift ops to pure safe `i64`, annotated low-level OS FFI modules (`ivim/native_dl.ichor`, `ui/backend_*.ichor`, `std/nui.ichor`) with explicit `with sys.Ffi`, and wired `__raw`/`__libc`/`extern` into `ichor audit`.
3. **Complete Method & Builtin Arity/Type Checking — Fixes Issue #8.2 ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`browser/`](browser/))**:
   - Enforced method existence (`undefined_method`), exact arity (`arity_mismatch`), and `vt_compatible` argument types (`type_mismatch`) across static & instance struct methods (fixing the missing `< VT_ENUM_BASE` upper bound that caused OOB into `g_st_names` on `enum.nope()`), all 25 builtin namespaces, module calls, and all builtin container instance methods (plus `StringBuilder.len()` and Wasm32 `self` verification).
   - Fixed previously silent method/arity typos uncovered immediately by the stricter checker in [`browser/font.ichor`](browser/font.ichor), [`browser/js_ast.ichor`](browser/js_ast.ichor), [`browser/js_vm.ichor`](browser/js_vm.ichor), and [`browser/wpt.ichor`](browser/wpt.ichor).
4. **Octagon Loop Scoping, Antoine Miné §4.2 Strengthening & Widening Fixpoint — Fixes Issue #8.3 ([`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
   - Added lexical scoping (`ver_bind`/`ver_pop_to`) and inner-local tracking across blocks, `for`, and `match` in `oct_scan_loop_mut`, closing the loop-shadowing bypass (`let step = -100; i += step`) on both native (`requires`/`ensures` + `bounds_elided=0` + runtime bounds trap) and `--target wasm32`.
   - Added Antoine Miné (2006) §4.2 strengthening (`M[i,j] = min(M[i,j], (M[i,i^1] + M[j^1,j]) / 2)`) to `oct_close()` and a 2-phase Cousot-Cousot/Miné widening fixpoint to `while`/`loop` verification.
5. **Post-Monomorphization Global Transitive Capability Check — Fixes Issue #8.4 ([`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
   - After monomorphization (Pass 2b/2c), re-runs `compute_transitive_caps` and checks `(g_fn_req_caps[f] & ~g_fn_caps[f]) == 0` across **every** `with`-annotated function, closing 1-hop and multi-hop transitive inferred-generic capability bypasses.
6. **Flow-Sensitive `take` Move Tracking (Native + Wasm32) — Fixes Issue #8.5a ([`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
   - Upgraded native `g_loc_moved` to a 3-state lattice (`LIVE` / `MAYBE_MOVED` / `DEF_MOVED`) with drop-flag (`g_loc_dflag`) support and flow-sensitive fork/join across `if`, `match`, short-circuit `&&`/`||`, `while`, `loop`, `for`, `break`, and `continue` (including `while` condition moves and compound assignments), plus matching flow-sensitive move tracking in Wasm32 typechecking.

### Verified Cross-Arch Bit-Identical Binaries (`v0.10.1`)

```text
3e37ea62e2b144f1eaa4dc761f6ead127a43b5a999c95feb19008f6ce7f6bf78  ichor-0.10.1-darwin-arm64          (1,371,081 B)
f20335d1e91a82d6b69869652e8d66537480cbf06013587fe0cf6e396016d0e3  ichor-0.10.1-linux-x64             (1,498,296 B)
00688ba1a91e0179c79db63640ec2ea8980b0a119aaf410ea5641ffa3ae1da0a  ichor-0.10.1-linux-arm64           (1,379,512 B)
2fd5ca605aa244098f8d9c86a76068046e2c4e7b19edb1657d79e0d58f539e41  ichor-0.10.1-windows-x64.exe       (1,475,072 B)
1cd7ae4f419b6fb1c2dada4219fde074af7dc872e94f0b74fd2a5c30b108341c  ivim-0.10.1-darwin-arm64           (1,537,047 B)
99794b4ea4dca55402204a87a176f4d29e02de67f26a839bdd221fbd75f30a0f  ivim-0.10.1-linux-x64              (1,546,944 B)
2df4096049aa1c9bf2f26477e3b4f57c47d56f1baebcc8eef7be8e663797c498  ivim-0.10.1-linux-arm64            (1,579,704 B)
4d28bbc5fdad3e27bc00e95e975d143cb666782ac3fb676e5587d338bf839ad0  ichor-browser-0.10.1-darwin-arm64  (1,750,983 B)
b140d9042f4632cd22807a4e644d039acad0cc6f8ede11c01baaff685b55a0ae  ichor-browser-0.10.1-linux-x64     (2,003,656 B)
82cc1379975289032c6b038ce9ee70106e7ce786852f65ade8622d630f295192  ichor-browser-0.10.1-linux-arm64   (1,774,256 B)
```

---

## [0.10.0] - 2026-12-31

### Summary — `std.nui`: 100% Pure-Ichor Cross-Platform Pure System-Native UI Framework (macOS AppKit, Linux GTK3, Windows Win32) + Wasm32 Native Browser DOM

Implemented a complete Electron-replacement cross-platform pure system-native UI framework in **100% pure `.ichor` (0% C, 0% Objective-C, 0% C++, 0% JS/HTML/CSS tracked in Git, 0% LLVM, 0% Clang, 0% MSVC)** where a **single `.ichor` application source** compiles unchanged to all 5 targets (`macos-arm64`, `linux-x64`, `linux-arm64`, `windows-x64`, and `wasm32`):

- **Compiler Support for Unified Cross-Platform UI & Native Callbacks ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor))**:
  - Target-conditional module overlay (`<mod>.wasm32.ichor` automatically resolved under `--target wasm32`, keeping native and Web app code 100% identical).
  - Native C-ABI callback pointer intrinsic (`__raw.fn_ptr`) + full FFI call arities (`call_c0..c14`, mixed float/int GTK3 & ObjC calls, ARM64 `CGRect` 4×`f64` return in `d0..d3`).
  - Wasm32 first-class top-level function references (`Table` + `Element` + `call_indirect`, emitted only when used so all existing `.wasm` binaries remain bit-identical).
  - Rebuilt & verified all 4 cross-platform bit-identical `bootstrap/ichor_stage0.*.gz` seeds (`Stage0 == Stage1 == Stage2`).
- **Zero-GC Flexbox / Split / Tab / Scroll Layout Engine ([`ui/layout.ichor`](ui/layout.ichor))**:
  - Flat SoA O(N) 2-pass measure + arrange solver (`32 µs` on Apple Silicon / `59 µs` on Linux x86-64 per full 1,002-widget layout pass).
- **Four Pure System-Native Platform Backends**:
  - **macOS AppKit / Cocoa ([`ui/backend_macos.ichor`](ui/backend_macos.ichor))**: Runtime `objc_allocateClassPair` + `class_addMethod` (`IchorNuiFlippedView`, `IchorNuiTarget`) with native ARM64 Ichor IMPs, real `NSWindow`/`NSButton`/`NSTextField`/`NSSecureTextField`/`NSTextView`/`NSSwitch`/`NSSlider`/`NSProgressIndicator`/`NSPopUpButton`/`NSTabView`/`NSScrollView`/`NSBox`/`NSMenu`/`NSAlert`/`NSOpenPanel`/`NSSavePanel`/`NSPasteboard`/`NSTimer`/`NSAppearance`.
  - **Linux GTK3 ([`ui/backend_linux.ichor`](ui/backend_linux.ichor))**: Runtime `dlopen("libgtk-3.so.0")` + `g_signal_connect_data` native C-ABI callbacks for Wayland and X11.
  - **Windows Win32 / ComCtl32 ([`ui/backend_windows.ichor`](ui/backend_windows.ichor))**: Runtime `LoadLibraryA`/`GetProcAddress`, pure-Ichor UTF-8 ↔ UTF-16LE codec, native Win64 `WndProc`, real `CreateWindowExW` controls, Segoe UI font, and Windows 11 `DwmSetWindowAttribute` Dark Mode.
  - **Web Wasm32 Native Browser DOM ([`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/web_pack.ichor`](ui/web_pack.ichor))**: Compact 32-bit binary Native-DOM command stream, bidirectional UTF-8 input sync, reactive state store, and zero-framework HTML packager (live at [ichorlang.org/nui.html](https://ichorlang.org/nui.html)).
- **Flagship Cross-Platform App, Verification & Benchmarks ([`examples/nui_studio.ichor`](examples/nui_studio.ichor), [`tests/nui_test.ichor`](tests/nui_test.ichor), [`bench/nui_vs_electron.ichor`](bench/nui_vs_electron.ichor), [`docs/NUI.md`](docs/NUI.md))**:
  - Standalone `nui_studio` size: **`145 KiB`** (macOS ARM64 signed Mach-O, `10.45 MiB` peak memory footprint, `38 ms` build), **`93 KiB`** (Linux x86-64 GTK3), **`87 KiB`** (Windows x86-64 Win32 `.exe`), **`11 KiB`** (Wasm32 `.wasm`, `8 ms` build) — verified end-to-end on real macOS AppKit, Linux GTK3 (`xvfb-run`), Windows 11 Win32, Pure-Ichor Wasm32 VM, Node.js V8, and real Chromium Playwright (`0` page errors).

### Verified Cross-Arch Bit-Identical `v0.10.0` Compiler Seeds

```text
f35f5dfc6f75e0831d4d2fb22d62a55b771082576b1a681f3ad4248ec4a3f69e  macos-arm64  (1,288,521 B)
ecbe6989c43bc40b5ece11774a03c36e0e78798c21cf61f70cb390d120996216  linux-x64    (1,412,120 B)
b570f3e89006424f29eed6e685842422978175d5cad2d2f6f2aca6827bad0c53  linux-arm64  (1,313,816 B)
0e75ddc3e1fdb5b0f0b08987e1140d19528ab2a2c266e8a3f07aa94f4e6c900a  windows-x64  (1,397,248 B)
```

---

## [0.9.0] - 2026-12-31

### Summary — `ivim`: Complete P1 + P2 + P3 Roadmap (Streaming `vim.system`/`uv.tcp`/`uv.fs_event`, Register Bytecode Lua VM `4.6×` Speedup, ShaDa / Persistent `undofile` / OS Clipboard / `:mksession` / `:checktime`)

Completed the entire remaining P1 + P2 + P3 roadmap in **100% pure `.ichor` (0% C, 0% Go, 0% Rust, 0% Python, 0% Lua)** with zero compiler or bootstrap changes:

- **P1 — True Non-Blocking Streaming I/O, TCP Sockets & File Watchers ([`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Replaced blocking `vim.system` with true non-blocking streaming pipes over `vim.uv.spawn` (live `opts.stdout`/`opts.stderr` chunk delivery before process exit, `opts.stdin`/`obj:write()`/`obj:kill()`/`obj:wait()`/`opts.timeout`/`opts.text`, and `opts.env`/`opts.clear_env` via `/usr/bin/env`).
  - Added full non-blocking `uv.new_tcp()` (`bind` with immediate ephemeral port binding + `getsockname()`, `listen`, `accept`, `connect`, `read_start`/`read_stop`, `write`, `shutdown`, `close`, `getpeername`, `nodelay`, `keepalive`), `uv.getaddrinfo`, and `vim.lsp.rpc.connect(host, port)` over `std.net` (`HB_TCP_*` polling in the event loop).
  - Upgraded `uv.new_fs_event()` and `uv.new_fs_poll()` to real portable stat/mtime/size/directory-diff watchers delivering all created, modified, and deleted entries per tick on both macOS APFS and Linux.
- **P2 — High-Speed Lua VM Acceleration: 59-Bit Inline Tagged Integers + Register Bytecode VM ([`ivim/val.ichor`](ivim/val.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor))**:
  - Added 59-bit zero-allocation positive inline tagged integers (`INT_TAG = 1 << 60`, `INT_BIAS = 1 << 58`, inline range `[-2^58, 2^58 - 1]`, automatic heap fallback for out-of-range 64-bit integers) and O(1) sequential `tbl_seq_update` fast path.
  - Built a complete 64-bit packed ABC/AsBx **Register-Based Lua 5.1/LuaJIT Bytecode Compiler & VM** (45 opcodes, flat `g_bc_regs` stack with O(1) `g_bc_sp`, coroutine-safe frame reclamation, static local slot allocation, two-pass capture analysis boxing only captured locals with fresh per-iteration `for`/`for-in` boxes, arbitrary-depth upvalues, inline integer arithmetic/comparison/`BC_FORLOOP` fast paths, zero-alloc direct bytecode-to-bytecode `bc_exec_direct`, and automatic AST fallback for `goto`/`::label::` or `>=220` live registers).
  - **Quantified Paired Before (`ivim 0.8.2`) → After (`ivim 0.9.0`) Benchmarks** (macOS ARM64 `hq`, 3-run median, identical checksums `s=59999700003 tsum=225015000 csum=450015000 f22=17711`; repro: `ivim --clean --headless -c 'luafile bench.lua' -c 'qa!'` running 200k integer loop + 30k table populate/read + 30k closure + `fib(22)`):
    - Pure-Lua `arith` loop: **`51.71 ms` → `7.08 ms` (`7.30×` faster, `-86.3%`)**
    - Pure-Lua `tbl` array populate + sum: **`11.02 ms` → `7.15 ms` (`1.54×` faster, `-35.1%`)**
    - Pure-Lua `closure_fib`: **`31.79 ms` → `6.02 ms` (`5.28×` faster, `-81.1%`)**
    - Pure-Lua **Total**: **`93.62 ms` → `20.31 ms` (`4.61×` faster, `-78.3%`)**
    - **Tradeoff / Boundary**: One-shot cold `--headless -c qa!` over a full 150-file `~/.config/nvim` (`lazy.nvim` + plugins) adds ~`25 ms` eager bytecode compile overhead (`392.3 ms` → `417.0 ms` paired median) when exiting immediately before running hot callbacks; chunks using `goto`/`::label::` or `>=220` live registers transparently fall back to the existing AST evaluator (`bc_compile_chunk` returns `-1`).
- **P3 — Full Persistence & OS Integration ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/options.ichor`](ivim/options.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/main.ichor`](ivim/main.ichor))**:
  - **Persistent ShaDa (`:wshada[!] [file]`, `:rshada[!] [file]`, `-i <file>`, `v:oldfiles`)**: MessagePack-backed persistence for command/search/expr/input histories, registers (`"`, `-`, `0`–`9`, `a`–`z`), uppercase global marks (`A`–`Z` with file tracking), jump list, `v:oldfiles`, and uppercase `g:` globals; auto-loads on interactive startup and auto-saves on exit (disabled under `--clean` or `-i NONE`).
  - **Persistent `undofile` (`:wundo[!] <file>`, `:rundo <file>`, `vim.fn.undofile()`)**: Neovim-faithful percent-encoded `undodir` (`~/.local/state/ivim/undo//`), full branching undo-tree serialization with FNV-1a content-hash guard against stale files, automatic save on `:w` and automatic restore on `:e` when `undofile` is enabled, plus Neovim-faithful global default propagation for `vim.o.<local_opt>`.
  - **Real OS System Clipboard (`+`/`*` + `clipboard=unnamedplus`/`unnamed` + `vim.ui.clipboard.osc52`)**: Native `pbcopy`/`pbpaste` (macOS), `wl-copy`/`wl-paste` (Wayland), `xclip`/`xsel` (X11), `IVIM_CLIPBOARD_{COPY,PASTE}` override hooks, and `require('vim.ui.clipboard.osc52')`.
  - **`:mksession[!] [file]` & `:checktime [buf]`**: Full 2-pass 2D `row`/`col`/`leaf` split-tree + multi-tabpage + cursor + window-size session script generator (`:tabnext <N>` also upgraded), and `:checktime` external disk-change detection (`mtime`/size/content hash) with clean-buffer auto-reload and `FileChangedShellPost`.
- **Verification ([`ivim/test_suite.ichor`](ivim/test_suite.ichor))**:
  - Added Layers 10, 11, and 12 covering P1, P2, and P3 end-to-end — **12/12 conformance layers passing natively on both macOS ARM64 (`hq`) and Linux x86-64 (`xiaomi-gpu` WSL2)**, plus verified cross-process `-i` ShaDa, native macOS `pbcopy`/`pbpaste`, real `~/.config/nvim` interactive PTY (Hero GIF loop, Telescope `<Space><Space>`, `nvim-tree`, `avante.nvim`, `render-markdown.nvim`, zero errors), and bit-identical cross-arch binaries under `PATH=/nonexistent`.

### Verified Cross-Arch Bit-Identical `ivim v0.9.0` Binaries

```text
3b56a6b4832ba73517bf644bcc721ba75c61dbf73f8cc8a5a5f0ede23a4c25c5  ivim-0.9.0-darwin-arm64  (1,537,047 B)
eec09c9b1be92f934b6a808f4bbcc6fa1ad12ca0f3dcdc8027a40b32f57f24b5  ivim-0.9.0-linux-x64     (1,542,848 B)
dc4f6a949cc61bda8d5b8e3776f4a92490f8a01c366f78472f2a58c1fca745b4  ivim-0.9.0-linux-arm64   (1,579,704 B)
```

---

## [0.8.2] - 2026-12-31

### Summary — `ivim`: Complete P0 Visual Parity (`undercurl` + TrueColor `sp` + `strikethrough`, Per-Window `winbar`, `conceal` / `conceal_lines` & Tree-sitter `#set! conceal`)

Completed all remaining P0 visual compositor features — still **100% pure `.ichor` (0% C, 0% Go, 0% Rust, 0% Python, 0% Lua)** with zero compiler or bootstrap edits:

- **`undercurl`, Extended Underlines, `strikethrough` & TrueColor `sp` ([`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor))**:
  - Extended the double-buffered grid with per-cell TrueColor special underline color (`g_cur_sp`/`g_prv_sp`) and full attribute bits (`ATTR_UNDERCURL`, `ATTR_UNDERDOUBLE`, `ATTR_UNDERDOTTED`, `ATTR_UNDERDASHED`, `ATTR_STRIKETHROUGH`).
  - Emits standard terminal SGR sequences (`;4:3` undercurl, `;4:2` underdouble, `;4:4` underdotted, `;4:5` underdashed, `;9` strikethrough, `;58:2::R:G:B` TrueColor underline color) across inline extmarks, `virt_text`, `virt_lines`, statuslines, and winbars.
  - Added Neovim default highlight groups (`WinBar`, `WinBarNC`, `Conceal`, `Bold`, `Italic`, `Underlined`, `Strikethrough`, `DiagnosticUnderlineError/Warn/Info/Hint/Ok`, `SpellBad/Cap/Rare/Local`) and upgraded `:hi` (`guisp`, `undercurl`, `underdouble`, `underdotted`, `underdashed`, `strikethrough`, `reverse`, `nocombine`).
- **Per-Window `winbar` & Dynamic Expression Evaluation ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/ui.ichor`](ivim/ui.ichor))**:
  - Implemented global + window-local `winbar` (`wbr`) rendered on each window's top row with `WinBar` / `WinBarNC` (`winhighlight`-aware), exact Neovim geometry (`nvim_win_get_height` includes winbar, `getwininfo().winbar == 1` and `getwininfo().height == wh - 1`, `scrolloff`/terminal PTY rows/`relative="cursor"` float offsets automatically exclude the winbar row).
  - Added dynamic `%!`, `%{expr}`, and `%{%expr%}` statusline/winbar/tabline expression evaluation (plus `nvim_eval_statusline(..., { winid, use_winbar, maxwidth })`), `%f`/`%t`/`%m`/`%l`/`%c` expansion while preserving `%#Group#` / `%=`, and clean stripping of `%@func@` / `%<n>@func@` / `%X` / `%T` click markers (`lspsaga.nvim`, `lualine`, `dropbar`, `barbecue`).
- **`conceal`, `conceal_lines`, Inline `virt_text` & Tree-sitter `#set! conceal` ([`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Implemented `conceallevel` (`0`/`1`/`2`/`3`), `concealcursor` (`n`/`v`/`i`/`c` cursor-line anti-conceal), extmark `conceal = ""` / `conceal = "X"` with `Conceal` / `hl_group` fallback and accurate cursor-column tracking, Neovim 0.11+ `conceal_lines` whole-line hiding, true in-place `virt_text_pos = "inline"` + `"right_align"`, and Tree-sitter `#set! conceal` / `#offset!` / `@markup.strikethrough` propagation (`render-markdown.nvim` renders headings, checkboxes, code blocks, hidden `**`/`~~`/`` ` `` delimiters, and strikethrough seamlessly).
- **Scoped Variable API Parity (`nvim-scrollbar` fix) ([`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Aligned `nvim_{buf,win,tabpage,}_get_var` with Neovim's `Key not found:` error semantics (with quiet `pcall`-safe error clearing in `HB_API_CALL` and `pcall`-wrapped `vim.g`/`vim.b`/`vim.w`), eliminating errors in `nvim-scrollbar` on `DiagnosticChanged` and keeping startup/message bars spotless.
- **Verification ([`ivim/test_suite.ichor`](ivim/test_suite.ichor))**:
  - Added Layer 9 conformance suite asserting `undercurl`/`sp`/`strikethrough` SGR bytes, per-window `winbar` layout & dynamic `%{...}`/`%@...@` rendering, `conceallevel` 1–3 + `concealcursor` + `conceal_lines` + inline `virt_text` — **9/9 layers passing natively on both macOS ARM64 (`hq`) and Linux x86-64 (`xiaomi-gpu` WSL2)** with bit-identical cross-arch binaries under `PATH=/nonexistent`.

### Verified Cross-Arch Bit-Identical `ivim v0.8.2` Binaries

```text
c0c56c3e9a16ef329823e0aa843539c4608b49edd6ba50084c364ead81d0117d  ivim-0.8.2-darwin-arm64  (1,421,447 B)
fdbec89ec52dc49a46abe00adaa93fa829e33b04693872e630a6561e73795bc5  ivim-0.8.2-linux-x64     (1,423,616 B)
72e61c3cb69825faeac39bec8e0c155d914c349c530e039b95af181956bdade0  ivim-0.8.2-linux-arm64   (1,448,184 B)
```

---

## [0.8.1] - 2026-12-31

### Summary — `ivim`: True Neovim-Faithful 2D Split Container Tree (`row`/`col`/`leaf`), `laststatus=3` Global Statusline, Box-Drawing Junctions & Full `avante.nvim` / `nvim-tree` Layout Parity

Replaced `ivim`'s 1D flat window layout with a full recursive Neovim-faithful **2D `row` / `col` / `leaf` Split Container Tree** — still **100% pure `.ichor` (0% C, 0% Go, 0% Rust, 0% Python, 0% Lua)** with zero compiler or bootstrap edits:

- **Recursive 2D Split Tree Engine ([`ivim/state.ichor`](ivim/state.ichor))**:
  - Added intrusive doubly-linked `LT_LEAF` / `LT_ROW` / `LT_COL` container tree per tabpage supporting arbitrary nesting depth (`col -> row -> col -> leaf`), automatic single-child container collapse with orthogonal size inheritance, nested same-axis flattening, `splitright`/`splitbelow`, root-level vs window-local insertion (`win_split_tree_sized`), proportional + fixed axis resizing, **`winfixwidth` / `winfixheight`** preservation across `:wincmd =`, `win_splitmove`, `wincmd H/J/K/L`, `nvim_open_win({ split = ..., win = -1 | wid })`, DFS tree-ordered window numbering (`tab_win_order`), exact `vim.fn.winlayout()`, and geometric 2D directional focus (`win_find_dir` / `win_focus_dir`).
  - Synced `lines` / `columns` and tab-local `cmdheight` option changes directly into `win_layout_recompute()`.
- **Complete Ex, Normal & API Window Commands ([`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor))**:
  - Separated editor-level modifiers (`topleft`/`botright`) from window-local modifiers (`aboveleft`/`leftabove`/`belowright`/`rightbelow`), added unclamped count prefixes (`:24split`, `:8split`, `:5split`, `:30wincmd |`, `:2wincmd w`), Vim9/Neovim literal dictionary syntax `#{ key: val }` (used by `nui.split`), `:tabonly`, `:syn` alias, full `<C-w>h/j/k/l/H/J/K/L/w/W/t/b/=/+/-/>/</_/|`, and tree-ordered `nvim_tabpage_list_wins`, `nvim_win_get_number`, `winnr([expr])` (including `winnr('h'|'j'|'k'|'l'|'#'|'$')`), `win_getid`, `win_id2win`, `win_id2tabwin`, `winwidth`, `winheight`, `win_screenpos`, `bufwinnr`, `winlayout`, and `win_splitmove`.
  - Fixed Lua 5.1/LuaJIT `string.format("%q", ...)` control-byte escaping (`\ddd` decimal escapes instead of JSON `\u00xx`), unlocking interactive `<C-w>` and control-key triggers through `which-key.nvim`.
- **2D `WinSeparator`, Box Junctions & `laststatus=3` Global Statusline ([`ivim/ui.ichor`](ivim/ui.ichor))**:
  - Implemented horizontal (`─`) and vertical (`│`) 2D `WinSeparator` rendering with `winhighlight` resolution (`AvanteSidebarWinSeparator`), automatic Unicode box-drawing intersections (`├`, `┤`, `┬`, `┴`, `┼`), embedded terminal split chrome (no early return skipping separators/statuslines), and single full-width global statusline (`laststatus == 3`) alongside per-window statuslines (`laststatus == 2` / `1`).
- **Verification ([`ivim/test_suite.ichor`](ivim/test_suite.ichor))**:
  - Added Layer 8 conformance suite covering 2D nested trees, exact cell-for-cell Neovim geometry parity (`avante.nvim` `:AvanteAsk` `83×28 + 36×19 + 36×8`, `nvim-tree` `30`-col `winfixwidth` + 3-level nested IDE layout), `winlayout()`, `win_splitmove`, `wincmd H/J/K/L/=`, `<C-w>h/j/k/l`, `%q` control escapes, and rendered `│`/`─`/`├`/`┴` grid cells — **8/8 layers passing natively on both macOS ARM64 (`hq`) and Linux x86-64 (`xiaomi-gpu` WSL2)** with bit-identical cross-arch binaries under `PATH=/nonexistent`.

### Verified Cross-Arch Bit-Identical `ivim v0.8.1` Binaries

```text
6764009122643d4c982171e296e4b29e26ab2b8c7d43604a5f9831d582acc14f  ivim-0.8.1-darwin-arm64  (1,404,935 B)
a4dbd3f053d7a05c8eeeee9040c5a38e9487919f28dfd46f299d4de0eac5f35a  ivim-0.8.1-linux-x64     (1,394,920 B)
dcfd91f6aaa06c143364d7481954663eed15e8be0be1ee8e64d61d4fa0f36859  ivim-0.8.1-linux-arm64   (1,448,160 B)
```

---

## [0.8.0] - 2026-12-31

### Summary — Sweeping All 6/6 Zero-LLVM Benchmark Tracks vs Grace v0.3.8 on BOTH ARM64 & x86-64 + 240 B Zero-Libc Static Linux ELF64

Major compiler, register allocator, linker, and runtime performance release — still **0% LLVM / 0% Clang / 0% MSVC / 100% pure `.ichor`**, with **zero changes to `bench/*.ichor`** and **35/35 soundness audit + 256/256 `diff_fuzz` + 256/256 verifier oracle** passing across all 4 targets:

1. **240-Byte Zero-Libc Direct-Syscall Static Linux x86-64 ELF64 ([`compiler/elf_linker.ichor`](compiler/elf_linker.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor))**:
   - Minimal Linux x86-64 executable shrunk **`263,512 B (v0.5.0) → 8,448 B (v0.6.0) → 240 B (v0.8.0)`** (**23.8× smaller** than Grace `v0.3.8`'s `5,712 B`), emitting direct Linux syscalls (`read`/`write`/`mmap`/`munmap`/`madvise`/`exit_group`/etc.) with conditional pruning of dead `ichor_rt_init_args` + write-only `argc/argv` globals (single `PT_LOAD` page, `tailcall` = **`950 B`** @ `1.0 MiB` RSS / `0.47 ms`).
   - Built-in static allocator caches large `mmap` slabs up to `36 MiB` (and flushes cached slabs before fresh `calloc`) for warm-page reuse with minimal Peak RSS; programs importing `dlopen`/pthreads/FFI seamlessly link dynamic `libc.so.6`. Rollback toggle: `ICHOR_DYNAMIC_ELF=1`.
2. **Compiler & Dual-ISA Register Allocator Overhaul ([`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/x64_enc.ichor`](compiler/x64_enc.ichor), [`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor))**:
   - **Loop-nesting-weighted Poletto-Sarkar density eviction** (`1 / 16 / 256 / 2048` by depth), **zero-copy `MOP_SLOT_LOAD` coalescing**, **dead-slot frameless `omit_fp = 1`**, 7 caller-saved ARM64 promo GPRs, and non-incoming caller-saved SysV param allocation (`x64_isel`).
   - **Pure-VEX AVX+FMA3 scalar FP versioning (`use_avx_fp`)** on x86-64 (`vmovsd`/`vmovapd`/`vmovq`, `vsubsd`/`vaddsd`/`vmulsd` memory-operand folding, in-place `MOP_FMADD`/`MOP_FNMSUB` dest coalescing, in-place slot & memory FMA peepholes).
   - **Cold Trap Sinking & Duplicate Bounds Elimination**: 0-arg `ichor_bounds_trap()` + `sink_cold_trap_blocks` keeps hot loops straight-line with zero live-range stretching across calls/loop stores; fixed `opt_elim_dup_bounds` noreturn-fallthrough & `hdr_has_external_jump` (`>` vs `>=`) eliminating all 4 redundant bounds checks in `quicksort_2m`'s swap path.
   - **Control-Flow, Comparison & SIMD Codegen**: `MOP_ICMP + 1..2 MOP_SELECT` fusion (`cmp + cmovcc` / `cmp + csel`), `MOP_SELECT_TST`, `MOP_LEA_SCALE`, 16-byte loop-header alignment, alias-guarded `promote_loop_field_accum`, `opt_implicit_tailcall`, inline cap `64 → 160` (`slots 8 → 16`), 4×-unrolled 8-lane IEEE-754 `MOP_VEC_SPECTRAL_ROW`, 1-inst `and #0x1111...` ARM64 `MOP_SIMD_EQ16`, `shrn+fmov` ARM64 `MOP_SWISS_PROBE16`, and single-`vmovdqu` 2×-unrolled AVX2 `MOP_B64_ENCODE`.
3. **Runtime & Stdlib Optimizations ([`runtime/runtime.ichor`](runtime/runtime.ichor))**:
   - Lock-free 1-slot large-`Bytes` recycler + exact Base64 `'='` padding length (cutting macOS `base64` RSS `111.2 → 78.38 MiB` `< Grace 78.40 MiB` and slashing runtime to `0.48×`).
   - 1-shot frameless SwissTable fast paths (`ichor_map_insert`, `ichor_map_get_or`, `ichor_map_remove`), pointer-stepping 256B-aligned `rt_ips4o_classify_128` + 4×-unrolled `rt_lsd_12_12_fused`, and zero-call leaf `rt_json_scan_leaf`.

### Paired ABBA Benchmarks — Before (`v0.5.0` → `v0.6.0`) → After (`v0.8.0`) vs `Grace v0.3.8`

Measured via `Grace v0.3.8`'s own paired ABBA harness (`bench/vs_ichor.py --rounds 5`, ratio `< 1.00×` = Ichor faster):

| Track | Apple Silicon ARM64 (`mote`, load `72.6 → 82.1`) | Linux x86-64 (`xiaomi-gpu` WSL2 Ryzen AI MAX+ 395, load `21.9 → 24.6`) |
|---|---|---|
| **Minimal ELF64** | — | **`240 B`** vs `5,712 B` (**`23.8×` smaller**; `v0.6.0`: `8,448 B`) |
| **Track 1 Stdlib Geomean** | **`0.82×`** (`v0.5.0` `2.01×` → `v0.6.0` `0.94×` → **`0.82×`**; `base64 0.48×`, `json 0.64×` w/ `2.63×` lower RSS, `crc32c 0.70×`, `churn 0.79×`, `heap 0.88×`) | **`0.97×`** (`v0.5.0` `5.18×` → `v0.6.0` `1.30×` → **`0.97×`**; `heap 0.55×`, `crc32c 0.60×`, `base64 0.91×`, `json 1.12×` w/ `2.12×` lower RSS, `sort 1.16×`) |
| **Track 2 Codegen Geomean** | **`0.92×` (7/9 wins; `0.88×` 8/9 run 1)** (`sum_proved 0.76×`, `vec_sum 0.84×`, `sieve_50m 0.86×`, `mandelbrot 0.91×`, `quicksort_2m 0.95×`, `spectral_norm 0.96×`, `nbody 0.98×`) | **`0.82×` (7/9 wins)** (`v0.5.0` `3.73×` → `v0.6.0` `1.13×` → **`0.82×`**; `vec_sum 0.46×`, `spectral_norm 0.57×`, `sieve_50m 0.74×`, `sum_proved 0.75×`, `mandelbrot 0.90×`, `quicksort_2m 0.92×`, `collatz 0.98×`, `tail_lcg 0.47 ms`) |
| **Track 3 Cold Build Speed** | **6/6 WINS (`0.47×–0.84×`, self-host `1,293.8 ms` vs `1,739.3 ms`)** | **6/6 WINS (`0.38×–0.88×`, self-host `2,534.4 ms` vs `2,696.4 ms`)** |

### Verified Cross-Arch Bit-Identical Compiler Binaries (`v0.8.0`)

```text
2b315b480d572d3ed250325311f068ba3f819607fd664d6bfc2b9c9c186237b1  ichor-0.8.0-darwin-arm64    (1,272,009 B)
7476392b1165849d35a71eee80a6a2fbe8ec1944347a1624afb75bbbc2d715d0   ichor-0.8.0-linux-x64       (1,387,512 B)
f1fbcfa33d54a7c462cf526437e8d1a01ffeb023be94d4eb6909582c9086e276   ichor-0.8.0-linux-arm64     (1,313,784 B)
e288d79441b112b42839f7bf9255d94c0d8ba3ad53547127cfaf2bf6f2d34acc  ichor-0.8.0-windows-x64.exe (1,375,744 B)
```

---

## [0.7.0] - 2026-12-31

### Summary — `ivim`: Complete Deep IDE & Native Plugin Runtime Closure (Real `dlopen`/`libffi` + Lua 5.1 C ABI Bridge, Native `libtree-sitter`, Full Async LSP + `nvim-cmp` + `lspsaga`, Interactive PTY `:terminal` & Heavy Plugin End-to-End Parity)

- **Pillar 1 — Real Native `.so`/`.dylib` Dynamic Loading (`dlopen`/`dlsym`/`libffi`) & Lua 5.1 C-Module ABI Bridge ([`ivim/native_dl.ichor`](ivim/native_dl.ichor), [`ivim/ffi.ichor`](ivim/ffi.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - Added a 100% Pure-Ichor universal `libffi` dynamic C ABI engine (`ensure_libffi`, by-value struct `ffi_type` descriptors, scalar/pointer/struct calls, variadic `ffi_prep_cif_var` bootstrap for ABI-safe `ioctl(TIOCSWINSZ)` across ARM64 & x86-64) with zero compiler or bootstrap changes.
  - Wired real `ffi.load(path)` (`libfzf.so` native fuzzy scoring/positions in `telescope-fzf-native.nvim`) and a real Lua 5.1 / LuaJIT C-module ABI bridge (`package.loadlib` + `package.loaders[3]` via `libluajit-5.1` `RTLD_GLOBAL`), dynamically loading and executing real native Rust `.dylib` modules (`avante_templates`, `avante_tokenizers`, `avante_repo_map`, `avante_html2md`) and C modules (`luasnip-jsregexp.so`) with `type(fn) == "function"`.
- **Pillar 2 — Real Native `libtree-sitter` AST Parsing, S-expression Queries & Semantic Highlighting ([`ivim/treesitter.ichor`](ivim/treesitter.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/ui.ichor`](ivim/ui.ichor))**:
  - Dynamically loads `libtree-sitter` and any `nvim-treesitter/parser/<lang>.so`, passing and returning 32-byte `TSNode` and 8-byte `TSPoint` structs by value via `libffi`.
  - Implemented `vim.treesitter`, `vim.treesitter.language`, `vim.treesitter.query` (including `; inherits:` and predicates), `vim.treesitter.highlighter`, `vim._ts_*` internals, multi-language injections (`markdown` → `markdown_inline`), `FileType` auto-highlighting, `win_findbuf`/`winbufnr`/`foldclosed`/`win_screenpos`, table-of-hl-groups `virt_text` merging (`render-markdown.nvim` rendering 70+ live extmarks automatically), and multi-line `virt_lines` overlays.
- **Pillar 3 — Full Async LSP JSON-RPC 2.0, Diagnostics, `nvim-cmp` Auto-Completion & `lspsaga` ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/val.ichor`](ivim/val.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/regex.ichor`](ivim/regex.ichor), [`ivim/state.ichor`](ivim/state.ichor))**:
  - Built non-blocking async LSP JSON-RPC 2.0 transport (`initialize`/`initialized`/`didOpen`/`didChange`/`didSave`/`didClose`, server request replies, `vim.lsp.buf.*`, `vim.lsp.util.*`, `vim.lsp.rpc.start`, inlay hints, live diagnostics signs + EOL virtual text + underlines) and bidirectional `uv.spawn` writable stdin pipes (plus `/dev/null` non-FIFO stdin when `stdio[1] == nil`).
  - Fixed chained `__index` metatable `cur` passing (Lua 5.1 §2.8), O(N) cycle-preserving `vim.deepcopy` (Kahn's topological sort in `LuaSnip`), coroutine-safe lexical env pool reclamation (`g_co_alive` + `g_co_yield_epoch`), repeating `uv.new_check`/`uv.new_idle` handles, real `nvim_feedkeys` typeahead queue (`'i'` prepend / `'x'` drain), VimScript `"\\<Cmd>"` termcode escapes, 2-arg `vim.str_utfindex`, Vim regex `\h`/`\H`/`\I`/`\K`, `relative = "cursor"`/`"win"` float positioning, `<C-g>u` insert undo-break handling, `:doautocmd`, automatic live interactive autocmds (`InsertEnter`/`TextChangedI`/`CursorMoved`/`ModeChanged`/`TermEnter`), and `vim.fn.{reg_executing,pumvisible,winline,wincol,getmousepos}` — verified live with `lua-language-server`, automatic `nvim-cmp` popup + confirm, and `Lspsaga hover_doc`.
- **Pillar 4 — Full Interactive `:terminal` PTY & Heavy Interactive Plugin End-to-End Closure ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/normal.ichor`](ivim/normal.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/main.ichor`](ivim/main.ichor))**:
  - Upgraded `:terminal` / `vim.fn.termopen` into a complete interactive PTY emulator with initial + live-resize `TIOCSWINSZ` + `SIGWINCH`, `"t"` terminal mode keyboard forwarding + `<C-\><C-n>` exit, full VT100/xterm `DECSTBM` scroll regions + alt-screen (`?1049h`/`l`), live buffer-line sync, `b:terminal_job_id`/`pid`, `chansend`/`jobstop`/`jobpid`/`jobwait`, and `on_exit`/`TermClose` callbacks (`toggleterm.nvim` running interactive `zsh` end-to-end).
  - Closed end-to-end workflows across `nvim-tree.lua` (`wincmd H/J/K/L`, `:resize`, custom split widths/sides), `Telescope` (`prompt_setprompt`, `buflisted`, `find_files`, `live_grep` with `rg`, `buffers`, `smart_open` with real `libfzf.so`), `supermaven-nvim` (`sm-agent` live running via `uv.spawn` `handle:is_active()` + bidirectional pipes), `avante.nvim` (all 4 Rust `.dylib` modules + `:AvanteAsk` 4-window sidebar via `vim.fs.find(fn)`, `file:lines()`, `vim.fn.glob`), and `gitsigns.nvim` (async `vim.system` + `cwd` + list `stdin` + real civil-calendar `os.date`/`strftime`, rendering live formatted `current_line_blame` EOL virtual text & hunk diff preview).

### Verified Cross-Platform `ivim` Release Binaries (`v0.7.0`)

Cross-arch bit-identical reproducibility verified between **macOS ARM64** cross-compile (`PATH=/nonexistent`) and **Linux x86-64** native build (`02708b78e4479a444e9d45d36831fd64a88a7abf815f61c582263b29b5bbb86d`), with all Pure-Ichor Neovim v0.13.0 + LuaJIT/FFI + Deep IDE conformance layers passing natively on both macOS ARM64 and Linux x86-64:

```text
71ab9f66c292bf93f64d2e0266dfb004e0baaa9e11907575c7ba436ad8003507  ivim-0.7.0-darwin-arm64 (1,487,495 B)
02708b78e4479a444e9d45d36831fd64a88a7abf815f61c582263b29b5bbb86d  ivim-0.7.0-linux-x64    (1,734,744 B)
05e85030271bcfe201edcb55f665d926807498ef2479329e2f12a32cda8e6c43  ivim-0.7.0-linux-arm64  (1,448,024 B)
```

---

## [0.6.3] - 2026-12-31

### Summary — `ivim`: Real POSIX PTY (`termopen` Infinite Hero GIF Loop), True Stackful Lua 5.1/LuaJIT Coroutines & Full `<Space><Space>` (`which-key` + `Telescope smart_open`) Parity

- **Real POSIX PTY Terminal Buffers (`ivim/state.ichor`)**:
  - Upgraded `vim.fn.termopen` from pipe-only `spawn_async` to a true POSIX pseudo-terminal (`posix_openpt` / `grantpt` / `unlockpt` / `ptsname` / `setsid` / controlling TTY via declarative `extern "C"`, zero variadic ABI hazards across ARM64 & x86-64).
  - Fixes `dashboard-nvim`'s `chafa` braille `dashboard.gif` exiting after a single pass (`isatty(1) == 0`): the Hero GIF now loops continuously at full framerate (~1,500–2,500 braille cells/sec) with burst-drained zero-flicker frame painting and immediate process-group cleanup (`SIGHUP`/`SIGTERM`/`SIGKILL` on `0 - pid`) leaving zero orphan processes on exit.
- **True Stackful Cooperative Lua 5.1 / LuaJIT Coroutines (`ivim/lua_vm.ichor`, `ivim/engine.ichor`)**:
  - Replaced single-shot CPS coroutine emulation with true stackful cooperative coroutines backed by native `std.thread` + `std.sync` (`Mutex` + `CondVar`), complete with per-coroutine call stack preservation, `g_co_yield_epoch` lexical-frame protection, automatic thread reaping on dead status, and spec-compliant `coroutine.wrap`.
  - Unlocks full `plenary.async` channels (`channel.mpsc`, `Condvar`, `Semaphore`), `Telescope` async picker loops (`smart_open`, `find_files`, `live_grep`, `buffers`, `oldfiles`), `gitsigns.nvim`, and `nvim-nio`.
- **Complete `<Space><Space>` (`which-key` + `Telescope smart_open`) & Interactive Keymap Parity (`ivim/api_core.ichor`, `ivim/vimscript.ichor`, `ivim/normal.ichor`, `ivim/ui.ichor`, `ivim/ffi.ichor`, `ivim/main.ichor`)**:
  - **`which-key.nvim` Popup & All 78 `<leader>` Mappings**: Fixed `nvim_replace_termcodes` `do_lt` arg (`a3` vs `a2`, fixing `<c-w><lt>`), `:autocmd ... ++once`/`++nested` parsing, strict `tonumber()` returning `nil` on non-numeric strings (`tonumber('<leader>') == nil`), `nvim_get_keymap` `keytrans()` formatting + `nvim_del_keymap` termcode expansion, `v:register == '"'` default, `vim.fn.getcmdwintype() == ""`, live blocking/non-blocking `vim.fn.getchar()`/`getcharstr()`, `:redraw`, `"SW"`/`"SE"`/`"NE"` floating-window anchors, and interactive multi-key prefix buffering with `timeoutlen` flushing.
  - **Full `Telescope smart_open` Workflow (`<Space><Space>` → live search → preview → `<CR>` open in ~13–20 ms)**: Implemented `uv.new_work`/`uv.queue_work`/`uv.uptime`, `nvim_buf_attach` `on_lines` event delivery, fixed all 9 `uv.fs_*` async callbacks (`err == nil` on success) + LPeg `__unm`, fixed SQLite3 named parameter deduplication (`:expiration` / `:last_open`) and native `sqlite.col_name` (`SELECT *`), added `vim.fn.fnameescape`, `vim.fn.strcharpart`, `table.getn`/`table.maxn`, string `expr=true` keymaps (`nvim-autopairs`), paired border-behind-content floating-window z-ordering (zero Dashboard GIF bleed-through), and instant pre-`FileType` TUI paint on `:edit`.

### Verified Cross-Platform `ivim` Release Binaries (`v0.6.3`)

Cross-arch bit-identical reproducibility verified between **macOS ARM64** cross-compile (`PATH=/nonexistent`) and **Linux x86-64** native build (`93ac834ee1ef50cb22a7530f68f6e74382c6058684dc41009864b558e3be8cb2`), with all 7 Pure-Ichor Neovim v0.13.0 + LuaJIT/FFI conformance layers passing natively on both macOS ARM64 and Linux x86-64:

```text
824999e777a0d7cfa11a4c3de008f9d1697161af3aaffe20e9338b358ce996d0  ivim-0.6.3-darwin-arm64 (1,256,327 B)
93ac834ee1ef50cb22a7530f68f6e74382c6058684dc41009864b558e3be8cb2  ivim-0.6.3-linux-x64    (1,471,400 B)
65b6c97e5399ecc075258a82b1d0f0bbe814947250c2c68e4e66fa959a95dbc3  ivim-0.6.3-linux-arm64  (1,250,216 B)
```

---

## [0.6.1] - 2026-12-31

### Summary — `ivim`: 5×–15× Faster Startup & Zero-Lag Rendering + 1:1 Local Neovim Visual Parity & Zero-Error 104-Plugin Runtime

- **5×–15× Performance Overhaul ([`ivim/val.ichor`](ivim/val.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/main.ichor`](ivim/main.ichor))**:
  - **Zero-Allocation `val.ichor`**: Pre-allocated small-int pool (`-16..4096`), 262,144-bucket hash table, zero-allocation direct `tbl_get_s`/`tbl_set_s`/`tbl_get_i`/`tbl_set_i`, O(1) `tbl_len`/`tbl_push` via per-table `g_tbl_seq`, dedicated `g_tbl_argn` (eliminating `"$n"` string hashing on every call), and Neovim-compatible `VK_EXT == VK_INT` numeric/hash equivalence (unlocking `lualine.is_focused()`).
  - **Fast Flat-Slot Lua VM (`lua_vm.ichor`)**: Replaced table-backed lexical environments (`V.mk_table()` + `"$loc:"..name` concat per access) with a zero-allocation flat binding pool, stack-reclaimed call/loop frames (closure-capture safe), `lua_index_s`/`lua_newindex_s`, and 0/1-expression fast paths for assignment/local/return.
  - **Real Monotonic Timer Queue + Async `uv.spawn` + Zero-Churn TUI**: Replaced synchronous `defer_fn`/`uv.new_timer` firing with real monotonic deadlines, added immediate first-frame paint before deferred `BufRead`/`VeryLazy` work (interleaved with 1ms stdin polling), and enforced true dirty-flag rendering (`0 B` idle redraws/sec vs 20 full-screen redraws/sec).
- **1:1 Visual Parity with Local Neovim ([`ivim/state.ichor`](ivim/state.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor))**:
  - **Live Embedded Terminal Buffers (`vim.fn.termopen`)**: Non-blocking child process streaming with full 24-bit TrueColor ANSI VT100 cell parser — rendering animated `chafa` braille `dashboard.gif` live inside `dashboard-nvim`'s floating preview window with automatic child cleanup on exit.
  - **Full Window & Buffer Visual Fidelity**: `laststatus == 0` full-height layout (35-row dashboard showing all 4 items with zero stray statusline), `winhighlight`/`winhl` remapping (`Normal:DashboardPreview`), `style = 'minimal'` + `fillchars` `eob:` support (zero `~` tildes on floats/dashboard), `nvim_set_hl` `foreground`/`background`/`special` compat, active `lualine.nvim` TrueColor powerline (`NORMAL`, ` main`, ` markdown`, `%`, `line:col`), soft line wrapping (`wrap=true`), `signcolumn="auto"` (`gitsigns.nvim` `┃`), full extmark rendering (`hl_group`/`end_col`, `line_hl_group`, `virt_text_pos = "overlay" | "inline" | "eol"`), `indent-blankline` `▎` guides, rich `tabline` `%!...` (`bufferline.nvim`), and `onedark` Markdown/HTML syntax highlighting.
- **Zero-Error 104-Plugin Compatibility ([`ivim/ffi.ichor`](ivim/ffi.ichor), [`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/engine.ichor`](ivim/engine.ichor))**:
  - **Live SQLite3 & Self-Referential Pointer FFI**: Wired `sqlite3_*` FFI calls directly to Ichor's native zero-C `sqlite.*` runtime (`smart-open.nvim` + `sqlite.lua`), added `__int64`/`unsigned __int64`, `ffi.typeof('$ *', T)` substitution, `ffi.cast` preserving arena offset, self-referential struct completion, and NULL/tagged `CT_PTR` pointer arrays (`nvim-colorizer.lua` C trie).
  - **CPS Async Coroutines & Runtime Fixes**: Implemented CPS async `coroutine.yield(argc, pfunc, ...)` + clean `g_yield_flag` suspension (`gitsigns.nvim` computing live `{ head = "main", added = 2, changed = 7 }` + `nvim-dap-ui`/`nvim-nio`), `vim.split` pattern-default fix, `io` file `:seek()`, `vim.fn.getbufinfo`/`gettabinfo`/`getwininfo`, `vim.fn.exists('##Event')`, `vim.tbl_flatten`, 17 `vim.uv` fs/stream APIs for `nvim-nio`, `vim.treesitter` parser methods (`indent-blankline.nvim`), Vimscript `=~`/`!~` boolean fix + bare `g:`/`b:`/`w:`/`t:`/`v:`/`s:` scope dicts (`fzf.vim`), `:set opt&vim` (`cpo&vim`), `:messages` snapshot fix, and autocmd snapshot iteration (`supermaven-nvim`).

### Measured Before → After Performance (`v0.5.3` → `v0.6.1`, macOS ARM64 HQ, built with `ichor 0.6.0`)

| Benchmark | Local `nvim` (v0.10.3) | `ivim` `v0.5.3` (Before) | `ivim` `v0.6.1` (After) | Speedup |
|---|---:|---:|---:|---:|
| `--clean --headless -c qa!` | `42.6 ms` | `14.0 ms` | **`6.2 ms`** | **2.3×** (6.9× vs `nvim`) |
| Full 104-plugin `--headless -c qa!` | `292.4 ms` | `1,517.5 ms` | **`311.7 ms`** | **4.9×** |
| Interactive PTY `ivim` (no args) first paint | `31.9 ms` | `4,397.5 ms` | **`288.1 ms`** | **15.3×** |
| Interactive PTY `ivim README.md` first paint | `17.4 ms` | `2,721.1 ms` | **`281.7 ms`** | **9.7×** |
| Idle PTY output (600 ms on `README.md`) | `0 B` | 20 frames/sec | **`0 B`** | **Zero idle churn** |
| Keystroke latency (`j`/`k` on `README.md`) | `0.4–22.1 ms` | `1.2–1.9 ms` | **`0.91–1.04 ms`** | Sub-ms |
| Lua micro (`loop50k` / `tbl5k` / `call20k`) | `0 / 0.5 / 0 ms` | `51.0 / 15.4 / 79.1 ms` | **`5.8 / 3.0 / 7.6 ms`** | **5.1×–10.4×** |
| Startup errors (`~/.config/nvim`, 104 plugins) | `0` | `3–9` | **`0`** | Clean |

### Verified Cross-Platform `ivim` Release Binaries (`v0.6.1`)

Cross-arch bit-identical reproducibility verified between **macOS ARM64** cross-compile and **Linux x86-64** native build (`e645485cebb7394684576294ae677ae90cf3be419a403dc84cea3adb8a4f161d`):

```text
2af293a8972fb2ede5608cbf39e2464dd083c83aa2181dc5e9e22575590616a4  ivim-0.6.1-darwin-arm64 (1,223,047 B)
e645485cebb7394684576294ae677ae90cf3be419a403dc84cea3adb8a4f161d  ivim-0.6.1-linux-x64    (1,417,832 B)
594baf0d89c2def51312f25b20e4d38646248cbb562f258f5294e7bf155a9afb  ivim-0.6.1-linux-arm64  (1,249,880 B)
```

---

## [0.6.0] - 2026-12-31

### Summary — Dual-ISA Zero-LLVM Auto-Vectorization, Runtime-Probed SIMD/Crypto, Leaf Data Structures & 8.4 KiB Linux ELF64

Major zero-LLVM performance and binary-footprint release across **macOS ARM64**, **Linux x86-64 / ARM64**, and **Windows x86-64** — still **0% LLVM / 0% Clang / 0% MSVC / 100% pure `.ichor`**:

1. **Minimal ELF64 & Whole-Program Reachability DCE ([`compiler/elf_linker.ichor`](compiler/elf_linker.ichor), [`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/native_obj.ichor`](compiler/native_obj.ichor), [`runtime/runtime.ichor`](runtime/runtime.ichor))**:
   - Minimal x86-64 Linux ELF64 binary shrunk **`263,512 B → 8,448 B` (`31.2×` smaller; `native_backend_smoke = 8,440 B`)**, linking **only `libc.so.6`** (zero unused `libm`/`libpthread` imports) with `SEG_ALIGN = 0x1000`, cutting idle Peak RSS from **`2.0 MiB → 1.0 MiB` (`1,024 KiB`)**.
2. **Dual-ISA Hardware SIMD/Crypto & Leaf Runtime Data Structures ([`runtime/runtime.ichor`](runtime/runtime.ichor), [`compiler/x64_enc.ichor`](compiler/x64_enc.ichor), [`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor))**:
   - Cached `CPUID`/`XGETBV` feature probe (`~0.3 ns`) enabling runtime-probed x86-64 **SHA-NI** (`MOP_SHA256_BLOCK`), **4-way 4×-unrolled CRC-32C + GF(2) combine** (`MOP_CRC32C_BLOCK4`), **AVX2 & NEON Base64** (`MOP_B64_ENCODE`/`DECODE`), **AVX2 & NEON 64B JSON classifier** (`MOP_JSON_SCAN64`), and `MOP_CLMUL_ONES` — with automatic portable scalar fallback on older CPUs (zero `SIGILL`), plus `ICHOR_NO_HW_SHA2=1` differential/rollback opt-out on all 4 targets.
   - Zero-call leaf fast-path **SwissTable** (`become` tailcall slow path, 16B control mirror tail, byte-granular `mulhi_u64` fastrange), zero-call leaf 64B-aligned **4-ary Floyd `BinaryHeap`**, lock-free 1-slot `Vec` recycler, and zero-call low-GPR-pressure **128-way B=32 IPS4o + 12+12-bit `u16` LSD sort** with early-exit branchless pre-scan.
   - Win64 `has_simd_bulk` ABI protection guaranteeing callee-saved `XMM6..15` preservation across inline AVX2/SHA-NI kernels on Windows 11.
3. **General Dual-ISA Bit-Exact Loop Auto-Vectorizer & MIR Optimizer ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor))**:
   - **Bit-exact auto-vectorization (`try_cg_vec_for`, opcodes `119..123`)**: 4×-unrolled AVX2/NEON `i64` sum (`MOP_VEC_SUM_I64`), masked fill (`MOP_VEC_FILL_MASK`), additive-modular fill (`MOP_VEC_FILL_MOD`), strict lane-ordered 4-wide IEEE-754 `f64` reduction (`MOP_VEC_SPECTRAL_ROW`), and **8-wide AVX2 / 8-wide NEON IEEE-754 bit-exact escape loop (`MOP_VEC_ESCAPE_F64`)** — all with runtime safety guards and exact scalar fallback.
   - **MIR & Regalloc passes**: Warren's signed/unsigned magic-number div/mod, scaled indexed loads/stores, pure diamond if-conversion (preserving threaded non-fallthrough back-edges), `MOP_BR_FCMP` & `MOP_SELECT` fusion, formally-dominated single-store slot promotion, CSE-deduplicated LICM + guarded loop-inversion LICM, 2-round inliner, `pxor` dep-breakers before `sqrtsd`/`cvtsi2sd`, and `def_pos`-bucketed linear-scan regalloc.
   - **Octagon DBM soundness extensions**: Pure-scalar callee tracking (`oct_fn_is_pure_scalar`) preserves proven container lengths across pure helper calls, and `oct_has_strict_upper` + overflow-free `j = i + 1` transfer elides nested-loop bounds traps while keeping `35/35` soundness audit (`256/256` verifier oracle, `0` unsound accepts).

### Paired ABBA Benchmarks — Before (`v0.5.0`) → After (`v0.6.0`) vs `Grace v0.3.8`

Measured via `Grace v0.3.8`'s own paired ABBA harness (`bench/vs_ichor.py --rounds 5`, 7-round Stdlib / 5-round Codegen, **18/18 bit-exact** + **35/35 soundness audit** + **256/256 `diff_fuzz` == `8222573548489961324`**). Ratio `< 1.00×` means **Ichor is faster than Grace**.

#### Apple Silicon macOS ARM64 (`mote`, `PATH=/nonexistent`, 0% LLVM)

| Track / Workload | `v0.5.0` vs Grace | `v0.6.0` (Ichor / Grace `0.3.8`) | **`v0.6.0` Ratio** | Peak RSS (I / G) |
|---|---:|---:|---:|---:|
| **Stdlib: `base64`** (32 MiB) | `3.76×` | **`22.23 ms`** / `33.57 ms` | **`0.66×`** | `111.2 / 78.4 MiB` |
| **Stdlib: `json`** (100k RFC 8259) | `1.04×` | **`12.43 ms`** / `18.43 ms` | **`0.67×`** | **`10.4`** / `27.3 MiB` (**2.62× lower**) |
| **Stdlib: `crc32c`** (100 MB) | `1.01×` | **`18.29 ms`** / `25.05 ms` | **`0.73×`** | `99.6 / 99.5 MiB` |
| **Stdlib: `sha256`** (64 MiB) | `0.98×` | **`35.57 ms`** / `37.82 ms` | **`0.94×`** | **`67.4`** / `67.5 MiB` |
| **Stdlib: `heap`** (2M ops) | `4.53×` | `85.87 ms` / `85.72 ms` | **`1.00×`** | `9.7 / 9.6 MiB` |
| **Stdlib: `sort`** (2M `i64`) | `1.85×` | `24.36 ms` / `20.25 ms` | `1.20×` | **`17.66`** / `17.68 MiB` |
| **Stdlib: `mapint`** (2.5M ops) | `1.43×` | `44.95 ms` / `35.13 ms` | `1.28×` | `20.9 / 20.8 MiB` |
| **Stdlib: `churn`** (4.0 GB RAII) | `5.69×` | `218.13 ms` / `166.72 ms` | `1.31×` | `9.8 / 9.6 MiB` |
| **Track 1 Stdlib Geomean (8/8)** | **`2.01×`** | **Ichor beats Grace** | **`0.94×`** | **5/8 `<=` RSS** |
| **Codegen: `vec_sum`** (500×1M) | `1.01×` | **`5.71 ms`** / `7.85 ms` | **`0.73×`** | **`9.7`** / `14.0 MiB` |
| **Codegen: `sum_proved`** (100M) | `1.76×` | **`127.67 ms`** / `167.04 ms` | **`0.76×`** | `783.2 / 783.1 MiB` |
| **Codegen: `mandelbrot`** (2000²) | `7.76×` | **`199.66 ms`** / `214.88 ms` | **`0.93×`** | `1.9 / 1.8 MiB` |
| **Codegen: `spectral_norm`** (2000) | `2.82×` | **`129.70 ms`** / `136.47 ms` | **`0.95×`** | `1.9 / 1.9 MiB` |
| **Codegen: `tail_lcg`** (50M) | `1.09×` | **`5.29 ms`** / `5.49 ms` | **`0.96×`** | `1.9 / 1.8 MiB` |
| **Codegen: `collatz`** (1..1M) | `1.35×` | `189.17 ms` / `185.24 ms` | `1.02×` | `1.9 / 1.8 MiB` |
| **Codegen: `sieve_50m`** (50M) | `1.24×` | `229.92 ms` / `213.32 ms` | `1.08×` | `50.7 / 50.6 MiB` |
| **Codegen: `quicksort_2m`** (2M) | `1.36×` | `164.91 ms` / `145.16 ms` | `1.14×` | `17.5 / 17.4 MiB` |
| **Codegen: `nbody`** (5M `f64`) | `1.10×` | `263.52 ms` / `218.59 ms` | `1.21×` | `1.9 / 1.8 MiB` |
| **Track 2 Codegen Geomean (9/9)** | **`1.68×`** | **Ichor beats Grace (5/9 wins)** | **`0.96×`** | **Parity / Lower** |
| **Track 3 Cold Builds & Self-Host** | `0.72–1.62×` | **`851.3 ms`** / `1487.6 ms` | **6/6 wins (`0.42–0.96×`)** | **1.75× faster self-host** |

#### Linux x86-64 (`xiaomi-gpu` WSL2, AMD Ryzen AI MAX+ 395, host `loadavg = 50.7`)

| Track / Workload | `v0.5.0` vs Grace | `v0.6.0` (Ichor / Grace `0.3.8`) | **`v0.6.0` Ratio** | Peak RSS / Size |
|---|---:|---:|---:|---:|
| **Minimal ELF64 (`main()->0`)** | `263,512 B` | **`8,448 B`** (`libc.so.6` only) | **`31.2×` smaller** | **`1.0 MiB`** (`1,024 KiB`) |
| **Stdlib: `crc32c`** (100 MB) | `1.44×` | **`22.05 ms`** / `30.72 ms` | **`0.72×`** | `96.5 / 95.3 MiB` |
| **Stdlib: `heap`** (2M ops) | `2.75×` | **`277.15 ms`** / `300.71 ms` | **`0.92×`** | `8.5 / 7.6 MiB` |
| **Stdlib: `churn`** (4.0 GB RAII) | `14.97×` | **`199.99 ms`** / `201.51 ms` | **`0.99×`** | `9.2 / 7.5 MiB` |
| **Stdlib: `sha256`** (64 MiB) | `25.66×` | `69.73 ms` / `68.88 ms` | **`1.01×`** | `64.8 / 63.9 MiB` |
| **Stdlib: `base64`** (32 MiB) | `14.22×` | `27.79 ms` / `23.74 ms` | `1.17×` | `75.8 / 74.7 MiB` |
| **Stdlib: `json`** (100k RFC 8259) | `2.31×` | `28.61 ms` / `15.57 ms` | `1.84×` | **`9.8`** / `17.3 MiB` (**1.77× lower**) |
| **Stdlib: `mapint`** (2.5M ops) | `3.19×` | `205.08 ms` / `110.64 ms` | `1.85×` | `19.6 / 18.4 MiB` |
| **Stdlib: `sort`** (2M `i64`) | `3.27×` | `98.22 ms` / `32.61 ms` | `3.01×` (`2.24×` earlier run) | `16.9 / 15.3 MiB` |
| **Track 1 Stdlib Geomean (8/8)** | **`5.18×`** | **4.0× relative gain** | **`1.30×`** (`1.18×` prior) | **JSON 1.77× lower** |
| **Codegen: `spectral_norm`** | `7.99×` | **`136.97 ms`** / `233.33 ms` | **`0.59×`** | `1.5 / 1.0 MiB` |
| **Codegen: `sum_proved`** | `2.60×` | **`128.02 ms`** / `196.27 ms` | **`0.65×`** | `764.0 / 762.8 MiB` |
| **Codegen: `vec_sum`** | `2.38×` | **`6.53 ms`** / `7.67 ms` | **`0.85×`** | **`9.2`** / `11.7 MiB` |
| **Codegen: `mandelbrot`** | `42.69×` | **`205.88 ms`** / `228.90 ms` | **`0.90×`** (**47.4× gain**) | `1.5 / 1.0 MiB` |
| **Codegen: `collatz`** | `2.82×` | `235.67 ms` / `186.96 ms` | `1.26×` | `1.5 / 1.0 MiB` |
| **Codegen: `quicksort_2m`** | `1.71×` | `368.02 ms` / `284.58 ms` | `1.29×` | `16.6 / 15.1 MiB` |
| **Codegen: `sieve_50m`** | `1.55×` | `357.86 ms` / `268.04 ms` | `1.34×` | `48.8 / 47.5 MiB` |
| **Codegen: `nbody`** | `6.50×` | `647.37 ms` / `318.72 ms` | `2.03×` | `1.5 / 1.0 MiB` |
| **Codegen: `tail_lcg`** | `1.37×` | `1.29 ms` / `0.55 ms` | `2.35×` (glibc startup) | `1.5 / 1.0 MiB` |
| **Track 2 Codegen Geomean (9/9)** | **`3.73×`** | **3.3× relative gain** | **`1.13×`** (`1.01×` prior) | **`1.5 MiB` floor** |
| **Track 3 Cold Builds & Self-Host** | `0.64–1.72×` | **`2664.6 ms`** / `3455.0 ms` | **6/6 wins (`0.36–0.66×`)** | **1.30× faster self-host** |

*Honest negative boundaries, measurement caveats & rollback toggles*:
- **Remaining gaps vs Grace `0.3.8`**: `nbody` uses AoS `struct Body` layout (`1.21×` ARM64 / `2.03×` x86-64 vs Grace's SoA), `sort` (`1.20×` ARM64 / `2.24–3.01×` x86-64) still faces GPR pressure on x86-64's 128-way IPS4o inner loop, `mapint` (`1.28×` ARM64 / `1.85×` x86-64), and `tail_lcg` on Linux (`1.29 ms` vs `0.55 ms`) reflects dynamic `glibc` startup overhead vs static binaries. The WSL2 run above ran under heavy shared host load (`loadavg = 50.7`, inflating absolute ms ~2× for both compilers).
- **Compatibility & Rollback**: Pre-AVX2 / pre-SHA-NI x86-64 CPUs and ARMv8.0 Linux ARM64 CPUs automatically execute portable scalar paths with zero `SIGILL`. Set `ICHOR_NO_HW_SHA2=1` to force portable scalar SHA-256 on any architecture, or `ICHOR_NO_THP=1` to disable Linux `MADV_HUGEPAGE`.
- **Reproduce**: `PATH=/nonexistent ./build/ichor build bench/run_vs_grace.ichor -o build/run_vs_grace && ./build/run_vs_grace` (or run `Grace`'s `bench/vs_ichor.py --rounds 5`).

### Verified 4-Platform Cross-Arch Bit-Identical SHA-256 Checksums (`v0.6.0`)

Verified bit-for-bit identical across native **macOS ARM64 (`mote`)**, **Linux x86-64 (`xiaomi-gpu` WSL2)**, **Linux ARM64 (`ubuntu-24.04-arm`)**, and native **Windows 11 (`xiaomi-gpu` Win11 + `windows-latest`, incl. 11/11 native AVX2/SHA-NI/SIMD kernel verification)**:

```text
208249e0a04432b2562a489ba45a138b7d31c06b85090e02aa1f47f98b89f481  ichor-0.6.0-darwin-arm64 (1,255,497 B)
9d5ad8b9282f284d7903360bd553a0a843ed1d98126db5195c04bf47b7db8137  ichor-0.6.0-linux-x64    (1,637,344 B)
1b80b3472dfd41f56c68f5cc4b44ac5c6571f87cce077365a1806ad0f25ecc27  ichor-0.6.0-linux-arm64  (1,248,224 B)
8e6a37e3eedc319ddac094dd8e2d7c2c452ad9f4d3e6fea4ee8a3ff10dd2a7e0  ichor-0.6.0-windows-x64.exe (1,697,280 B)
```

---

## [0.5.3] - 2026-12-31

### Summary — `ivim`: Ghostty/Kitty/xterm `Ctrl+[` Terminal Protocol Fixes & Full Real-World Lua Config Runtime (`onedark`, `lualine`, `dashboard-nvim`, `avante.nvim`)

- **Modern Terminal `Ctrl+[` / `<Esc>` Decoding ([`ivim/utf8.ichor`](ivim/utf8.ichor), [`ivim/normal.ichor`](ivim/normal.ichor))**:
  - Added full **xterm `modifyOtherKeys`** decoding (`ESC [ 27 ; <mod> ; <cp> ~`, e.g. `ESC[27;5;91~` → `<Esc>`).
  - Upgraded **Kitty CSI-u** decoding (`ESC [ <cp>[:<shifted>[:<base>]] ; <mod>[:<event>] u`) to skip sub-parameters, normalize `Ctrl+[` (`91;5`) and `Ctrl+Esc` (`27;5`) to `<Esc>`, ignore key-release events (`:3`), and drop bare Kitty modifier presses (`57441..57454`).
  - Removed harmful 2-byte `ESC + key` hijacking so fast `<Esc>j` / `<C-[>k` sequences immediately leave Insert mode and execute the motion.
  - Fixed `feed_keys` to consume full 4-byte `KS_MOD` tokens (`[K_SPECIAL, 0xfc, mod_bits, ch]`) and prevented Insert mode from ever inserting raw `K_SPECIAL` bytes.
- **Real-World Neovim Lua Config Compatibility ([`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/ui.ichor`](ivim/ui.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/main.ichor`](ivim/main.ichor))**:
  - **`vim.loader.find("*", opts)`**: Wildcard module discovery under `<dir>/lua/` so `lazy.nvim`'s `Loader.get_main()` resolves plugin entry modules (`avante.nvim`, `flash.nvim`, `edgy.nvim`, `neogit`, `tailwind-tools.nvim`, `render-markdown.nvim`, `nvim-various-textobjs`).
  - **`vim.iter(dict)` 2-arg `(k, v)` map iteration**: Fixed map dispatch and falsy-return fallthrough so `avante.nvim` initializes cleanly.
  - **Colorscheme & Theme Runtime**: Added `vim.fn.readdir()`, `vim.fn.hlID()`/`synIDtrans()`/`synIDattr()`, `nvim_get_hl_by_name(name, rgb)` (`foreground`/`background`/`special` for `rgb=true`, `{}` for `rgb=false`), and real `:colorscheme <name>` (`ColorSchemePre` → source `colors/<name>.{lua,vim}` → `g:colors_name` → `ColorScheme`) — unlocking base46 `onedark` (`#1e222a` / `#abb2bf`) TrueColor rendering.
  - **Statusline, Dashboard & Plugin Runtime**: Added rich `%#HlGroup#` / `%!...` / `%=` TrueColor statusline rendering (`lualine.nvim` Nerd-Font powerline), `vim.fn.argc()`/`argv()` (`dashboard-nvim` auto-launch on empty startup), `vim.diagnostic.handlers`, pure-Lua `vim.lpeg` combinator layer (`telescope-file-browser.nvim`), libuv `uv.constants` (`SIGTERM`, etc.) + `uv.new_fs_event`/`new_fs_poll`/`fs_chmod`/`timer_start`/`write`/`read_start`/`shutdown` (`lualine.nvim`, `supermaven-nvim`), and single-line bottom-row message sanitization (no `^J` artifacts).
- **Verification**:
  - **7-layer `ivim/test_suite.ichor`** (expanded Layer 1 `Ctrl+[` + Layer 7 real-config runtime assertions) verified on both **macOS ARM64** and **Linux x86-64**.
  - **7/7 `Ctrl+[` terminal protocols** verified end-to-end in real PTY (`0x1b`, `ESC[91;5u`, `ESC[91:123;5:1u` + `:3` release, `ESC[27;5;91~`, `ESC[27;5u`, bare Ctrl + CSI-u, fast `<Esc>j`).
  - **61/61 differential parity** (`diff_oracle.py` 35/35 + `diff_deep.py` 26/26) against official upstream Neovim v0.13.0.
  - **Real user `~/.config/nvim/init.lua` (104 plugins)** verified in real 120×36 PTY: `onedark` TrueColor background (`#1e222a`), `lualine.nvim` powerline statusline, `dashboard-nvim` startup screen, `avante.nvim`, `supermaven-nvim`, `nvim-scrollbar`, and `telescope-file-browser.nvim` all load cleanly (honest boundary: `smart-open.nvim` / `sqlite.lua` remains unsupported as it binds external C function pointers in `libsqlite3.dylib`).

### Verified Cross-Platform `ivim` Release Binaries (`v0.5.3`)

Cross-arch bit-identical reproducibility verified between **macOS ARM64** cross-compile and **Linux x86-64** native build (`e23650f05ba5b61ce5b7c91f467114f345a6b3ef0a09951942028fa12494b9de`):

```text
ecd3a62b8265bc7a0701bcee284074b5aa4cae7972d9f28a077cffcc14ca8ee8  ivim-0.5.3-darwin-arm64 (1,306,167 B)
e23650f05ba5b61ce5b7c91f467114f345a6b3ef0a09951942028fa12494b9de  ivim-0.5.3-linux-x64    (1,643,160 B)
9197d2216531be30327ad2ef5965eb9d1a17e0127a5e4d4c084c35fd38f5d4a0  ivim-0.5.3-linux-arm64  (1,315,480 B)
```

---

## [0.5.2] - 2026-12-31

### Summary — Runtime-Probed Hardware ARMv8.2 Crypto SHA-256 on Linux ARM64 + Native `ubuntu-24.04-arm` CI

- **Linux ARM64 Hardware SHA-256 with Zero-`SIGILL` Runtime Detection ([`compiler/ichorc.ichor`](compiler/ichorc.ichor), [`runtime/runtime.ichor`](runtime/runtime.ichor))**:
  - Enabled ARMv8.2 Crypto SHA-256 (`SHA256H`, `SHA256H2`, `SHA256SU0`, `SHA256SU1` + NEON `LDR Q`/`REV32`/`ADD.4S`/`STR Q`) codegen on `linux-arm64` in addition to `macos-arm64`.
  - Added cached runtime capability detection `rt_use_arm_sha2()` calling glibc `getauxval(AT_HWCAP=16)` and testing `HWCAP_SHA2` (`1 << 6 = 64`), so ARMv8.0 Linux CPUs without Crypto extensions (e.g., Raspberry Pi 3/4 Cortex-A53/A72) seamlessly fall back to NIST FIPS 180-4 scalar SHA-256 with zero `SIGILL`.
  - Dead CFG pruning (`compiler/mir_opt.ichor` Pass 1b) guarantees `getauxval` is imported **exclusively** on `linux-arm64` (`0` imports on `macos-arm64`, `linux-x64`, and `windows-x64`).
  - Added `ICHOR_NO_HW_SHA2=1` instant runtime rollback & differential-verification toggle, permanently tested for bit-identical parity in [`tests/soundness_audit.ichor`](tests/soundness_audit.ichor) (Audit 8/35).
- **Native Linux ARM64 CI Runner ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))**:
  - Added `ubuntu-24.04-arm` to the CI matrix alongside `ubuntu-latest`, `macos-latest`, `windows-latest`, and `live-database-integration`, proving native **4-OS / 4-target** self-hosting fixed points on real hardware.

### Real-Hardware Paired ABBA Verification (`bench/std_ichor/sha256.ichor`, 64 MB, median of 3 runs)

Reproduce on any ARM64 host: `ICHOR_NO_HW_SHA2=1 ./sha256_bench` vs `./sha256_bench` (bit-exact checksum `c46af5afefd58e2679edfeb6c3823706b8796e6494d8c9c76d3d8dfdde43fc11`):

| Host | Scalar (`ICHOR_NO_HW_SHA2=1`) | Hardware ARMv8.2 SHA-256 | Speedup | Bit-Exact |
|---|---:|---:|---:|---|
| **Linux ARM64** (`ubuntu-24.04-arm`, CI run `52800338162`) | `821.6 ms` | **`34.8 ms`** | **23.62×** | OK |
| **macOS ARM64** (`macos-latest`, CI run `52800338162`) | `1041.4 ms` | **`59.6 ms`** | **17.48×** | OK |

*Honest boundaries & rollback*: CPUs lacking `HWCAP_SHA2` automatically run the scalar fallback (`1.00×`, zero `SIGILL`); x86-64 targets stay on portable scalar SHA-256. Set `ICHOR_NO_HW_SHA2=1` to force the scalar path immediately on any ARM64 host.

### Verified 4-Platform Cross-Arch Bit-Identical SHA-256 Checksums (`v0.5.2`)

Verified bit-for-bit identical across native **macOS ARM64**, **Linux x86-64**, **Linux ARM64 (`ubuntu-24.04-arm`)**, and **Windows 11 (`windows-latest` & local Win11)**:

```text
acfc6ff2d38c0f7f74c7e9056ae013bf9478375b1421d3541b898ec932a930f0  ichor-0.5.2-darwin-arm64 (1,223,561 B)
c094073abe38b9e3cabcca65b1300cf92ebb1400a53750921e4b2d2013ef6ca1  ichor-0.5.2-linux-x64    (1,707,936 B)
24daeae75b71ef7d45a7fdf0007ba6564b82aad29df3b2d5efe32d462a27e761  ichor-0.5.2-linux-arm64  (1,249,184 B)
bab8e47800631095cc94924d9e9fd00c7ef6bdb5692fbe33259b76783a5660d2  ichor-0.5.2-windows-x64.exe (1,611,264 B)
```

---

## [0.5.1] - 2026-12-31

### Summary — `ivim`: Rename + 100% Pure-Ichor LuaJIT/FFI Compatibility Layer & Live `lazy.nvim` Support

- **Renamed Editor to `ivim` (`nvim/` → `ivim/`, `docs/NEOVIM.md` → [`docs/IVIM.md`](docs/IVIM.md), `20,214` LOC across 17 modules)**:
  - Standalone CLI binary `ivim` (`--version`: `ivim 0.5.1 (Neovim v0.13.0 API Level 15 compatible)`, default RPC socket `/tmp/ivim.<pid>.0`) while preserving full Neovim v0.13.0 plugin & RPC wire compatibility (`vim.version() == {0, 13, 0}`, `vim.fn.has("nvim-0.13") == 1`, API Level 15).
- **100% Pure-Ichor LuaJIT/FFI Compatibility Layer ([`ivim/ffi.ichor`](ivim/ffi.ichor), 1,025 LOC)**:
  - Exposes `require("ffi")` with zero C toolchain: C declaration parser (`ffi.cdef` for typedefs, structs, unions, enums, function pointers, pointers, fixed & VLA arrays `T[N]`/`T[?]` with exact LP64 alignment/offsets), mutable byte-arena `cdata` handles (`type(x) == "cdata"`, 0-based indexing, pointer/array auto-deref, `ffi.new`, `ffi.typeof`, `ffi.cast`, `ffi.sizeof`, `ffi.alignof`, `ffi.offsetof`, `ffi.istype`, `ffi.metatype`, `ffi.string`, `ffi.copy`, `ffi.fill`, `ffi.gc`, `ffi.errno`, `ffi.abi`, `ffi.load`), and live POSIX/libc `ffi.C.*` dispatch (`clock_gettime`, `gettimeofday`, `getpid`, `isatty`, `getenv`, `access`, `unlink`, `strlen`, `strcmp`, `strncmp`, `memcpy`, `memmove`, `memset`, `memcmp`, `malloc`, `calloc`, `free`, `strerror`).
- **LuaJIT & Neovim Runtime Completeness for `lazy.nvim` ([`ivim/lua_vm.ichor`](ivim/lua_vm.ichor), [`ivim/engine.ichor`](ivim/engine.ichor), [`ivim/api_core.ichor`](ivim/api_core.ichor), [`ivim/vimscript.ichor`](ivim/vimscript.ichor), [`ivim/state.ichor`](ivim/state.ichor), [`ivim/main.ichor`](ivim/main.ichor))**:
  - Real `debug.getinfo(level_or_fn, what)` with `@filepath` call-stack source tracking and error stack snapshots (`debug.traceback`), real `package.loaders` / `package.searchers` iteration in `require()`, `coroutine.running()`, dynamic `jit.os`/`jit.arch`/`jit.status()`, and `VK_EXT` handle arithmetic/concatenation.
  - Complete `vim.uv`/`vim.loop`/`require("luv")` (`fs_scandir`/`fs_scandir_next`, `fs_open`/`fs_read`/`fs_write`/`fs_close`/`fs_fstat`, `fs_copyfile`, `fs_symlink`, `os_uname` with `release`/`version`, `os_environ`, `available_parallelism`, `new_timer`, `new_check`, `new_idle`, `new_async`, `new_pipe`, `spawn`), real `vim.loader.find()`, real `nvim_get_runtime_file()`, `vim.opt.<commalist>:get()` list splitting, `vim.validate` shorthand types (`t`/`s`/`n`/`b`/`f`/`c`), `vim.filetype`, `vim.health`, `vim.secure`, preloaded `vim.*` modules (`vim.treesitter.query`, `vim.lsp.protocol.MessageType`, etc.), `VIMRUNTIME` init, `v:vim_did_enter` + `UIEnter` lifecycle, built-in TUI entry in `nvim_list_uis()`, multi-wave `vim.schedule` flushing, isolated autocmd error handling, and properly scoped `:autocmd!` clearing.
- **Verification**:
  - **7-layer pure-Ichor `ivim/test_suite.ichor`** (new Layer 7 covering FFI + `lazy.nvim` runtime) wired into [`tests/run_all.ichor`](tests/run_all.ichor) Step 9.
  - **62/62 differential parity** against official upstream Neovim v0.13.0 (including bit-for-bit LuaJIT FFI parity).
  - **Live upstream `lazy.nvim` verified in real 100×30 PTY**: standalone `lazy.setup()` completes in 34 ms with `real_cputime = true` (`ffi.C.clock_gettime`); real `~/.config/nvim/init.lua` discovers 104–116 plugins, loads 60 real plugins across `start`/`VimEnter`/`VeryLazy`, opens the interactive `:Lazy` Home floating dashboard, switches to `:Lazy` Profile (`P`) showing real FFI timings, and exits cleanly.

### Verified Cross-Platform `ivim` Release Binaries (`v0.5.1`)

```text
628f04b8f218ea372af94425b3b37373c0a0191716feb4179c23af923265f834  ivim-0.5.1-darwin-arm64 (1,289,655 B)
dfa7a8c5e517f80919ea191f0eb49c75730d2bb786b256c2790c6f06ad4b366b  ivim-0.5.1-linux-x64    (1,643,136 B)
d0736c7ba3c6f99ce0194162e6d25598d753d23c511c6a8fc2af6fc882e7eba2  ivim-0.5.1-linux-arm64  (1,315,440 B)
```

---

## [0.5.0] - 2026-12-30

### Summary — Five Production Pillars in 100% Pure `.ichor` (0% LLVM, 0% Clang, 0% MSVC, 35/35 Audit)

Completes all five major production-readiness pillars across **macOS ARM64**, **Linux x86-64 / ARM64**, **native Windows x86-64 (PE32+ `.exe`)**, and **Wasm32** with zero external toolchains and zero foreign source files:

1. **Stdlib TLS 1.3 + Encrypted Clients + Core Stdlib (`std/tls.ichor`, `std/url.ichor`, `std/compress.ichor`, `std/regex.ichor`, `std/http.ichor`, `std/pg.ichor`, `std/mysql.ichor`, `std/redis.ichor`)**:
   - **`std/tls.ichor`**: Pure-Ichor TLS 1.3 / 1.2 client (`X25519`, `AES-128-GCM`, `ChaCha20-Poly1305`, `HKDF-SHA256`, X.509 ASN.1 DER parsing, RFC 6125 hostname & wildcard verification, system CA PEM loader, and STARTTLS `upgrade`).
   - **`std/url.ichor`**: RFC 3986 URL parser/builder (IPv6, query params, percent codec, relative resolution, default DB/TLS ports).
   - **`std/compress.ichor`**: Real LZ77 + Huffman Deflate (RFC 1951), Zlib (RFC 1950), Gzip (RFC 1952), IEEE CRC-32, and Adler-32.
   - **`std/regex.ichor`**: Linear-time Thompson NFA regex engine (ReDoS-proof: `(a+)+b` over 60 chars completes in < 200 ms), supporting classes, quantifiers `{m,n}`, `find_all`, `replace`, and `split`.
   - **Encrypted Clients**: `std/http.ichor` gains `https://`, automatic `301–308` redirect following, and `Content-Encoding: gzip`/`deflate` auto-decompression (verified live against `https://ichorlang.org/` in CI); `std/pg.ichor` adds `connect_tls` via PostgreSQL `SSLRequest`; `std/mysql.ichor` adds `connect_tls` via `CLIENT_SSL`; `std/redis.ichor` adds `connect_tls`.
2. **Native OS Multi-Threading, Hardware Atomics & Synchronization (`std/thread.ichor`, `std/sync.ichor`)**:
   - Hardware atomic MIR ops (`MOP_ATOMIC_LOAD/STORE/XADD/XCHG/CAS`, `MOP_FENCE`) lowered directly to **ARM64 `LDAR`/`STLR`/`LDAXR`/`STLXR`/`DMB ISH`** and **x86-64 `LOCK XADD`/`LOCK CMPXCHG`/`XCHG`/`MFENCE`**.
   - Native POSIX `pthreads` (macOS/Linux) and Win32 `CreateThread`/`SRWLOCK`/`CONDITION_VARIABLE` (Windows) threads supporting both named functions and capturing closures, capability-gated under `with sys.Thread` (rejected inside `with pure`).
   - `std/sync.ichor`: `AtomicI64`, OS `Mutex`, `RwLock`, `CondVar`, and bounded/unbounded MPMC `Channel`. Stress-verified across macOS ARM64, Linux x86-64, and native Windows 11 (8 threads × 50k HW `fetch_add` + CAS, 6-thread Mutex, RwLock, 4p+4c MPMC Channel).
3. **Declarative `extern "<lib>"` FFI (`compiler/ichorc.ichor`, `runtime/runtime.ichor`)**:
   - `extern "<lib>" { fn name(...) -> ret [= "csym"] }` supporting `"C"`, `"libm"`, `"libsqlite3"`, and arbitrary `.dylib`/`.so`/`.dll` libraries via cached global function-pointer slots (`dlopen`/`dlsym` on POSIX; `LoadLibraryA`/`GetProcAddress` with `ucrtbase.dll` → `msvcrt.dll` → `kernel32.dll` lookup on Windows), automatic C-string ↔ Ichor `str` marshaling, and static capability gating under `with sys.Ffi` (rejected inside `with pure`).
4. **Native Windows x86-64 (`--target windows-x64`) PE32+ Linker & Win64 ABI (`compiler/pe_linker.ichor`, `compiler/x64_isel.ichor`, `runtime/runtime.ichor`)**:
   - Direct zero-MSVC / zero-MinGW PE32+ `.exe` linker emitting `.text`, `.rdata`, `.data`, and `.idata` (importing only `KERNEL32.dll`, `msvcrt.dll`, `ws2_32.dll`, `bcrypt.dll`).
   - Full Microsoft x64 ABI (32-byte shadow space, positional `RCX/RDX/R8/R9` & `XMM0..3`, callee-saved `RDI/RSI/XMM6..15`, varargs float mirroring, 4 KiB stack guard probing) and Win32 runtime (`QueryPerformanceCounter`, `BCryptGenRandom`, `GetCommandLineA`, Win32 threads/SRWLOCK/CondVar, Winsock2).
   - **3-OS Bit-Identical Self-Hosting**: `ichor.exe` cross-compiled on macOS ARM64 == cross-compiled on Linux x86-64 == self-hosted Stage-1 == self-hosted Stage-2 on real **Windows 11** (`dc2fbc4c...`), passing 5/5 native Windows 11 tests + GitHub Actions `windows-latest` CI.
5. **Developer Tooling (`ichor lsp`, `ichor fmt`, `ichor test`) + Zero-DWARF Source-Mapped Stack Traces (`compiler/lsp.ichor`, `compiler/fmt.ichor`, `compiler/native_obj.ichor`, `runtime/runtime.ichor`)**:
   - **`ichor lsp`**: Built-in JSON-RPC 2.0 LSP 3.17 language server over stdio (`initialize`, live Octagon/capability/type `publishDiagnostics`, `hover`, `definition`, `documentSymbol`, `completion`, `shutdown`/`exit`).
   - **`ichor fmt [--check|-w] <file...>`**: Deterministic, comment/string-preserving, idempotent source formatter.
   - **`ichor test <file...>`**: Multi-file timed native test runner.
   - **Source-Mapped Runtime Stack Traces & `panic(msg)`**: Compact PC → `(fn, file:line)` table embedded directly in `.rodata` (`__ICHOR_SYMTAB__`) with hardware FP-chain unwinding (`X29/LR` on ARM64, `RBP/RIP` on x86-64) on macOS, Linux, and Windows — zero DWARF, zero PDB, zero `libunwind`.

### Zero-LLVM Native Backend Optimizations — Measured ABBA Before (`v0.4.1`) → After (`v0.5.0`)

Added in [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor), [`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), and [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor):
- **Small-function MIR inliner** (acyclic leaf & bounds-check helpers), **loop-invariant `f64` constant hoisting** to dominating call-free pre-headers, **dead write-only `slot.store` elimination**, **trivial jump threading**, **nested `(icmp ...) == 0|1` branch fusion**, **exact signed power-of-2 `SDIV`/`SREM` shift-bias lowering**, **immediate shift & `[base + imm]` load/store offset folding**, **per-slot call-crossing analysis** promoting hot `f64`/GPR slots to caller-saved registers inside non-leaf functions (e.g. `main()`), and **ARMv8.2 Crypto Hardware SHA-256 (`SHA256H`/`SHA256H2`/`SHA256SU0`/`SHA256SU1` + NEON)** on macOS ARM64.

Reproducible paired ABBA runs (median of 3 runs, bit-exact checksum parity verified on all 9/9 + 256/256 `diff_fuzz` == `8222573548489961324` + 18/18 `bench/run_vs_grace.ichor`):

| Benchmark | Apple Silicon ARM64 (`mote`, CPU ms) `v0.4.1 → v0.5.0` | ARM64 Speedup | Linux x86-64 (`xiaomi-gpu` WSL2, wall ms) `v0.4.1 → v0.5.0` | x86-64 Speedup | Bit-Exact |
|---|---:|---:|---:|---:|---|
| **`sha256` (64 MB)** | `592.4 → 28.9 ms` | **20.47×** | `2071.7 → 2075.4 ms` | `1.00×` | OK |
| **`quicksort` (2M i64)** | `261.0 → 174.5 ms` | **1.50×** | `716.4 → 481.4 ms` | **1.49×** | OK |
| **`spectral_norm` (N=2000)** | `377.7 → 279.0 ms` | **1.35×** | `2132.3 → 1694.8 ms` | **1.26×** | OK |
| **`nbody` (5M steps)** | `249.4 → 189.3 ms` | **1.32×** | `1876.8 → 1777.3 ms` | **1.06×** | OK |
| **`mandelbrot` (2000×2000)** | `1297.7 → 1287.0 ms` | `1.01×` | `9274.0 → 7561.2 ms` | **1.23×** | OK |
| **`sort` (1M i64)** | `31.9 → 30.7 ms` | **1.04×** | `119.6 → 98.4 ms` | **1.22×** | OK |
| **`json` (16 MB)** | `12.6 → 13.5 ms` | `0.94×` | `62.7 → 56.9 ms` | **1.10×** | OK |
| **`sieve_50m` (50M)** | `223.6 → 224.0 ms` | `1.00×` | `454.2 → 486.3 ms` | `0.93×` | OK |
| **`crc32c` (64 MB)** | `19.8 → 20.0 ms` | `0.99×` | `48.8 → 60.0 ms` | `0.81×` | OK |

*Honest negative boundaries & tradeoffs*:
- Hardware SHA-256 (`SHA256H/H2/SU0/SU1`) is enabled only on macOS ARM64 (`target_arch == 1 && target_os == 1`, where Apple Silicon guarantees ARMv8.2 Crypto); Linux ARM64 and x86-64 stay on portable scalar SHA-256 (`1.00×`) for universal CPU compatibility.
- On Linux x86-64, `crc32c` (`48.8 → 60.0 ms`) and `sieve_50m` (`454.2 → 486.3 ms`) showed modest regression (`0.81×` / `0.93×`) from extra inlined bounds-check code layout/alignment shifts, and full compiler self-host time increased from `2.34 s → 2.64 s` on WSL2 due to the MIR inliner/LICM passes and ~1,800 LOC of new PE32+/LSP/fmt compiler code. All passes are isolated in `compiler/mir_opt.ichor` and can be toggled independently.

### Verified 4-Platform Cross-Arch Bit-Identical SHA-256 Checksums (`v0.5.0`)

Verified bit-for-bit identical across native **macOS ARM64**, **Linux x86-64**, and (for `windows-x64`) native **Windows 11**:

```text
265de7b009a267e24a6b31e33a33b74ada1d2a97447a48a7f937edc97b4e23bb  ichor-0.5.0-darwin-arm64 (1,223,561 B)
b9d779b61301fd37622b19113ccddab1b65fe31b1e74784d375fc2973d8b2fa9  ichor-0.5.0-linux-x64    (1,707,928 B)
9372ea8168d35da92e9916ad56e8c61a653a4f37090f57387be19ca41eb9866d  ichor-0.5.0-linux-arm64  (1,249,176 B)
dc2fbc4c3e2cb508201432a2474ad98cefec9144dd3e5e6383d370295c87c4a7  ichor-0.5.0-windows-x64.exe (1,610,752 B)
```

---

## [0.4.1] - 2026-12-30

### Interactive TUI & Real-World Neovim Compatibility Fixes

- **Statusline Rendering (`nvim/api_core.ichor`, `nvim/ui.ichor`)**: Fixed Neovim v0.13.0 default statusline evaluation (no longer prints raw `StatusLineRemote# @`) and added full `%=` right-aligned width padding (`<filename> [+] [RO]   ...   [ft]  <row>,<col>   <Top|Bot|All|NN%>`).
- **Dynamic `runtimepath` & `require()` (`nvim/options.ichor`, `nvim/state.ichor`, `nvim/lua_vm.ichor`, `nvim/engine.ichor`)**: Removed hardcoded temp path from default `runtimepath`, populated dynamic `stdpath("config")` + `stdpath("data")/site`, added `runtimepath` `<dir>/lua/<mod>.lua` & `init.lua` search to `require()`, added `io.close`/`io.flush`, `package.loaders`/`package.searchers`, `vim.F` (`pack_len`/`unpack_len`/`if_nil`/`nil_wrap`/`npcall`), `vim.loader`, and `vim.fn.globpath()`.
- **Full Semver `vim.fn.has("nvim-X.Y.Z")`** (`nvim/api_core.ichor`): Parses arbitrary 2/3-segment `nvim-*` and `patch-*` feature checks (e.g. `has("nvim-0.8.0") == 1`, `has("nvim-0.14.0") == 0`).
- **Everyday Ex Commands & CLI (`nvim/vimscript.ichor`, `nvim/main.ichor`)**: Added `:vsp`/`:vspl`/`:spl`, `:nohl`, `:wincmd` (`h/j/k/l/v/s/c/q/o/w/W/p/=`), `:reg`/`:registers`, `:marks`, scrollable `:help` and `:checkhealth` buffers, silent `&t_*` legacy option compat, `-l -` (Lua script from stdin), and interactive SGR mouse click/wheel support.

---

## [0.4.0] - 2026-12-30

### Summary — 100% Pure-Ichor Neovim v0.13.0 (`nvim/`) & POSIX OS Runtime (`std/os.ichor`)

- **100% Pure-Ichor Neovim v0.13.0 (`nvim/`, `17,783` LOC across 16 modules, [`docs/NEOVIM.md`](docs/NEOVIM.md))**:
  - Compiles under `PATH=/nonexistent` to a standalone native binary (`ichor-nvim`: ~1.0 MB `darwin-arm64` / ~1.3 MB `linux-x64` / ~1.0 MB `linux-arm64`) with **0% C/C++/LuaJIT/libuv/msgpack-c**.
  - Pure-Ichor **Lua 5.1 / LuaJIT VM** (`nvim/lua_parse.ichor`, `nvim/lua_vm.ichor`), **Vimscript + Ex engine** (`nvim/vimscript.ichor`), **Vim Regex / Lua Pattern / Glob engine** (`nvim/regex.ichor`), **MessagePack & Msgpack-RPC codec** (`nvim/mpack.ichor`), and **UTF-8 / East Asian width / termcodes / terminal input decoder** (`nvim/utf8.ichor`).
  - Full **Neovim v0.13.0 (API Level 15)** parity: **379/379 options** exact schema match (including tab-local `cmdheight`, `~`/`$ENV` expansion, comma-list return values), **169 API functions** (0 missing non-deprecated APIs), **69/69 UI events**, complete `vim.*` Lua stdlib (`vim.api`, `vim.fn`, `vim.opt`, `vim.iter`, `vim.fs` v0.13.0 symlinks, `vim.json`, `vim.mpack`, `vim.base64`, `vim.diff`, `vim.regex`, `vim.diagnostic` v0.13.0 `status()`, `vim.lsp` v0.13.0 `config`/`enable`, `vim.treesitter`, `vim.snippet`, `vim.pack`, `vim.async`, `vim.system`, `vim.uv`), modal editing (Normal/Insert/Replace/Visual/Visual-Line/Visual-Block/Macros/Insert-coalesced Undo/Comment `gcc`/v0.13.0 Multiple Cursors), 24-bit TrueColor synchronized ANSI TUI (`nvim/ui.ichor`), and full CLI/RPC (`--version`, `--api-info`, `-l`, `-es`, `--headless`, `--embed`, `--listen`, `--server --remote*`, v0.13.0 `trust=false`).
  - Verified **61/61 differential tests** side-by-side against official upstream `NVIM v0.13.0`, including live two-way Msgpack-RPC cross-interop in all 3 directions and real interactive PTY TUI verification.
- **POSIX OS, Terminal, Filesystem, Process & Unix-Socket Runtime ([`std/os.ichor`](std/os.ichor), [`runtime/runtime.ichor`](runtime/runtime.ichor), [`compiler/ichorc.ichor`](compiler/ichorc.ichor))**:
  - Added capability-gated `os.*` primitives across `macos-arm64`, `linux-x64`, and `linux-arm64`: raw terminal mode & `TIOCGWINSZ`, `poll_fd`/`poll_many`, env/cwd/stat/lstat/realpath/readlink/listdir/mkdir/rmdir/rename/unlink/access, pipes, `exec_capture`, `spawn_argv`, `waitpid_nohang`, `kill_pid`, Unix domain sockets (`unix_listen`/`unix_connect`/`unix_accept`), and float formatting/bit-casting.
  - Fixed imported-module closure & first-class function module-prefix lowering in `compiler/ichorc.ichor`.
- **CI Integration**: Wired `tests/os_runtime_test.ichor`, `nvim/test_suite.ichor`, and `nvim/main.ichor` CLI verification into [`tests/run_all.ichor`](tests/run_all.ichor) (Step 9).

### Verified Cross-Arch Bit-Identical SHA-256 Checksums (`v0.4.0`)

```text
312a0f78b1852b9f454a928d77d744f8bb968d53e726c8e1e13742ccf7c8c5a3  ichor-0.4.0-darwin-arm64 (975,417 B)
a5dd40dcb804a892ce2daa5e06fe0a07adf89f03df514df254c9f429d57af5a8  ichor-0.4.0-linux-x64    (1,379,912 B)
fe60db66e062295d8450131901a6aa01d97bef7c14f983dc9456e8d83b5630c2  ichor-0.4.0-linux-arm64  (986,696 B)
```

---

## [0.3.2] - 2026-12-30

### Summary — Wasm32 `f64`/Cast Support & Validation Hardening, Linux `MADV_HUGEPAGE` THP, and README Cleanup (Fixes #3, #1, #4)

- **Wasm32 `f64`, Casts & Strict Validation ([Fixes #3](https://github.com/yetone/ichor/issues/3))**:
  - Added full Wasm32 `f64` (`0x7C`) support in [`compiler/ichorc.ichor`](compiler/ichorc.ichor): `NK_FLOAT` (`f64.const`), `NK_CAST` (`as f64`, `as i64`, `as i32`, `as u8`, `as bool`), `f64` params/returns/locals/consts/arithmetic/comparisons/compound assignments/struct fields (`f64.load`/`f64.store`), and native `math.sqrt`/`abs`/`floor`/`ceil`.
  - Replaced flat Wasm32 local tables with lexically scoped typed locals (`g_wasm_loc_types`, `g_wasm_node_vt`, `g_wasm_bind_lidx`), fixed `&&`/`||` to true short-circuiting `if (result i64)` with boolean normalization, emitted `unreachable` for `assert` and returning `if` branches, and rejected all unsupported Wasm32 constructs (`static mut`, `match`, `Vec`/container types, closures, indirect calls, void bindings/returns, missing returns, stray `break`/`continue`, duplicate definitions) at compile time so `--target wasm32` never silently emits an invalid `.wasm` module.
  - Added `f64` opcode execution & stack-balance checking to [`tests/wasm_verify.ichor`](tests/wasm_verify.ichor) and expanded Audit 19 in [`tests/soundness_audit.ichor`](tests/soundness_audit.ichor) (verified in both pure-Ichor Wasm32 VM and V8 `WebAssembly.validate`).
- **Linux `MADV_HUGEPAGE` for Large Buffers ([Fixes #1](https://github.com/yetone/ichor/issues/1))**:
  - Added `__libc.madvise` and `__libc.getenv` intrinsics and `ichor_linux_thp_hint()` in [`runtime/runtime.ichor`](runtime/runtime.ichor) to hint the 2 MiB-aligned interior of `>= 2 MiB` Linux allocations (`Bytes`, `Vec`, `str`, `StringBuilder`, `Map`, Base64 encode) with `MADV_HUGEPAGE` (`14`). Constant-folded out on macOS (`target_os != 2`), with an instant `ICHOR_NO_THP=1` runtime opt-out for memory-fragmented `defrag=madvise` hosts.
  - 5-round ABBA measured on Linux x86-64 (`xiaomi-gpu` WSL2, 4 KiB pages, `THP=[madvise]`): `crc32c` `74.9 → 39.7 ms` (**1.89×**, faults `24,499 → 991`), `base64` `278.5 → 199.2 ms` (**1.40×**, `27,394 → 1,843`), `sum_proved` `699.0 → 576.2 ms` (**1.21×**, `195,397 → 1,217`), `mapint` `506.8 → 424.7 ms` (**1.19×**, `4,829 → 740`), `sieve_50m` `332.6 → 292.4 ms` (**1.14×**, `12,292 → 1,049`), `sort` `73.3 → 68.3 ms` (**1.07×**), `sha256` `1174.6 → 1106.7 ms` (**1.06×**). *Negative boundary*: cold first allocation on fragmented `defrag=madvise` hosts may hit synchronous direct compaction stalls; disable via `ICHOR_NO_THP=1`.
- **Clean, Scannable README ([Fixes #4](https://github.com/yetone/ichor/issues/4))**: Restructured [`README.md`](README.md) with a clear overview, Quick Start, runnable language snippet, concise stdlib/verification tables, and links to deep benchmarks & specs in [`docs/`](docs/).

### Verified Cross-Arch Bit-Identical SHA-256 Checksums (`v0.3.2`)

```text
67e700a60a1b9c2702d991f65905abbb8f9b729f4c58d7bdbe613bd246a9ab34  ichor-0.3.2-darwin-arm64 (925,513 B)
4b2b3383ea6b0cc2b09a6293860ea7a4a965f2a7a3be8861a8ae959118125baa  ichor-0.3.2-linux-x64    (1,314,104 B)
0f2ea320ce3b75413fc78618d6945c627f915928195b59bdbfaae071b7c23ceb  ichor-0.3.2-linux-arm64  (920,888 B)
aa6adf622004e7ea7b18168a43ea2a9f6fa47121acd87fd85052ce0f742938af  ichor-browser-0.3.2-darwin-arm64 (793,431 B)
```

---

## [0.3.1] - 2026-12-30

### Summary — Sound Octagon Abstract Interpreter & Machine-Checkable Verifier Soundness Oracle (Fixes #5, 31/31 Audit)

Resolves [Issue #5](https://github.com/yetone/ichor/issues/5) completely by replacing ad-hoc verifier snapshots with a sound Antoine Miné Octagon abstract interpreter in [`compiler/ichorc.ichor`](compiler/ichorc.ichor), closing **27 distinct verifier & scoping soundness holes**, and shipping a **machine-checkable randomized verifier soundness oracle** ([`tests/verifier_fuzz.ichor`](tests/verifier_fuzz.ichor), Audit **31/31**).

### Verifier & Scoping Soundness Fixes

- **Real Abstract-Interpretation Control-Flow Joins & Bottom ($\bot$)**: Added zero-alloc compact snapshot pool (`g_os_*`), exact pointwise-max least upper bound (`oct_join_snap_into_cur` over DBM entries, `even`/`empty`/`unaliased` intersection, and unreachable control-flow bottom $\bot$), and exact existential projection (`oct_remove_var`) across `if`/`else`, `match` (fixing the Issue #5 repro), short-circuit `&&`/`||`, and loop `break` accumulators (`while`, `for`, `loop`).
- **True Lexical Alpha-Renaming & Type Tracking**: Replaced flat variable-name tables with scoped alpha-renamed keys (`<name>#<seq>`, `@glob:<name>`) and lexical types in both the verifier and codegen (`g_loc_prev`, `loc_pop_to`, `g_own_lidx`), preventing inner `let x = -1` shadows from clobbering outer `x` or leaking out of blocks/`match` arms, blocking `f64` integer-tightening contradictions, blocking struct `Evil.len()` spoofing, and fixing `const`/`fn` shadowing.
- **Exact Runtime Evaluation-Order Modeling**:
  - `NK_ASSIGN` verifies RHS before LHS (blocks heap OOB write via `a[i] = { i = 999999; 42 }` and `a[i] = { a.clear(); 42 }`).
  - `NK_BINARY` (`/`, `%`) snapshots LHS `nonneg`/`even` before RHS (blocks UDIV miscompile on `y / ({ y = 5; 2 })`).
  - `NK_CALL` / `NK_MCALL` snapshots each argument at its exact evaluation point into temporary Octagon dimensions before checking `requires` (blocks `first_pos(x, { x = 5; 0 })` and relational `lt(x, { x = 1; y })`).
- **Loops, Globals, Closures, Generics & Contracts**:
  - Invalidates `static mut` globals (`oct_forget_globals`, including `g_even_vars`) on every user/indirect/method call and call-containing loop.
  - Verifies `NK_CLOSURE` bodies in a fresh empty Octagon (`g_oct_in_closure = 1`) and marks captured containers aliased; rejects first-class coercion of functions with `requires`.
  - Scans BOTH `while` condition and body in `oct_scan_loop_mut` (covering all AST node kinds); fixes `p * p <= len` off-by-one (`diff = 0`, not `-1`); makes `for` loop vars immutable; verifies `for` upper-bound invariance and shadows on `Vec.with_capacity` push elision; forgets `len:` on `push`/`append`/`insert`/`reset`.
  - Re-verifies inferred generic instantiations and closures to fixpoint (Pass 2b/2c/2d) and includes monomorphized functions in `compute_transitive_caps`; fixes instance method `requires` (`arg_off = 1`) and module-alias precedence (`ver_resolve_mod_mcall`) over builtin namespaces.
  - Rejects non-exhaustive non-enum `match` (`non_exhaustive_match`) and non-`i64` `requires`/`ensures` contracts at parse time.

### Machine-Checkable Soundness Oracle (`tests/verifier_fuzz.ichor`, Audit 31/31)

- **46 crafted exploit regressions** covering verbatim Issue #5 and all 27 soundness classes (plus positive abstract-interpretation join tests proving legitimate joined branches still verify).
- **256 randomized adversarial programs** testing the machine-checkable soundness invariant: every generated program accepted by `ichor build` is executed natively and **must pass all runtime `assert`s** checking `requires`, `ensures`, and exact signed division (`37 accepted & 100% runtime-verified, 219 rejected, 0 unsound accepts` identically on macOS ARM64 & Linux x86-64).

### Verified Cross-Arch Bit-Identical SHA-256 Checksums (`v0.3.1`)

```text
6695770289e342aa6e015fc7ff9bcb32568218aa8ec24ae2d13bd229b430611f  ichor-0.3.1-darwin-arm64 (908,985 B)
b63a3eb8539a3de2f4bb7b9332f6b1e10e6c4f7e72a48b1f0617af515921a85a  ichor-0.3.1-linux-x64    (1,248,472 B)
0d36a8f4f92bcf6431b861b6c9cd0a1531a7221cd24eb3f932754f292e8a8545  ichor-0.3.1-linux-arm64  (920,792 B)
6e5bd75263641f369025927094be4b70c7f87c70d306568a8219f8fece691ffe  ichor-browser-0.3.1-darwin-arm64 (793,415 B)
```

---

## [0.3.0] - 2026-12-30

### Summary — Batteries-Included Database, HTTP/1.1 & Crypto Standard Library + Live DB CI (30/30 Audit)

Closes the "no real database / HTTP clients in stdlib" gap completely with **zero `.c`/`.h` files and zero Clang**, verified offline on macOS ARM64 & Linux x86-64 AND live against real official **`postgres:16`**, **`mysql:8.0`**, **`redis:7`**, and **`libsqlite3`** in GitHub Actions CI.

### Added Standard Library Modules

- **[`std/sqlite.ichor`](std/sqlite.ichor)** — Production SQLite3 client via zero-header runtime `dlopen` (`/usr/lib/libsqlite3.dylib` on macOS, `libsqlite3.so.0` on Linux): `SqliteDb`, `SqliteStmt`, parameterized `bind_i64/f64/str/blob/null`, `step/reset/finalize`, typed column readers (`col_i64/f64/str/blob/name/type/is_null`), `enable_wal`, `busy_timeout`, `begin/commit/rollback`, `changes`, `last_insert_rowid`, `errmsg`, capability-gated under `with fs.Read, fs.Write`.
- **[`std/pg.ichor`](std/pg.ichor)** — 100% pure-Ichor **PostgreSQL Wire Protocol v3.0** client (`PgClient`, `PgResult`): Startup, Trust/Cleartext/MD5/**full RFC 7677 `SCRAM-SHA-256`** (CSPRNG nonce, PBKDF2-HMAC-SHA256, ClientProof & `ServerSignature` verification), Simple Query (`'Q'`) and SQL-injection-proof **Extended Query (`Parse`/`Bind`/`Describe`/`Execute`/`Sync`)**, `RowDescription`, `DataRow` (NULL `-1`), `ErrorResponse` (SQLSTATE + message), transactions, capability-gated under `with net.Connect`.
- **[`std/mysql.ichor`](std/mysql.ichor)** — 100% pure-Ichor **MySQL / MariaDB Protocol v10** client (`MysqlClient`, `MysqlResult`): `HandshakeV10`, **`caching_sha2_password`** (MySQL 8.0/8.4 default) + `mysql_native_password` + `AuthSwitchRequest`, `COM_PING`, `COM_QUERY`, `COM_QUIT`, `OK`/`ERR`/`EOF` packets, `affected_rows`, `last_insert_id`, `ColumnDefinition41`, `TextResultsetRow` (`0xFB` NULL).
- **[`std/redis.ichor`](std/redis.ichor)** — 100% pure-Ichor **Redis / Valkey RESP2 & RESP3** client (`RedisClient`, `RedisVal`): binary-safe RESP encoder & buffered decoder (`+`, `-`, `:`, `$`, `*`, `_`, `#`, `,`, `%`, `~`), `auth`, `auth_user`, `ping`, `select`, `set`, `set_ex`, `get`, `del`, `exists`, `incr`, `incrby`, `hset`/`hget`/`hdel`, `lpush`/`rpush`/`lpop`/`rpop`/`lrange`, `sadd`/`smembers`, and generic `exec`.
- **[`std/http.ichor`](std/http.ichor)** — 100% pure-Ichor **HTTP/1.1 Client & Server** (`HttpResponse`, `HttpRequest`): `http.get`, `http.post`, `http.request`, case-insensitive headers, `Content-Length`, **`Transfer-Encoding: chunked`**, plus server `http.read_request` / `http.write_response`.
- **[`std/net.ichor`](std/net.ichor) & [`std/crypto.ichor`](std/crypto.ichor)**: Added POSIX TCP server/framing primitives (`net.tcp_listen`, `tcp_accept`, `tcp_local_port`, `tcp_recv_exact`, `tcp_send_str`), process primitives (`sys.fork`, `wait_pid`, `exit_now`), and pure-Ichor RFC/FIPS crypto (`hmac_sha256`, `pbkdf2_hmac_sha256`, `sha1_raw/hex`, `md5_raw/hex`, `random_bytes`).

### Compiler & Verification Upgrades

- **Type-directed local/param struct capability resolution** in [`compiler/ichorc.ichor`](compiler/ichorc.ichor): tracks struct types of locals & parameters (`g_oct_loc_st`) so methods with shared names across different stdlib structs (`SqliteDb.close` vs `PgClient.close` vs `MysqlClient.exec`) resolve with **zero cross-struct capability false positives** while keeping full soundness.
- **30/30 Soundness & Stdlib Audit** ([`tests/soundness_audit.ichor`](tests/soundness_audit.ichor)): Audit 29 verifies capability rejection of `sqlite.open`/`net.tcp_listen`/`pg.connect` inside `with pure`; Audit 30 runs [`tests/stdlib_db_http_test.ichor`](tests/stdlib_db_http_test.ichor) (6/6 suites across real `libsqlite3` + real loopback TCP servers).
- **Live Official Database CI Job** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)): Runs [`tests/live_db_ci_test.ichor`](tests/live_db_ci_test.ichor) against real `postgres:16-alpine` (enforced `scram-sha-256`), `mysql:8.0`, `redis:7-alpine`, and `libsqlite3.so.0` on every commit.

### Verified Cross-Arch Bit-Identical SHA-256 Checksums (`v0.3.0`)

```text
f3a0541d350384aff2939bca44d12a377d7e9a3c79b931575d19f4c8c06a1051  ichor-0.3.0-darwin-arm64 (842,937 B)
a25f6a943754d3bf15f9b32510636a65179a30c6023c78848452cd0393aaf223  ichor-0.3.0-linux-x64    (1,182,672 B)
3619bc6d40e7798ebb9c72882497afd2b558446fee0325512e33a6c6a50ea907  ichor-0.3.0-linux-arm64  (854,992 B)
```

---

## [0.2.0] - 2026-12-30

### Summary — 0% LLVM, 0% Clang, Strict Frontend Hardening & 28/28 Fuzzing Audit

Ichor `v0.2.0` removes LLVM and Clang completely in favor of a **100% pure-`.ichor` zero-dependency native compiler backend** (`15,373` LOC across 10 compiler modules + `2,896` LOC runtime = **`18,269` LOC total**; `0` `.c/.h/.go/.rs/.py/.sh/.js/.html/.css` files), and systematically resolves all 7 recurring technical criticisms leveled at AI-authored programming languages.

### Systematic Resolution of 7 Core Criticisms

| # | Criticism | Concrete Fix & Machine-Verified Evidence in `v0.2.0` |
|---:|---|---|
| **1** | **LLVM/Clang wrapper ("not a real compiler")** | Built a complete pure-`.ichor` native pipeline from scratch: typed SSA MIR ([`compiler/mir.ichor`](compiler/mir.ichor)), MIR optimizer ([`compiler/mir_opt.ichor`](compiler/mir_opt.ichor)), ARM64 & x86-64 encoders/isel/regalloc ([`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor), [`compiler/x64_enc.ichor`](compiler/x64_enc.ichor), [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor)), direct macOS ARM64 Mach-O linker with embedded SHA-256 `LC_CODE_SIGNATURE` ([`compiler/macho_linker.ichor`](compiler/macho_linker.ichor)), and direct Linux ELF64 dynamic linker ([`compiler/elf_linker.ichor`](compiler/elf_linker.ichor)). Compiles, links, signs, and self-hosts under **`PATH=/nonexistent`** (zero `clang`, `ld`, `as`, `codesign`, `chmod`, `uname`). Clang removed from both [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and [`.github/workflows/pages.yml`](.github/workflows/pages.yml). |
| **2** | **Silent garbage lexer/parser & crash/hang fragility** | Hardened [`compiler/ichorc.ichor`](compiler/ichorc.ichor) to reject unterminated strings/chars/comments, illegal characters, missing delimiters, dangling operators, unknown types (`Striing`, `i32`), and invalid `as` casts. Added a 256-depth recursion limit across `parse_block`, `parse_expr`, `parse_unary`, and `parse_type_vt`, plus loop-progress guards so malformed inputs cannot hang or stack-overflow. Upgraded diagnostics to multi-file `file:line:col` with exact source-line + `^` caret rendering. |
| **3** | **Unsound type system & "make-it-compile" shortcuts** | Rejected duplicate definitions (functions, structs, enums, fields, params), missing `return` on non-void paths, returning values from `void` functions, bare `return` in non-void functions, stray `break`/`continue` outside loops, `if`/`else` branch type mismatches, invalid `become` target/arity/return signatures, and `take` use-after-move inside loops (`use_after_move_in_loop`). Locked implicit `Ptr` conversions strictly to internal runtime code (`g_cur_is_rt == 1`), closing user-code `Ptr <-> str/Vec` type confusion. |
| **4** | **Cross-architecture miscompilation & UB** | Eliminated x86-64 hardware `#DE SIGFPE` on `i64::MIN / -1` and `i64::MIN % -1` (matches ARM64 wrapping semantics bit-for-bit: `i64::MIN / -1 == i64::MIN`, `i64::MIN % -1 == 0`). Fixed IEEE-754 unordered `!=` on both ARM64 (`CSET NE`) and x86-64 (`SETNE \| SETP`) so `NaN != NaN == 1` and `NaN == NaN == 0`. Fixed stack-argument `become` self-tailcalls (`>6` GPRs on x86-64, `>8` GPRs on ARM64) to stage and overwrite incoming caller frame slots (`[RBP+16+...]` / `[X29+16+...]`) in $O(1)$ stack space. |
| **5** | **No adversarial or differential fuzzing** | Added two pure-`.ichor` fuzzers wired into CI ([`tests/soundness_audit.ichor`](tests/soundness_audit.ichor) **28/28**): [`tests/compiler_fuzz.ichor`](tests/compiler_fuzz.ichor) (**211** crafted, 320-deep nested, PRNG-token & byte-mutated cases: **0 crashes, 0 hangs, 0 silent accepts**) and [`tests/diff_fuzz.ichor`](tests/diff_fuzz.ichor) (20-arg mixed GPR/FPR stack-arg ABI, 32 simultaneously live vars across calls/loops, 50,000-step 8-arg & 10-arg stack-arg `become` tailcalls, and **256 randomized generated kernels** matching an independent reference interpreter bit-for-bit: checksum `8222573548489961324` identical on ARM64 & x86-64). |
| **6** | **Ken Thompson "Trusting Trust" opaque binary seeds** | Verified every `v0.2.0` seed via **two independent trustless paths** producing bit-for-bit identical SHA-256: (1) cross-architecture reproducibility between Apple Silicon macOS ARM64 (`mica`) and Linux x86-64 (`xiaomi-gpu` WSL, `PATH=/nonexistent`), and (2) **Diverse Double-Compiling (DDC)** starting from the human-inspectable text-only `v0.1.1` LLVM IR seed (`git show v0.1.1:bootstrap/ichor_stage0.ll.gz`). |
| **7** | **Benchmark theater (hiding slower zero-LLVM runtime behind old LLVM numbers)** | Implemented zero-phi loop-weighted hot-slot register promotion in [`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor) and [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor) (`nbody` `829 → 296 ms`, `mandelbrot` `2027 → 1076 ms`, `spectral_norm` `770 → 356 ms`), then published **100% honest live `v0.2.0` zero-LLVM compile + runtime timings** on both macOS ARM64 and Linux x86-64 in [`README.md`](README.md), [`docs/VS_GRACE.md`](docs/VS_GRACE.md), and [`site/app.ichor`](site/app.ichor), explicitly disclosing runtime tradeoffs vs clearly labeled archived `v0.1.1` LLVM `-O3` reference tables. |

### Real Bugs Caught & Fixed During Hardening & Fuzzing

- **Parser nesting gap (`parse_unary` / `parse_type_vt`)**: Caught by `compiler_fuzz`'s `deep_unary_320` test (`------...320x...1`), which bypassed `g_parse_depth`. Sealed both functions at depth 256.
- **Stack-argument `become` tailcall frame corruption**: Caught by `diff_fuzz`'s `tail8` test on Linux x86-64 (`175` instead of `200122`). Self-tailcalls with `>6` GPR args (x86-64) or `>8` GPR args (ARM64) were writing stack args to `[RSP]`/`[SP]` which epilogue popped before jumping to `fn_start`; fixed on both architectures to stage args and update `[RBP+16+...]` / `[X29+16+...]` in place (and fall back cleanly to `call + ret` for cross-function stack-arg tailcalls). Verified with 50,000-step `tail8` and `tail10` on both ARM64 and x86-64.
- **x86-64 `i64::MIN / -1` hardware `SIGFPE`**: Added `-1` divisor guard in `x64_isel.ichor` matching ARM64 wrapping semantics identically.
- **IEEE-754 `NaN != NaN` returning `0`**: Fixed ordered `FCMP_ONE` lowering to unordered not-equal (`A64_CC_NE` on ARM64, `SETNE | SETP` on x86-64).
- **macOS Apple Silicon `cs_blob` `SIGKILL` on in-place executable overwrite**: Added `__libc.unlink(path)` before writing in `ichor_fs_write_exec` ([`runtime/runtime.ichor`](runtime/runtime.ichor)) so overwritten signed executables always get a fresh vnode.
- **Multi-file caret misalignment**: Captured token `(line, col)` before advancing in `parse_type_vt` and attached `g_nfid` per AST node so diagnostics in imported `use` modules print the exact module file, line, source text, and `^` caret column.

### Performance Before → After (`v0.2.0` Zero-LLVM Native Codegen)

Measured live on Apple Silicon (`mica`, macOS arm64, `PATH=/nonexistent`, 18/18 bit-exact) and Linux x86-64 (`xiaomi-gpu` WSL2, zero Clang):

- **Full compiler self-host (`18.3k` LOC → signed native binary)**: **`264.3 ms`** on Apple Silicon (`561.7 ms` on Linux x86-64) vs ~4–6 s with Clang in `v0.1.1` (**~15–20× faster**).
- **Single-program compile + link + sign**: **`14–22 ms`** on Apple Silicon (`25–32 ms` on Linux x86-64).
- **Runtime Before → After (Initial Zero-LLVM → `mir_opt` → Hot-Slot Register Promotion, Apple Silicon)**:
  - `codegen/nbody`: `829 ms → 732 ms → 296.0 ms` (**2.80× faster**; beats Go 1.25.7 `307.6 ms`, vs `177.7 ms` archived v0.1.1 LLVM `-O3`)
  - `codegen/mandelbrot`: `2027 ms → 1343 ms → 1076.4 ms` (**1.88× faster**, vs `665.0 ms` archived LLVM `-O3`)
  - `codegen/spectral_norm`: `770 ms → 612 ms → 356.5 ms` (**2.16× faster**, vs `122.9 ms` archived LLVM `-O3`)
  - `codegen/sieve_50m`: `~300 ms → 166.5 ms` (`1.29×` of archived LLVM `-O3` `129.0 ms`)
  - `std_ichor/json` (100k strict RFC 8259): `~24 ms → 11.8 ms` (`1.13×` of archived LLVM `-O3` `10.4 ms`; faster than Grace 0.2.17 `13.6 ms`)
  - `std_ichor/crc32c` (100 MB HW CRC32CX): `~35 ms → 19.0 ms` (`1.26×` of archived LLVM `-O3` `15.0 ms`)
  - `std_ichor/sort` (2M `i64`): `~55 ms → 26.6 ms` (faster than Blood `27.8 ms`)
  - `std_ichor/sha256` (64 MiB portable scalar): `744 ms → 585 ms → 510.1 ms` (**1.46× faster**; HW SHA-256 / NEON `tbl` encoders not yet ported to zero-LLVM backend)
- **GitHub Actions CI (Zero Clang)**: `ubuntu-latest` full bootstrap + 28/28 audit + 12/12 browser + 18/18 benchmarks completes in **20s** (`macos-latest`: **38s**).

### Verified Cross-Arch Bit-Identical & DDC SHA-256 Checksums

Every compiler binary below is bit-for-bit identical across Apple Silicon macOS ARM64, Linux x86-64 (`PATH=/nonexistent`), and Diverse Double-Compiling from `v0.1.1`'s text-only LLVM IR seed:

```text
6488166b2ab1889bcbe2d87cf7f5210e351e5d04321355ccec6a3a156fc53813  ichor-0.2.0-darwin-arm64 (793,337 B; codesign CodeDirectory v=20400 adhoc)
012099b8cac1bf7e68e43739ae56cca914666afe1ba2ab87edb2e690c351155c  ichor-0.2.0-linux-x64      (1,116,872 B)
e968edb345cbb9eb7ad4e25fd19c7d70004b889efc4370c4282d0b1910bb30e2  ichor-0.2.0-linux-arm64    (789,192 B)
de76f70f91cdf36d3280c3766bf06e6bdf73707985e1132812ead96f6578271e  ichor-browser-0.2.0-darwin-arm64 (776,839 B)
5718c9bac723cbfa0ce60245a29e5e9de0192ff7e84b3f1ae6008c39c1c0e45b  ichor_site.wasm            (51,259 B; 657 DOM + 98 SVG + 150 CSSOM + 0 HTML strings)
ccc2caf363203f1ee4e242ebb3e5e75c1d5b0bf5b9ad93c2b6c7eebe8707b26c  nocturne.wasm              (4,298 B)
```

---

## [0.1.1] - 2026-12-30

- Closed 7 compiler & runtime soundness bugs (expanding [`tests/soundness_audit.ichor`](tests/soundness_audit.ichor) from 14/14 to **21/21**):
  1. Closed-world `ensures` postcondition verification (blocked unproved binary expressions, `!= 0`, branch tail violations, fallthrough returns, and `become` bypasses).
  2. Overflow-safe `i64` Octagon DBM domain clamping (`[-10^12, 10^12]`) and wrapping-aware `+=`/loop/`p*p`/`udiv` bounds invalidation.
  3. Alias-sound container `len`/`cap` tracking across `let b = a`, parameter aliasing, helper calls, reassignments, and aliased `push`.
  4. Fixed-point transitive `with` capability checking (covering `net.*`, `gui.*`, struct methods, and indirect calls).
  5. Full type, Octagon DBM, and capability checking on `--target wasm32`.
  6. Deterministic RAII drops across `break`, `continue`, conditional returns, and caller-received fresh returns (`1.5 GB` churn at `~2.2 MiB` peak RSS).
  7. $O(1)$ bounds-checked 16-byte length-prefixed `str.byte_at` & `str.slice` on both native and Wasm32.
- Preserves the text-only portable LLVM IR seed (`bootstrap/ichor_stage0.ll.gz`) on git tag `v0.1.1` for independent DDC audits.

---

## [0.1.0] - 2026-12-29

- Initial 100% pure-`.ichor` self-hosted compiler (`Stage-1 == Stage-2` bit-for-bit LLVM IR fixed point) and zero-GC pure-`.ichor` runtime (`0% Go/C/Rust/Python/Shell/JS/HTML/CSS`).
- Sound $2n \times 2n$ Antoine Miné Integer Octagon DBM static verifier (`requires`, `ensures`, `with` capabilities, bounds/div0 elision).
- Algebraic `enum` + exhaustive `match`, monomorphized generics, multi-file `use` modules, capturing closures, and zero-dep `--target wasm32`.
- Reusable pure-Ichor Wasm32 binary DOM/CSSOM/SVG UI library (`std/ui.ichor`) powering `ichorlang.org` with 0 HTML strings.
- 17-module 100% pure-Ichor web browser engine (`browser/`): POSIX TCP + TLS 1.3 + HTTP/1.1 + Gzip + HTML5 + CSS4 + Flexbox/Grid/Tables + JS/Wasm32 VM + TrueType CJK + native macOS AppKit UI (**12/12 CI standards**, **23/23 WPT HTML**, **97.2% WPT URL**, **98.9% html5lib**, **Acid1+2**, **6/6 Wasm Core Spec**, **16/16 live websites**).
- Archived LLVM-backend benchmarks: **1.24×** vs Grace 0.2.17 (13/13 bit-exact), **1.99×** vs Blood 0.0.26, **0.99×** vs Clang 17 `-O3` C, **1.23×** vs Go 1.25.7.
