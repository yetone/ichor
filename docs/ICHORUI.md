# IchorUI (`std.ichorui`) — 100% Pure-Ichor Cross-Platform Pure System-Native & Wasm32 UI Framework

**Write your application once in pure `.ichor` and compile directly (with 0% Electron, 0% Chromium, 0% Node.js, 0% LLVM, 0% Clang, 0% MSVC, and 0% C/Objective-C/C++/JS source files) to real OS-native desktop apps on macOS, Linux, and Windows plus a compact Wasm32 Native-DOM Web app.**

Live Wasm32 demo (generated directly from [`examples/ichorui_studio.ichor`](../examples/ichorui_studio.ichor)): **[ichorlang.org/ui.html](https://ichorlang.org/ui.html)**

## Updating an app to v0.42.0

Import `std.ichorui` for widgets, `std.ichorui_rx` for reactive bindings and `std.ichorui_updater` for updates. Public constants use the `IUI_` prefix. Regenerate the HTML and Wasm together with `ichorui_pack` so the host uses the matching `iui_*` exports and `.iui-*` selectors (opcodes `1..71`, including `OP_SET_TRANSFORM = 70` and `OP_SET_SEL_ANIM = 71`).

Set `ICHORUI_HEADLESS=1` to exercise native controls without showing windows, `ICHORUI_NO_DISPLAY=1` to test layout alone, `ICHORUI_REDUCED_MOTION=1` to force reduced-motion instant settlement, and `ICHORUI_LEAK_CHECK=1` to pause AppKit production tests for `leaks`/`heap` sampling. Legacy `ICHOR_NUI_*` env vars remain supported as fallbacks. Use `wasm_verify --ichorui` for the Wasm32 suite.

---

## Architecture

A single `use std.ichorui as ui` import automatically selects:

- **Native targets (`macos-arm64`, `linux-x64`, `linux-arm64`, `windows-x64`)**: [`std/ichorui.ichor`](../std/ichorui.ichor) + [`ui/layout.ichor`](../ui/layout.ichor) (zero-GC O(N) 2-pass Flexbox / Wrap / Max-Size / Split / Tab / Scroll solver with O(1) free-list widget destruction & handle recycling) + [`std/ichorui_rx.ichor`](../std/ichorui_rx.ichor) (portable reactive signal & binding layer) + [`std/ichorui_updater.ichor`](../std/ichorui_updater.ichor) (cross-platform SemVer 2.0 + SHA-256 verified auto-updater) + dynamic pure-Ichor OS backends with real native C-ABI callbacks (`__raw.fn_ptr`):
- **One layout pass per event**: `ui.relayout(win)` inside an event handler queues the window, and the pass runs once when the handler returns; outside a handler it runs at once. `ui.rect_*` are always current, and `ui.layout_passes()` counts the passes.
  - **macOS ARM64 ([`ui/backend_macos.ichor`](../ui/backend_macos.ichor))**: Dynamically loads `libobjc.A.dylib`, `AppKit.framework`, `Foundation.framework`, and `QuartzCore.framework`; registers real Objective-C subclasses via `objc_allocateClassPair` + `class_addMethod` with native ARM64 Ichor IMPs; provides full `NSView` teardown & handle recycling, multi-window & modal sheets, `dispatch_async_f` GCD `post_event`, VoiceOver A11y, CJK IME composition guard, file drag-and-drop, popup `NSMenu` context menus, virtualized 10,000-row TableView, TreeView, CoreGraphics 2D Canvas, and 8 gradient-free Studio Themes.
  - **Linux x86-64 & ARM64 ([`ui/backend_linux.ichor`](../ui/backend_linux.ichor))**: Dynamically loads `libgtk-3.so.0`, `libgdk-3.so.0`, `libgobject-2.0.so.0`, `libglib-2.0.so.0`, and `libcairo.so.2` via `dlopen`/`dlsym`; wires native Ichor C-ABI callbacks through `g_signal_connect_data`, `g_idle_add`, and `g_timeout_add`; provides full widget teardown, multi-window modals, ATK A11y, GTK IM preedit guard, URI drag-and-drop, popup `GtkMenu`, 10,000-row virtualized TableView & TreeView, Cairo 2D Canvas, and 8 themes on Wayland and X11.
  - **Windows x86-64 ([`ui/backend_windows.ichor`](../ui/backend_windows.ichor))**: Dynamically loads `user32.dll`, `gdi32.dll`, `gdiplus.dll`, `comctl32.dll`, `dwmapi.dll`, `comdlg32.dll`, `shell32.dll`, `imm32.dll`, and `kernel32.dll` via `LoadLibraryA`/`GetProcAddress`; supports Per-Monitor DPI v2 (ClearType), GDI+ 4-format images & alpha Canvas, Owner-Draw rich lists / 10,000-row sortable TableView / TreeView, `PostMessageW` thread-safe dispatch, modal ownership cascades, IME guard, Unicode `WM_DROPFILES`, popup ContextMenu, and Windows 11 DWM themes with zero `msvcrt.dll` POSIX imports.
- **Web target (`--target wasm32`)**: Compiler target-overlay resolution automatically resolves `use std.ichorui` to [`std/ichorui.wasm32.ichor`](../std/ichorui.wasm32.ichor) and `use std.ichorui_updater` to [`std/ichorui_updater.wasm32.ichor`](../std/ichorui_updater.wasm32.ichor), emitting a compact 32-bit binary Native-DOM + CSSOM Flexbox command stream (opcodes `1..55`) with recycled virtualized DataGrid rows, TreeView, HiDPI `<canvas>`, modal dialogs, IME guard, drag-and-drop, and 8 zero-gradient themes. [`ui/web_pack.ichor`](../ui/web_pack.ichor) packages any IchorUI app into `<app>.wasm` + a zero-framework, zero-`innerHTML` `<app>.html` host loader.

---

## Pure System-Native Widget Matrix

| Widget / API | macOS AppKit | Linux GTK3 | Windows Win32 | Web Wasm32 DOM |
|---|---|---|---|---|
| `ui.window` | `NSWindow` + Dark/Light Aqua | `GtkWindow` + `GtkCssProvider` | `CreateWindowExW` + DWM Dark Mode | Viewport root + CSS custom properties |
| `ui.vstack` / `hstack` / `card` | `IchorUiFlippedView` + `CALayer` | `GtkFixed` + CSS `.iui-card` | Flexbox solver + `BS_GROUPBOX` | CSS Flexbox (`column`/`row`/`.iui-card`) |
| `ui.tabs` / `tab_page` | `NSTabView` / `NSTabViewItem` | `GtkNotebook` | `SysTabControl32` (`TCM_INSERTITEMW`) | Native tab bar + panel visibility |
| `ui.hsplit` / `vsplit` / `scroll` | Flipped split + `NSScrollView` | Flipped split + `GtkScrolledWindow` | Proportional split layout | CSS Flexbox split + `overflow:auto` |
| `ui.heading` / `label` / `badge` | `NSTextField` (SF Pro / Mono) | `GtkLabel` + Pango/CSS | `STATIC` (Segoe UI / Consolas) | `<h2>` / `<span>` / `.iui-badge` |
| `ui.button` / `primary_button` / `danger_button` | `NSButton` (`bezelColor`) | `GtkButton` (`.suggested`/`.destructive-action`) | `BUTTON` (`BS_PUSHBUTTON`/`BS_DEFPUSHBUTTON`) | `<button type="button">` |
| `ui.input` / `password` / `textarea` | `NSTextField` / `NSSecureTextField` / `NSTextView` | `GtkEntry` / `GtkTextView` | `EDIT` (`ES_PASSWORD`/`ES_MULTILINE`) | `<input type="text|password">` / `<textarea>` |
| `ui.checkbox` / `toggle` | `NSButtonTypeSwitch` / `NSSwitch` | `GtkCheckButton` / `GtkSwitch` | `BUTTON` (`BS_AUTOCHECKBOX`) | `<input type="checkbox">` / `role="switch"` |
| `ui.slider` / `progress` | `NSSlider` / `NSProgressIndicator` | `GtkScale` / `GtkProgressBar` | `msctls_trackbar32` / `msctls_progress32` | `<input type="range">` / `<progress>` |
| `ui.select` / `list` | `NSPopUpButton` / native row list | `GtkComboBoxText` / `GtkListBox` | `COMBOBOX` / `LISTBOX` | `<select>` / `role="listbox"` |
| `ui.menu` / `menu_item` | Native macOS `NSMenu` bar | `GtkMenuBar` + `GtkMenu` | `CreateMenu` + `AppendMenuW` | Native dropdown menu bar |
| `ui.alert` / `open/save_file_dialog` | `NSAlert` / `NSOpenPanel` / `NSSavePanel` | `GtkFileChooserDialog` | `MessageBoxW` / `GetOpenFileNameW` | `window.alert` |
| `ui.clipboard_set` / `get` & `set_timer` | `NSPasteboard` & `NSTimer` | `GtkClipboard` & `g_timeout_add` | `OpenClipboard` (`CF_UNICODETEXT`) & `SetTimer` | `navigator.clipboard` & `setInterval` |
| `ui.state_new` / `std.ichorui_rx` v2 closures | Capturing-closure signals, effects & computed | Capturing-closure signals, effects & computed | Capturing-closure signals, effects & computed | First-class Wasm32 closures & linear-memory store |
| `ui.table` / `ui.tree` / `ui.canvas` | Virtualized 10k multi-select & inline-edit `NSTableView` / Tree / CoreGraphics | Virtualized 10k multi-select & `GtkEntry` inline-edit Table / Tree / Cairo 2D | Owner-Draw 10k multi-select & `EDIT` inline-edit Table / Tree / GDI+ Canvas | Recycled DOM 10k multi-select & inline-edit Table / Tree / HiDPI `<canvas>` |
| `ui.richtext` / draggable `hsplit`/`vsplit` | `NSAttributedString` TextKit + links / resize-cursor divider drag | `GtkTextView`/`GtkTextTag` + links / `GtkEventBox` divider drag | GDI+ ClearType runs + `IDC_HAND` links / `SetCapture` divider drag | Zero-`innerHTML` DOM runs + links / pointer-drag divider |
| `ui.anim_tween` / `ui.anim_spring` / `set_transform` / `set_selection_animated` / `set_opacity` / `set_scrollbar_style` | Refresh-adaptive (`display_refresh_hz()`, 60–240Hz) `NSTimer` + GPU `CATransform3D` (`CENTER`/`BOTTOM_RIGHT`/`TOP`) + `CALayer` Sliding Selection Pill + HUD spring + `NSWorkspace` Reduced Motion | Refresh-adaptive (`gdk_monitor_get_refresh_rate`) `g_timeout_add` + anchored transforms + Cairo Sliding Selection Pill + HUD fade + `gtk-enable-animations` | Refresh-adaptive (`EnumDisplaySettingsW`) `SetTimer` + DPI-aware transforms + GDI+ Sliding Selection Pill + HUD fade + `SPI_GETCLIENTAREAANIMATION` | `requestAnimationFrame` (0 idle) + GPU `translate3d`/`scale` + `.iui-sel-pill` + `prefers-reduced-motion` sync |
| `ui.destroy_widget` / `modal_window` / `post_event` | `NSView` teardown / Modal / GCD `dispatch_async_f` | GTK teardown / Modal / `g_idle_add` | `DestroyWindow` / Modal / `PostMessageW` | DOM teardown / `<dialog>` / microtask dispatch |
| `ui.enable_drop` / `context_menu_*` / `set_a11y_*` / `is_ime_composing` | `NSPasteboard` drop / `NSMenu` / VoiceOver / `NSTextInputClient` | URI drop / `GtkMenu` / ATK / GTK IM | `WM_DROPFILES` / `TrackPopupMenu` / UIA / IMM32 | HTML5 Drop / Popup Menu / ARIA / `compositionstart` |
| `std.ichorui_updater` + `std.ed25519` | SemVer 2.0 + pinned Ed25519 `SHA256SUMS.txt.sig` + Apple-notarized DMG swap | SemVer 2.0 + pinned Ed25519 + atomic ELF swap | SemVer 2.0 + pinned Ed25519 + atomic `.exe` swap | SemVer 2.0 + pinned Ed25519 manifest check + reload |

---

## Quick Start: Write Once, Run Everywhere

```sh
# 1. Run natively on macOS (AppKit) or Linux (GTK3):
PATH=/nonexistent ./build/ichor build examples/ichorui_studio.ichor -o build/ichorui_studio
./build/ichorui_studio

# 2. Cross-compile standalone native binaries for all desktop platforms (zero LLVM/Clang/MSVC):
PATH=/nonexistent ./build/ichor build --target macos-arm64 examples/ichorui_studio.ichor -o build/ichorui_studio.macos-arm64
PATH=/nonexistent ./build/ichor build --target linux-x64   examples/ichorui_studio.ichor -o build/ichorui_studio.linux-x64
PATH=/nonexistent ./build/ichor build --target linux-arm64 examples/ichorui_studio.ichor -o build/ichorui_studio.linux-arm64
PATH=/nonexistent ./build/ichor build --target windows-x64 examples/ichorui_studio.ichor -o build/ichorui_studio.exe

# 3. Package the EXACT SAME source file for WebAssembly (Native Browser DOM):
PATH=/nonexistent ./build/ichor build ui/web_pack.ichor -o build/ichorui_pack
./build/ichorui_pack examples/ichorui_studio.ichor build/ichorui_studio.wasm build/ui.html "IchorUI Studio — Pure System-Native & Wasm32"

# 4. Run full automated E2E verification & honest benchmark:
ICHORUI_HEADLESS=1 ./build/ichor run tests/ichorui_test.ichor
./build/ichor run bench/ichorui_vs_electron.ichor
```

---

## Measured Production Footprint & Verification (`v0.42.0`, 6-Tab `examples/ichorui_studio.ichor`)

Verified deterministically across all 5 build targets with 24/24 bit-identical cross-host rebuilds:

| Metric | macOS ARM64 (`mica.local` / `hq.local`) | Linux x86-64 (`xiaomi-gpu` WSL2 Ubuntu 24.04) | Linux ARM64 (cross + QEMU 8.2.2) | Windows 11 x86-64 (`xiaomi-gpu`, zero MSVC) | Web Wasm32 (Chromium Playwright) |
|---|---:|---:|---:|---:|---:|
| **Standalone Studio Size** | **694 KiB** (`710,625 B`, Mach-O) | **693 KiB** (`710,096 B`, ELF64) | **645 KiB** (`660,936 B`, ELF64) | **898 KiB** (`919,552 B`, PE32+ `.exe`) | **67 KiB** (`69,019 B` `.wasm`) + 102 KiB HTML |
| **10,000-Row Multi-Select & Inline Edit** | **PASS** (8 reused views, Return/Esc) | **PASS** (live GTK3 + `GtkEntry`) | **PASS** (QEMU headless) | **PASS** (Owner-Draw + UTF-16 `EDIT`) | **PASS** (recycled DOM rows + sliding pill) |
| **RichText + Draggable SplitPane** | **PASS** (`NSAttributedString`, 0 surviving handles) | **PASS** (`GtkTextTag`, 4,500 GObjects finalized) | **PASS** (QEMU headless) | **PASS** (GDI+ pixels, **0 GDI delta**) | **PASS** (13 runs, 2 links, pointer drag) |
| **High-Refresh Transform + Sliding Pill + Lifecycle** | **PASS** (`leaks` 0 new roots across 1,000 HUD cycles; HQ 120Hz timer P50 `8.337 ms`, `0.0%` idle CPU) | **PASS** (`fatal-warnings` live Xvfb, all sources removed at idle) | **PASS** (QEMU headless) | **PASS** (GDI `11 → 11` delta `0` across 1,500 cycles, timer stopped) | **PASS** (GPU `translate3d`/`scale`, 0 idle rAF, 0 gradients × 8 themes) |
| **Automated Production E2E** | **11/11 `run_all` + 14/14 AppKit PASS** (incl. visible AppKit) | **14/14 GTK3 PASS** (incl. `35/35 soundness` + fatal-warnings) | **7/7 QEMU PASS** + 2× byte-identical | **15/15 PASS** (zero `0xC0000139`, bit-exact) | **12/12 Node `0n` + Chromium 0 errors / 0 gradients** |

## Honest Current Scope & Limitations

- **Linux ARM64 & toolkit**: Linux ARM64 binaries are verified byte-identical across hosts and executed headlessly under QEMU 8.2.2; native ARM64 GTK3 GUI hardware rendering is not run in CI. On Linux, `std.ichorui` dynamically loads `libgtk-3.so.0` and `libcairo.so.2` (cleanly falling back to headless mode if absent).
- **Wasm32 constraints**: Both capturing and non-capturing closures now work natively on `--target wasm32` (powering `std/ichorui_rx.ichor` v2); module-level `static mut` globals and `Vec`/`Bytes` heap types remain native-only on `--target wasm32`.
- **Distribution signing**: macOS releases published via `scripts/release-ichorcast.py` are signed with Apple Developer ID Application (`LY7MVTUDZG`), notarized by Apple, stapled, Gatekeeper-verified, and accompanied by a pinned RFC 8032 Ed25519 signature (`SHA256SUMS.txt.sig`) verified fail-closed by `std.ichorui_updater`. Windows Authenticode `.pfx` signing hooks are wired in `.github/workflows/release.yml` and activate automatically when commercial Windows signing secrets are configured.
