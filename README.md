<p align="center">
  <a href="https://ichorlang.org">
    <img src="assets/ichor-logo.png" alt="Ichor" width="100%" />
  </a>
</p>

<p align="center">
  <strong>A 100% self-hosted, zero-GC, zero-LLVM systems language with native ARM64/x86-64/Wasm32 backends, Octagon DBM proofs, static capabilities, and a built-in DB/HTTP/UI standard library.</strong>
</p>

<p align="center">
  <a href="https://ichorlang.org">Website</a> ·
  <a href="docs/SPEC.md">Language Spec</a> ·
  <a href="docs/VS_GRACE.md">Benchmarks &amp; Audit</a> ·
  <a href="docs/IVIM.md">ivim (Neovim + FFI)</a> ·
  <a href="docs/BROWSER.md">Browser Engine</a> ·
  <a href="docs/NUI.md">NUI (Native + Wasm32 UI)</a> ·
  <a href="docs/RAYCAST.md">IchorCast App</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

---

## Overview & Purpose

**Why Ichor?** Modern systems toolchains typically require multi-gigabyte C/C++/LLVM stacks just to compile a binary, and leave memory-safety and static capability boundaries either unchecked or split across separate tools. Ichor's goal is to prove that a **single, small, 100% self-hosted systems language** with **zero external toolchain dependencies** (`PATH=/nonexistent`) and **compile-time static verification** can build real, demanding systems software end to end — from a multi-target native compiler and encrypted TLS/database clients to a cross-platform pure system-native UI framework (`std.nui` / `IchorCast`), a Neovim-compatible editor (`ivim`), and a web browser engine.

Ichor compiles directly to native **macOS ARM64 (Mach-O with embedded SHA-256 ad-hoc code signature)**, **Linux x86-64 / ARM64 (ELF64)**, **Windows x86-64 (PE32+ `.exe`)**, and **WebAssembly (`wasm32`)** without LLVM, Clang, GCC, MSVC, MinGW, or system linkers (`PATH=/nonexistent` works end-to-end).

- **Self-hosted & pure `.ichor`**: Compiler, lock-free multi-threaded SSA MIR inliner/optimizer & parallel codegen (100% bit-identical across `1..8` threads), Poletto-Sarkar regalloc & dual-ISA AVX-512/AVX2/FMA3/NEON auto-vectorizer, ARM64/x86-64/EVEX/SHA-NI/ARMv8-SHA2 encoders, Mach-O / **195 B static ELF64** / PE32+ linkers, Wasm32 emitter, built-in LSP 3.17 server (`ichor lsp`), formatter (`ichor fmt`), zero-DWARF stack traces, runtime, standard library, and test suites are written entirely in `.ichor` (no `.c`, `.go`, `.rs`, `.py`, `.sh`, or `.js` files in the repository).
- **Octagon DBM proofs & static capabilities**: A $2n \times 2n$ Antoine Miné Integer Octagon DBM abstract interpreter (with §4.2 strengthening, lexically scoped loop mutation analysis, and widening fixpoint) checks `requires`/`ensures` contracts, elides proven bounds and divide-by-zero checks, and enforces whole-program post-monomorphization static `with` capabilities (`pure`, `fs.Read`, `fs.Write`, `net.Connect`, `sys.Exec`, `sys.Thread`, `sys.Ffi` — including gating low-level `__raw`/`__libc` FFI primitives behind `with sys.Ffi`).
- **Built-in DB/HTTP/UI standard library**: Ships pure-Ichor TLS 1.3 (`std/tls.ichor`), HTTPS/HTTP/1.1 (redirects + gzip), SQLite3, PostgreSQL v3 (`SCRAM-SHA-256` + TLS), MySQL v10 (`caching_sha2_password` + TLS), Redis RESP2/3 (+ TLS), cross-platform pure system-native & Wasm32 UI (`std/nui.ichor`, `std/ui.ichor`), POSIX OS/terminal bindings (`std/os.ichor`), native OS threads + HW atomics (`std/thread.ichor`, `std/sync.ichor`), declarative `extern` FFI, RFC 3986 URLs, LZ77+Huffman Deflate/Zlib/Gzip, ReDoS-proof Thompson NFA regex, 64B SIMD RFC 8259 JSON, leaf SwissTable/4-ary Floyd Heap/IPS4o sort, and dual-ISA HW crypto (ARMv8.2 SHA2 + x86-64 SHA-NI + 4-way CRC-32C + AVX2/NEON Base64).

## Quick Start

Unpack your platform's bootstrap seed (requires only `gzip`) and verify the self-hosting fixed point (`Stage-1 == Stage-2`):

```sh
git clone https://github.com/yetone/ichor && cd ichor
mkdir -p build

# Pick macos-arm64, linux-x64, linux-arm64, or windows-x64:
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor_stage0
chmod +x build/ichor_stage0

# Bootstrap and verify Stage-1 == Stage-2 with zero external tools:
PATH=/nonexistent ./build/ichor_stage0 build bootstrap/bootstrap.ichor -o build/bootstrap
PATH=/nonexistent ./build/bootstrap --verify

# Compile, format, test, or start the built-in LSP server:
./build/ichor run examples/octagon_contracts.ichor
./build/ichor build --target windows-x64 tests/windows_native_test.ichor -o win_test.exe
./build/ichor build --target wasm32 examples/wasm_island.ichor -o island.wasm
./build/ichor fmt --check examples/octagon_contracts.ichor
./build/ichor test tests/selfhost_suite.ichor
./build/ichor lsp
```

## Language Snapshot

```rust
enum Scale { Half, Double }

fn safe_div(a: i64, b: i64) -> i64 requires b > 0 { a / b }

fn rescale(s: Scale, x: i64) -> i64 {
    var d: i64 = 1
    let k = match s {
        Scale::Half   => { d = 2; 1 },
        Scale::Double => 2,
    }
    // Octagon abstract interpreter joins both match arms (d >= 1) and proves d > 0:
    safe_div(x * k, d)
}

pub fn main() -> i64 {
    println(rescale(Scale::Half, 84))
    0
}
```

See [`docs/SPEC.md`](docs/SPEC.md) for the full language specification and [`examples/`](examples/) for runnable examples.

## Standard Library & Projects

| Component | Path | Summary |
|---|---|---|
| **Database Clients** | [`std/sqlite.ichor`](std/sqlite.ichor), [`std/pg.ichor`](std/pg.ichor), [`std/mysql.ichor`](std/mysql.ichor), [`std/redis.ichor`](std/redis.ichor) | Runtime-`dlopen` SQLite3 (`with fs.Read, fs.Write`); pure-Ichor PostgreSQL v3 SCRAM-SHA-256 + Extended Query + TLS, MySQL v10 `caching_sha2_password` + TLS, and Redis RESP2/3 + TLS (`with net.Connect`). Tested in CI against live `postgres:16`, `mysql:8.0`, `redis:7`, and `libsqlite3`. |
| **TLS 1.3, HTTPS, Regex &amp; Core** | [`std/tls.ichor`](std/tls.ichor), [`std/http.ichor`](std/http.ichor), [`std/url.ichor`](std/url.ichor), [`std/compress.ichor`](std/compress.ichor), [`std/regex.ichor`](std/regex.ichor), [`std/crypto.ichor`](std/crypto.ichor), [`std/json.ichor`](std/json.ichor) | Pure-Ichor TLS 1.3/1.2 (`X25519`/`AES-GCM`/`ChaCha20-Poly1305`/X.509 DER/RFC 6125), HTTPS + redirects + gzip, RFC 3986 URLs, LZ77+Huffman Deflate/Zlib/Gzip, ReDoS-proof Thompson NFA regex, 20.5× ARM64 HW SHA-256, strict RFC 8259 JSON. |
| **Threads, Atomics &amp; FFI** | [`std/thread.ichor`](std/thread.ichor), [`std/sync.ichor`](std/sync.ichor), `extern "<lib>"` | Native POSIX `pthreads` &amp; Win32 `CreateThread` (incl. capturing closures, `with sys.Thread`), hardware atomics (`LDAR`/`STLR`/`LDAXR`/`STLXR` &amp; `LOCK XADD`/`CMPXCHG`), OS `Mutex`/`RwLock`/`CondVar`/MPMC `Channel`, and declarative `extern` FFI (`with sys.Ffi`). |
| **Tooling &amp; Stack Traces** | [`compiler/lsp.ichor`](compiler/lsp.ichor), [`compiler/fmt.ichor`](compiler/fmt.ichor) | Built-in JSON-RPC 2.0 `ichor lsp` (diagnostics, hover, definition, documentSymbol, completion), idempotent `ichor fmt`, timed multi-file `ichor test`, and zero-DWARF source-mapped runtime stack traces via `panic(msg)` on macOS/Linux/Windows. |
| **Pure-Native &amp; Wasm32 UI (`std.nui`)** | [`std/nui.ichor`](std/nui.ichor), [`std/nui.wasm32.ichor`](std/nui.wasm32.ichor), [`ui/`](ui/), [`docs/NUI.md`](docs/NUI.md) | 100% pure-Ichor Electron-replacement pure system-native UI framework: one source compiles unchanged to **macOS AppKit/Cocoa** (`145 KiB`), **Linux GTK3** (`93 KiB`), **Windows Win32/ComCtl32** (`87 KiB`), and **Web Wasm32 Native Browser DOM** (`11 KiB` `.wasm`, [live demo](https://ichorlang.org/nui.html)). Pure-Ichor Flexbox/Split/Tab layout solver (`32 µs` for 1,002 widgets), reactive state bindings, real native OS callbacks (`__raw.fn_ptr`), and `ui/web_pack.ichor` packager. |
| **IchorCast** | [`raycast/`](raycast/), [`tests/raycast_test.ichor`](tests/raycast_test.ichor), [`docs/RAYCAST.md`](docs/RAYCAST.md) | Production `750×475` borderless frosted-glass floating HUD launcher &amp; 3-tier extension platform built 100% in pure `.ichor` on `std.nui` (**`984 KiB`** macOS AppKit / **`1,012 KiB`** Linux GTK3 / **`1,193 KiB`** Windows 11 Win32 / **`157 KiB`** Wasm32, [live demo](https://ichorlang.org/ichorcast.html)): virtualized row-pool AppKit renderer (`23 ms` search, `23.8 MiB` idle / `27.3 MiB` active memory, `0.00%` idle / `3.43%` active CPU on Apple M4 Pro), Carbon Obsidian &amp; Architectural Alabaster glass HUD, **50+ native `CAGradientLayer` vertical satin squircles with Retina Apple SF Symbols &amp; pure-DOM vector SVGs** (zero emojis in UI chrome), `⌥Space` global hotkey + `⌘1..9` Quick-Select + monospace Command Alias chips + `Tab` Quick AI Chat (Ollama/OpenAI) + menu bar tray + 42-ribbon CoreAnimation/`<canvas>` Confetti, 3-zone Navigation Stack + monochrome floating `⌘K` Action Panel Popover, SQLite WAL (`~/.ichorcast/ichorcast.db`) / `localStorage` persistence, real `.app` icons &amp; 512-app discovery, 2-column Hero Calculator with **real-time 26-currency FX (`open.er-api.com`), timestamped 60m persistent cache, natural Chinese/symbol input (`$100`, `100美元`, `美元`, `¥100`), &amp; dedicated `Exchange Rates` split view (`fx`)** + Math/%/World Clock/Natural Date Math/Units/Base/Color/Timestamps, 38:62 Split Clipboard History, Snippets + Forms, 8-Column Emoji Grid, 16-layout real OS Window Management, My Schedule, Spotlight File Search, Kill Process, 11 Dev Tools + JWT Decoder, Focus Pomodoro, Floating Notes, Official `@raycast.schemaVersion 1` Script Commands &amp; embedded `@raycast/api` JS + declarative JSX (`<List>/<Grid>/<Detail>`) Extension VM + 10-extension Store. |
| **Wasm32 UI & Website** | [`std/ui.ichor`](std/ui.ichor), [`site/app.ichor`](site/app.ichor) | Declarative binary-DOM Wasm32 UI library powering [ichorlang.org](https://ichorlang.org). |
| **POSIX OS &amp; Terminal** | [`std/os.ichor`](std/os.ichor) | Capability-gated POSIX terminal raw mode &amp; `TIOCGWINSZ`, `poll`, filesystem (`stat`/`lstat`/`realpath`/`readlink`/`listdir`), pipes, `spawn_argv`, Unix domain sockets (`macos-arm64`, `linux-x64`, `linux-arm64`). |
| **`ivim` Editor** | [`ivim/`](ivim/), [`docs/IVIM.md`](docs/IVIM.md) | 100% pure-Ichor modal editor (`58,720` LOC across 18 modules; `59,965` LOC incl. test suite) with **Neovim v0.13.0 (API Level 15)** parity + **LuaJIT/FFI compatibility layer (`require("ffi")`)**: pure-Ichor Lua 5.1/LuaJIT bytecode VM, `ffi.cdef`/`cdata`/`ffi.C.*`, `vim.*` stdlib, Vimscript, 2D split container tree, `shada`/undofile/LSP/tree-sitter/interactive PTY, **379/379 options**, **169 API functions**, **69/69 UI events**, modal editing + v0.13.0 Multiple Cursors, 24-bit TrueColor TUI, and two-way Msgpack-RPC (`--embed`, `--listen`, `--server --remote*`). Verified **62/62 differentially against official Neovim v0.13.0**, **100/492 upstream Neovim v0.13.0 functional specs 100% PASS (`4,201+` passing tests, `v0.18.0`)**, and runs real unmodified **`lazy.nvim`** & full multi-plugin configs. |
| **Web Browser Engine** | [`browser/`](browser/), [`docs/BROWSER.md`](docs/BROWSER.md) | 100% pure-Ichor browser engine & Chrome-grade native macOS desktop browser (28 modules: TLS 1.3, HTML5 §13.2.5/§13.2.6, CSS4/`:has()`/Stacking Contexts/Flex/Grid/Tables, Wasm Core VM, ES2025 JS VM + native dense TypedArrays, **OpenType CFF/WOFF 1.0/`@font-face`/CJK Kinsoku/`vertical-rl`**, **JPEG/WebP (VP8+VP8L)/SVG**, **MP4/WebM/Ogg/WAV/FLAC/MP3/VP8/H.264 + WebVTT + Web Audio DSP/Partitioned FFT/AudioWorklet**, **native AppKit desktop browser** with `Cmd+L/T/W/R/F/[/]/Q`, interactive forms/inputs/selects, Find-in-Page, drag-copy clipboard, right-click menu, 60fps trackpad scroll, live resize & Light/Dark Aqua) — verified blind across full upstream suites: **WaSP Acid2 `99.81%` exact vs Chrome (`MAE 0.09`)**, **Acid1 `97.25%`**, **Google Homepage `97.70%` modern / `98.98%` classic sim vs Chrome**, **`html5lib` tokenizer `99.6%` (`7,022/7,050`)**, **WPT `html5lib` tree `95.2%` (`1,879/1,973`, `100.0%` non-scripted)**, **Wasm Core Spec `99.06%` (`16,332/16,487`)**, **WHATWG URL `99.6%` ASCII**, **TC39 `test262` `83.2%` (`22,100/26,563`)**, **6 Chrome WPT Media/WebVTT/WebAudio/CJK suites (`722/1,353` files `53.4%` · `9,166/14,047` subtests `65.3%`: `webaudio 93.0%` (`280/301` files · `98.8%` `4,640/4,693` subtests), `webvtt 68.9%`, `css-text 50.6%`, `media-elements 40.0%`, `css-fonts 25.6%`; 0 crashes, 0 hangs)**, **Chromium/WPT binary codecs vs `ffmpeg`/`libwebp` (WAV & FLAC `0.0000` MAE, H.264 `movie_5.mp4` `0.00/255`, VP8 `bear-320x240.webm` `0.71/255`, WebP VP8L `0.000/255`)**, **16/16 live websites**. |

## `ivim` — Pure-Ichor Modal Editor (Neovim v0.13.0 + LuaJIT/FFI)

[`ivim`](docs/IVIM.md) is a standalone modal text editor written in **100% pure `.ichor`** (`58,720` LOC across 18 implementation modules in [`ivim/`](ivim/), `59,965` LOC across 19 files incl. test suite; 0% C/C++/LuaJIT/libuv/msgpack-c/LLVM) that compiles under `PATH=/nonexistent` into a single **3.0–3.2 MiB** native executable.

- **Purpose**:
  1. **Real-world systems showcase for Ichor**: Exercises the entire self-hosted language and compiler stack on an interactive, latency-sensitive application — combining a custom Lua 5.1/LuaJIT bytecode VM, pure-Ichor LuaJIT FFI layer (`require("ffi")`), Vimscript & regex engines, 24-bit TrueColor TUI compositor, POSIX terminal/socket/subprocess runtime (`std/os.ichor`), and streaming Msgpack-RPC server/client.
  2. **Zero-dependency Neovim ecosystem compatibility**: Preserves **Neovim v0.13.0 (API Level 15)** wire/API parity (**379/379 options**, **169 API functions**, **69/69 UI events**, **62/62 differential tests**, and **100/492 upstream Neovim v0.13.0 functional specs 100% PASS / `4,201+` passing tests in `v0.18.0`**) plus a pure-Ichor LuaJIT/FFI runtime so real user configs (`~/.config/nvim/init.lua`) and **`lazy.nvim`** (including its interactive `:Lazy` dashboard and FFI `clock_gettime` profiler) run directly out of the box.
- **Build & Run**:

```sh
# Build standalone native ivim binary (zero external tools)
PATH=/nonexistent ./build/ichor build ivim/main.ichor -o build/ivim

# Open interactively (loads ~/.config/nvim/init.lua & lazy.nvim automatically; try :Lazy)
./build/ivim README.md

# Or download pre-built macOS ARM64 / Linux x86-64 / Linux ARM64 binaries from GitHub Releases (v0.18.0)
```

See [`docs/IVIM.md`](docs/IVIM.md) for architecture, differential parity details, and honest scope boundaries.

<p align="center">
  <a href="https://ichorlang.org">
    <img src="site/poster.jpg" alt="ICHOR [REEL 01] — 4K Constructivist Clockwork Noir Promo Film & Pure-Ichor std.ui Wasm32 Homepage" width="100%" />
  </a>
  <br />
  <sub><a href="https://ichorlang.org"><strong>ichorlang.org — Rendered Directly by <code>std/ui.ichor</code> in WebAssembly</strong></a> · <a href="https://ichorlang.org/ichor_promo.mp4">Direct 4K MP4</a></sub>
</p>

## Verification & Reproducible Builds

Every commit runs on `ubuntu-latest`, `ubuntu-24.04-arm`, `macos-latest`, and `windows-latest` with zero Clang, LLVM, or MSVC installed:

- **35/35 Soundness & Fuzzing Suite** ([`tests/soundness_audit.ichor`](tests/soundness_audit.ichor)): Anti-cheat mutation tests, strict parser/type/arity/move/capability checks, Wasm32 `f64`/cast VM execution & validation, **211** crash-fuzz cases ([`tests/compiler_fuzz.ichor`](tests/compiler_fuzz.ichor)), **256** differential codegen kernels ([`tests/diff_fuzz.ichor`](tests/diff_fuzz.ichor)), **machine-checkable randomized verifier soundness oracle** ([`tests/verifier_fuzz.ichor`](tests/verifier_fuzz.ichor): **72** crafted exploits including all GitHub Issues #5/#7/#8/#10 regressions + 256 random programs, `0` unsound accepts), live DB/HTTP/HTTPS TLS 1.3 suites, 8-thread HW atomics/Mutex/RwLock/Channel stress tests, declarative `extern` FFI + capability rejection, `ichor lsp`/`fmt`/`test` + source-mapped `panic()` stack traces, HW+scalar SHA-256 parity (`ICHOR_NO_HW_SHA2=1`), and zero-MSVC Windows PE32+ verification.
- **`ivim` (Neovim v0.13.0 + LuaJIT/FFI) & POSIX OS Suite** ([`ivim/test_suite.ichor`](ivim/test_suite.ichor), [`tests/os_runtime_test.ichor`](tests/os_runtime_test.ichor)): 12-layer pure-Ichor CI suite + **62/62 differential oracle parity** + **100/492 upstream Neovim v0.13.0 functional specs 100% PASS (`4,201+` passing tests, `v0.18.0`)** against official upstream `NVIM v0.13.0` (379/379 options, 169 APIs, 69/69 UI events, LuaJIT FFI parity, 3-direction live Msgpack-RPC cross-interop, interactive PTY TUI, and live upstream **`lazy.nvim`** verification).
- **18/18 Bit-Exact Benchmarks, Sub-Second Self-Hosting & `195 B` Static ELF64 (`v0.13.0`)**: Minimal standard 2-PHDR Linux x86-64 static ELF64 shrinks to **`195 B`** (`empty42` = `198 B`, `1.0 MiB` RSS, zero header overlap). Lock-free parallel MIR optimization & codegen (`Stage-2 == Stage-3 == ICHOR_THREADS=1` bit-identical!) cuts self-hosting **`2.82×` on Apple Silicon ARM64 (`2,775 → 983 ms`, sub-second!)** and **`2.44×` on AMD Zen 5 Linux x86-64 (`3,929 → 1,607 ms`)**, while runtime-dispatched AVX-512F/VBMI/VPCLMULQDQ + 0-ULP outer-row spectral vectorization accelerates `spectral_norm` **`3.80×` (`66.70 → 17.56 ms` x64, `2.13×` `98.28 → 46.22 ms` ARM64, `2.70×` Win11)**, `mandelbrot` **`1.87×` (`65.65 → 35.18 ms` x64, `1.67×` Win11)**, `crc32c` **`1.25×` (`12.32 → 9.89 ms` x64)**, and `mapint` **`1.09×` (`17.39 → 15.93 ms` ARM64)** on top of `v0.12.0`'s **31/34 dual-ISA wins vs Grace** (`0` edits to `bench/*.ichor`, seeded DoS-safe SwissTable, genuine $O(\log N)$ 4-ary Floyd Heap, full upfront RFC 8259 JSON index). Full paired Before → After tables, host/load metadata, honest tradeoffs & rollback toggles (`ICHOR_THREADS=1`, `ICHOR_DYNAMIC_ELF=1`, `ICHOR_NO_HW_SHA2=1`, `ICHOR_NO_THP=1`) in [`CHANGELOG.md`](CHANGELOG.md) and [`docs/VS_GRACE.md`](docs/VS_GRACE.md).
- **4-Platform Cross-Arch Bit-Identical Seeds**: All four `v0.13.0` compiler binaries match bit-for-bit across native macOS ARM64, Linux x86-64, Linux ARM64 (`ubuntu-24.04-arm`), and native Windows 11 self-hosting (and across `ICHOR_THREADS=1` vs parallel):

| Target | Binary Size | Bootstrap Seed | Verified `v0.13.0` SHA-256 |
|---|---:|---|---|
| **`macos-arm64`** | 1,684,857 B | [`bootstrap/ichor_stage0.macos-arm64.gz`](bootstrap/ichor_stage0.macos-arm64.gz) | `dc73b6bcdcc60ed74ca1124c7f95ced5f94635c542f031eef39cd59ed7921d46` |
| **`linux-x64`** | 1,888,248 B | [`bootstrap/ichor_stage0.linux-x64.gz`](bootstrap/ichor_stage0.linux-x64.gz) | `f4074453c3f7591be601fe46b36b55308c18a8b7abd00b2c92cc2565cbb8b920` |
| **`linux-arm64`** | 1,708,040 B | [`bootstrap/ichor_stage0.linux-arm64.gz`](bootstrap/ichor_stage0.linux-arm64.gz) | `322b82b207b41f89bd9cdf1758f8f79ecaedf9f195b73a4c86f80d2a7483802c` |
| **`windows-x64`** | 2,137,088 B | [`bootstrap/ichor_stage0.windows-x64.gz`](bootstrap/ichor_stage0.windows-x64.gz) | `b7d06e19b7399145790f45afd0e1d39b37fbc6b1721f8585789f70e811053625` |

## Current Scope & Limitations

- **Memory model (conservative escape-aware RAII, not a borrow checker or GC/RC)**: Ichor performs closed-world interprocedural parameter escape analysis + flow-sensitive `take` move tracking and shallow RAII drops. To guarantee memory safety (no use-after-free or double-free in safe Ichor), the compiler **fails closed** whenever aliasing or escape cannot be statically disproved (e.g., methods returning `self`, indirect calls, shared fields, nested containers inside structs/`Vec[Struct]`, or cyclic graphs), accepting conservative memory leaks instead of unsafe frees. Full simultaneous memory-safety + leak-freedom for arbitrary aliasing requires either lifetime/borrow checking or reference counting/GC, which Ichor does not currently implement.
- **Static capabilities, not algebraic effect handlers**: `with` annotations (`pure`, `fs.Read`, `fs.Write`, `net.Connect`, `sys.Exec`, `sys.Thread`, `sys.Ffi`, etc.) are compile-time static capability sets verified whole-program after monomorphization; resumable algebraic effect handlers are not implemented.
- Native OS threads + hardware atomics + `Mutex`/`RwLock`/`CondVar`/`Channel` are implemented (`with sys.Thread`), while `async`/`await` coroutines, a static `Send`/`Sync` race-freedom proof, and a package registry/manager are not yet built.
- Zero-DWARF source-mapped stack traces (`fn (file:line)`) work natively on macOS, Linux, and Windows, while full DWARF/PDB debugger stepping (`lldb`/`gdb`/`windbg` line tables) is not yet emitted.
- Wasm32 target supports `i64`/`f64`/`str`/structs/linear memory (not `Vec`/`Bytes`/closures/`match`, which are rejected at compile time).
- Hardware crypto & SIMD acceleration (`ARMv8.2 SHA2` + `NEON` on `macos-arm64`/`linux-arm64` via `getauxval(AT_HWCAP)`; `SHA-NI` + `AVX2` + `SSE4.2` on `linux-x64`/`windows-x64` via cached `CPUID`/`XGETBV`) automatically falls back to portable scalar implementations on older CPUs with zero `SIGILL` (set `ICHOR_NO_HW_SHA2=1` to force scalar SHA-256 on any arch). On Linux hosts with THP `madvise`, `>= 2 MiB` heap buffers hint `MADV_HUGEPAGE` (set `ICHOR_NO_THP=1` to opt out).

## License

[MIT](LICENSE)
