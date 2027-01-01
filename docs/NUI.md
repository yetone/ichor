# Ichor NUI (`std.nui`) — 100% Pure-Ichor Cross-Platform Pure System-Native & Wasm32 UI Framework

**Write your application once in pure `.ichor` and compile directly (with 0% Electron, 0% Chromium, 0% Node.js, 0% LLVM, 0% Clang, 0% MSVC, and 0% C/Objective-C/C++/JS source files) to real OS-native desktop apps on macOS, Linux, and Windows plus a compact Wasm32 Native-DOM Web app.**

Live Wasm32 demo (generated directly from [`examples/nui_studio.ichor`](../examples/nui_studio.ichor)): **[ichorlang.org/nui.html](https://ichorlang.org/nui.html)**

---

## Architecture

A single `use std.nui as ui` import automatically selects:

- **Native targets (`macos-arm64`, `linux-x64`, `linux-arm64`, `windows-x64`)**: [`std/nui.ichor`](../std/nui.ichor) + [`ui/layout.ichor`](../ui/layout.ichor) (zero-GC O(N) 2-pass Flexbox / Wrap / Max-Size / Split / Tab / Scroll solver with O(1) free-list widget destruction & handle recycling) + [`std/nui_ui.ichor`](../std/nui_ui.ichor) (portable reactive signal & binding layer) + [`std/nui_updater.ichor`](../std/nui_updater.ichor) (cross-platform SemVer 2.0 + SHA-256 verified auto-updater) + dynamic pure-Ichor OS backends with real native C-ABI callbacks (`__raw.fn_ptr`):
- **One layout pass per event**: `ui.relayout(win)` inside an event handler queues the window, and the pass runs once when the handler returns; outside a handler it runs at once. `ui.rect_*` are always current, and `ui.layout_passes()` counts the passes.
  - **macOS ARM64 ([`ui/backend_macos.ichor`](../ui/backend_macos.ichor))**: Dynamically loads `libobjc.A.dylib`, `AppKit.framework`, `Foundation.framework`, and `QuartzCore.framework`; registers real Objective-C subclasses via `objc_allocateClassPair` + `class_addMethod` with native ARM64 Ichor IMPs; provides full `NSView` teardown & handle recycling, multi-window & modal sheets, `dispatch_async_f` GCD `post_event`, VoiceOver A11y, CJK IME composition guard, file drag-and-drop, popup `NSMenu` context menus, virtualized 10,000-row TableView, TreeView, CoreGraphics 2D Canvas, and 8 gradient-free Studio Themes.
  - **Linux x86-64 & ARM64 ([`ui/backend_linux.ichor`](../ui/backend_linux.ichor))**: Dynamically loads `libgtk-3.so.0`, `libgdk-3.so.0`, `libgobject-2.0.so.0`, `libglib-2.0.so.0`, and `libcairo.so.2` via `dlopen`/`dlsym`; wires native Ichor C-ABI callbacks through `g_signal_connect_data`, `g_idle_add`, and `g_timeout_add`; provides full widget teardown, multi-window modals, ATK A11y, GTK IM preedit guard, URI drag-and-drop, popup `GtkMenu`, 10,000-row virtualized TableView & TreeView, Cairo 2D Canvas, and 8 themes on Wayland and X11.
  - **Windows x86-64 ([`ui/backend_windows.ichor`](../ui/backend_windows.ichor))**: Dynamically loads `user32.dll`, `gdi32.dll`, `gdiplus.dll`, `comctl32.dll`, `dwmapi.dll`, `comdlg32.dll`, `shell32.dll`, `imm32.dll`, and `kernel32.dll` via `LoadLibraryA`/`GetProcAddress`; supports Per-Monitor DPI v2 (ClearType), GDI+ 4-format images & alpha Canvas, Owner-Draw rich lists / 10,000-row sortable TableView / TreeView, `PostMessageW` thread-safe dispatch, modal ownership cascades, IME guard, Unicode `WM_DROPFILES`, popup ContextMenu, and Windows 11 DWM themes with zero `msvcrt.dll` POSIX imports.
- **Web target (`--target wasm32`)**: Compiler target-overlay resolution automatically resolves `use std.nui` to [`std/nui.wasm32.ichor`](../std/nui.wasm32.ichor) and `use std.nui_updater` to [`std/nui_updater.wasm32.ichor`](../std/nui_updater.wasm32.ichor), emitting a compact 32-bit binary Native-DOM + CSSOM Flexbox command stream (opcodes `1..55`) with recycled virtualized DataGrid rows, TreeView, HiDPI `<canvas>`, modal dialogs, IME guard, drag-and-drop, and 8 zero-gradient themes. [`ui/web_pack.ichor`](../ui/web_pack.ichor) packages any NUI app into `<app>.wasm` + a zero-framework, zero-`innerHTML` `<app>.html` host loader.

---

## Pure System-Native Widget Matrix

| Widget / API | macOS AppKit | Linux GTK3 | Windows Win32 | Web Wasm32 DOM |
|---|---|---|---|---|
| `ui.window` | `NSWindow` + Dark/Light Aqua | `GtkWindow` + `GtkCssProvider` | `CreateWindowExW` + DWM Dark Mode | Viewport root + CSS custom properties |
| `ui.vstack` / `hstack` / `card` | `IchorNuiFlippedView` + `CALayer` | `GtkFixed` + CSS `.nui-card` | Flexbox solver + `BS_GROUPBOX` | CSS Flexbox (`column`/`row`/`.nui-card`) |
| `ui.tabs` / `tab_page` | `NSTabView` / `NSTabViewItem` | `GtkNotebook` | `SysTabControl32` (`TCM_INSERTITEMW`) | Native tab bar + panel visibility |
| `ui.hsplit` / `vsplit` / `scroll` | Flipped split + `NSScrollView` | Flipped split + `GtkScrolledWindow` | Proportional split layout | CSS Flexbox split + `overflow:auto` |
| `ui.heading` / `label` / `badge` | `NSTextField` (SF Pro / Mono) | `GtkLabel` + Pango/CSS | `STATIC` (Segoe UI / Consolas) | `<h2>` / `<span>` / `.nui-badge` |
| `ui.button` / `primary_button` / `danger_button` | `NSButton` (`bezelColor`) | `GtkButton` (`.suggested`/`.destructive-action`) | `BUTTON` (`BS_PUSHBUTTON`/`BS_DEFPUSHBUTTON`) | `<button type="button">` |
| `ui.input` / `password` / `textarea` | `NSTextField` / `NSSecureTextField` / `NSTextView` | `GtkEntry` / `GtkTextView` | `EDIT` (`ES_PASSWORD`/`ES_MULTILINE`) | `<input type="text|password">` / `<textarea>` |
| `ui.checkbox` / `toggle` | `NSButtonTypeSwitch` / `NSSwitch` | `GtkCheckButton` / `GtkSwitch` | `BUTTON` (`BS_AUTOCHECKBOX`) | `<input type="checkbox">` / `role="switch"` |
| `ui.slider` / `progress` | `NSSlider` / `NSProgressIndicator` | `GtkScale` / `GtkProgressBar` | `msctls_trackbar32` / `msctls_progress32` | `<input type="range">` / `<progress>` |
| `ui.select` / `list` | `NSPopUpButton` / native row list | `GtkComboBoxText` / `GtkListBox` | `COMBOBOX` / `LISTBOX` | `<select>` / `role="listbox"` |
| `ui.menu` / `menu_item` | Native macOS `NSMenu` bar | `GtkMenuBar` + `GtkMenu` | `CreateMenu` + `AppendMenuW` | Native dropdown menu bar |
| `ui.alert` / `open/save_file_dialog` | `NSAlert` / `NSOpenPanel` / `NSSavePanel` | `GtkFileChooserDialog` | `MessageBoxW` / `GetOpenFileNameW` | `window.alert` |
| `ui.clipboard_set` / `get` & `set_timer` | `NSPasteboard` & `NSTimer` | `GtkClipboard` & `g_timeout_add` | `OpenClipboard` (`CF_UNICODETEXT`) & `SetTimer` | `navigator.clipboard` & `setInterval` |
| `ui.state_new` / `std.nui_ui` signals | Reactive signals & bindings + auto-routing | Reactive signals & bindings | Reactive signals & bindings | Linear-memory reactive store (0 globals) |
| `ui.table` / `ui.tree` / `ui.canvas` | Virtualized `NSTableView` / Tree / CoreGraphics | Virtualized GTK Table / Tree / Cairo 2D | Owner-Draw 10k Table / Tree / GDI+ Canvas | Recycled DOM 10k Table / Tree / HiDPI `<canvas>` |
| `ui.destroy_widget` / `modal_window` / `post_event` | `NSView` teardown / Modal / GCD `dispatch_async_f` | GTK teardown / Modal / `g_idle_add` | `DestroyWindow` / Modal / `PostMessageW` | DOM teardown / `<dialog>` / microtask dispatch |
| `ui.enable_drop` / `context_menu_*` / `set_a11y_*` / `is_ime_composing` | `NSPasteboard` drop / `NSMenu` / VoiceOver / `NSTextInputClient` | URI drop / `GtkMenu` / ATK / GTK IM | `WM_DROPFILES` / `TrackPopupMenu` / UIA / IMM32 | HTML5 Drop / Popup Menu / ARIA / `compositionstart` |
| `std.nui_updater` | SemVer 2.0 + SHA-256 + Signed DMG swap & relaunch | SemVer 2.0 + SHA-256 + Atomic ELF swap | SemVer 2.0 + SHA-256 + Atomic `.exe` swap | SemVer 2.0 feed check + reload / release page |

---

## Quick Start: Write Once, Run Everywhere

```sh
# 1. Run natively on macOS (AppKit) or Linux (GTK3):
PATH=/nonexistent ./build/ichor build examples/nui_studio.ichor -o build/nui_studio
./build/nui_studio

# 2. Cross-compile standalone native binaries for all desktop platforms (zero LLVM/Clang/MSVC):
PATH=/nonexistent ./build/ichor build --target macos-arm64 examples/nui_studio.ichor -o build/nui_studio.macos-arm64
PATH=/nonexistent ./build/ichor build --target linux-x64   examples/nui_studio.ichor -o build/nui_studio.linux-x64
PATH=/nonexistent ./build/ichor build --target linux-arm64 examples/nui_studio.ichor -o build/nui_studio.linux-arm64
PATH=/nonexistent ./build/ichor build --target windows-x64 examples/nui_studio.ichor -o build/nui_studio.exe

# 3. Package the EXACT SAME source file for WebAssembly (Native Browser DOM):
PATH=/nonexistent ./build/ichor build ui/web_pack.ichor -o build/nui_pack
./build/nui_pack examples/nui_studio.ichor build/nui_studio.wasm build/nui.html "Ichor NUI Studio"

# 4. Run full automated E2E verification & honest benchmark:
ICHOR_NUI_HEADLESS=1 ./build/ichor run tests/nui_test.ichor
./build/ichor run bench/nui_vs_electron.ichor
```

---

## Measured Production Footprint & Verification (`v0.35.0`, 5-Tab `examples/nui_studio.ichor`)

Verified deterministically across all 5 build targets with byte-identical rebuilds:

| Metric | macOS ARM64 (`mica.local` / `mote.local`) | Linux x86-64 (`xiaomi-gpu` WSL2 Ubuntu 24.04) | Linux ARM64 (cross-compiled) | Windows 11 x86-64 (`xiaomi-gpu`, zero MSVC) | Web Wasm32 (Chromium Playwright) |
|---|---:|---:|---:|---:|---:|
| **Standalone 5-Tab Studio Size** | **533 KiB** (`545,469 B`, Mach-O) | **485 KiB** (`496,296 B`, ELF64) | **517 KiB** (`529,056 B`, ELF64) | **618 KiB** (`632,832 B`, PE32+ `.exe`) | **42 KiB** (`42,965 B` `.wasm`) + 86 KiB HTML |
| **10,000-Row Virtual DataGrid** | **PASS** (8 reusable native row views) | **PASS** (virtualized viewport rows, live Xvfb) | Deterministic ELF64 | **PASS** (Owner-Draw sort & scroll) | **PASS** (10,000 rows, 23 mounted DOM rows) |
| **1,000-Cycle Dynamic Destroy** | **PASS** (14,000 weak refs → 0 surviving handles) | **PASS** (returned to baseline) | — | **PASS** (0 GDI handle growth) | **PASS** (200 canvas subtrees reclaimed) |
| **Thread-Safe `post_event`** | **PASS** (2,049 ordered GCD deliveries) | **PASS** (512 concurrent `g_idle_add` + reentrant) | — | **PASS** (FIFO `PostMessageW` wakeup) | **PASS** (event dispatch verified) |
| **Automated Production E2E** | **10/10 PASS** (incl. visible AppKit & `leaks`) | **9/9 PASS** (GTK3 live Xvfb) | Reproducible 2× | **9/9 PASS** (zero `0xC0000139`) | **7/7 Node `0n` + Chromium 0 errors / 0 gradients** |

## Honest Current Scope & Limitations

- **Split-divider drag & Linux ARM64 runtime**: Interactive drag-resizing of split dividers is not yet wired, and Linux ARM64 binaries are deterministically cross-compiled and verified twice but not executed natively on ARM64 hardware in this CI setup.
- **Linux toolkit requirement**: The Linux native backend dynamically loads `libgtk-3.so.0` and `libcairo.so.2` at runtime; if GTK3 or a display server (`DISPLAY`/`WAYLAND_DISPLAY`) is absent, `std.nui` falls back cleanly to headless layout mode without crashing.
- **Wasm32 constraints**: Portable apps targeting both native desktop and `--target wasm32` should use `std.nui` / `std.nui_ui` reactive signals and top-level `fn(i64, i64, i64)` event dispatchers (closures and `static mut` remain rejected on `--target wasm32`).
- **Auto-Updater trust model**: `std.nui_updater` verifies `SHA256SUMS.txt` over HTTPS to reject corrupted or truncated downloads; cryptographic detached signatures (e.g., Ed25519/notarized Developer ID) remain optional future hardening.
