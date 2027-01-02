<p align="center">
  <a href="https://ichorlang.org">
    <img src="assets/ichor-logo.png" alt="ICHOR [0.41] — 0% LLVM, 0% MSVC, Self-Hosted Systems Language, IchorUI, IchorCast, ivim & Browser" width="100%" />
  </a>
</p>

<p align="center">
  <strong>0% LLVM · 0% Clang · 0% MSVC · 4-Target Bit-Identical Self-Hosted Native Compiler (macOS ARM64 · Linux x86-64/ARM64 · Windows x64 · Wasm32) · Wave 9 Codegen (<code>-11.5%</code> insns &amp; <code>1.30×</code> cycles vs Clang <code>-O3</code>) · IchorUI · IchorCast (50/50 Raycast Extensions) · ivim (12/12 vs Neovim v0.13.0) · Ichor Browser · 35/35 Soundness Audit</strong>
</p>

<p align="center">
  <a href="https://ichorlang.org"><strong>Official Website — ichorlang.org</strong></a> ·
  <a href="https://ichorlang.org/ui.html"><strong>IchorUI Studio (Live Wasm)</strong></a> ·
  <a href="https://ichorlang.org/ichorcast.html"><strong>IchorCast (Live Wasm)</strong></a> ·
  <a href="https://github.com/yetone/ichor/releases/tag/v0.41.0"><strong>Download v0.41.0</strong></a> ·
  <a href="https://github.com/yetone/ichor-textmate"><strong>TextMate Grammar</strong></a> ·
  <a href="docs/SPEC.md">Spec</a> ·
  <a href="docs/VS_GRACE.md">Benchmarks</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

---

## v0.41.0 — Unified All-Platform Release & Official Website Launch

Every product in the Ichor ecosystem is compiled by the zero-LLVM self-hosted compiler (`PATH=/nonexistent`, `Stage-1 == Stage-2` bit-identical across all 4 native targets + Wasm32), published with `SHA256SUMS.txt` + pinned RFC 8032 Ed25519 signature (`SHA256SUMS.txt.sig`), and notarized with Apple Developer ID on macOS (`IchorCast-0.41.0-arm64.dmg`):

| Product | Description | Live / Downloads (`v0.41.0`) |
|---|---|---|
| **Ichor Compiler (`ichor 0.41.0`)** | Zero-LLVM, zero-MSVC self-hosted compiler with Wave 9 optimizer, Octagon DBM verifier, `ichor lsp`, `ichor fmt`, `ichor test`, 195 B static ELF64, direct Mach-O / ELF64 / PE32+ / Wasm32 linkers | [`darwin-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-0.41.0-darwin-arm64) · [`linux-x64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-0.41.0-linux-x64) · [`linux-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-0.41.0-linux-arm64) · [`windows-x64.exe`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-0.41.0-windows-x64.exe) |
| **IchorCast (`v0.41.0`)** | Pure-Ichor native launcher: **50/50** unmodified official Raycast extensions (`245/245` commands), read-only Raycast migration (`~mg`), 8 Studio themes, Apple notarized DMG + Ed25519 auto-updater (`~up`) | [**macOS Notarized DMG**](https://github.com/yetone/ichor/releases/download/v0.41.0/IchorCast-0.41.0-arm64.dmg) · [Live Wasm](https://ichorlang.org/ichorcast.html) · [`linux-x64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorcast-0.41.0-linux-x64) · [`linux-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorcast-0.41.0-linux-arm64) · [`windows-x64.exe`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorcast-0.41.0-windows-x64.exe) |
| **IchorUI Studio (`v0.41.0`)** | Zero-Electron cross-platform system-native UI framework (`AppKit`, `GTK3`, `Win32`, `Wasm32`) with first-class Wasm32 closures, reactive data-binding, and 10,000-row virtual tables ([`docs/ICHORUI.md`](docs/ICHORUI.md)) | [Live Wasm (`63 KiB`)](https://ichorlang.org/ui.html) · [`darwin-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorui_studio-0.41.0-darwin-arm64) · [`linux-x64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorui_studio-0.41.0-linux-x64) · [`linux-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorui_studio-0.41.0-linux-arm64) · [`windows-x64.exe`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichorui_studio-0.41.0-windows-x64.exe) |
| **`ivim` (`v0.41.0`)** | Pure-Ichor Neovim v0.13.0 compatible editor beating official Neovim + LuaJIT on **12/12** benchmark dimensions via pure-Ichor ARM64 JIT + 512-line paged rope (`429/492` upstream specs PASS, [`docs/IVIM.md`](docs/IVIM.md)) | [`darwin-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ivim-0.41.0-darwin-arm64) · [`linux-x64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ivim-0.41.0-linux-x64) · [`linux-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ivim-0.41.0-linux-arm64) · [`windows-x64.exe`](https://github.com/yetone/ichor/releases/download/v0.41.0/ivim-0.41.0-windows-x64.exe) |
| **Ichor Browser (`v0.41.0`)** | Pure-Ichor web browser engine (`v0.9.1` Chrome 159 visual parity on Reddit & X, Shadow DOM, CSS Scoping/Selectors L4, Flexbox/Grid, SVG, TLS 1.3, ES2025 JS VM & SPA runtime, [`docs/BROWSER.md`](docs/BROWSER.md)) | [`darwin-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-browser-0.41.0-darwin-arm64) · [`linux-x64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-browser-0.41.0-linux-x64) · [`linux-arm64`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-browser-0.41.0-linux-arm64) · [`windows-x64.exe`](https://github.com/yetone/ichor/releases/download/v0.41.0/ichor-browser-0.41.0-windows-x64.exe) |

Verify any release download locally:
```sh
gh release download v0.41.0 -R yetone/ichor -D ./v0.41.0
(cd v0.41.0 && shasum -a 256 -c SHA256SUMS.txt)
python3 scripts/release-ichorcast.py v0.41.0 ./v0.41.0 --verify-only
```

---

## Zero-LLVM, Zero-MSVC Native Compiler (`PATH=/nonexistent`)

Ichor replaces LLVM, Clang, GCC, MSVC, `ld`, `as`, and `codesign` with a self-hosted pure-`.ichor` compiler and systems runtime:

- **Typed SSA MIR & Wave 9 Optimizer** ([`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor)): Entry-block `mem2reg`, store-to-load forwarding, 64-bit bitmask constant-set & dual-range fusion, read-only container header caching, `MOP_BR_CMP` branch fusion, lock-free parallel compilation (`1T == 8T` bit-identical), and dual-ISA AVX-512/AVX2/FMA3/NEON vectorization.
- **Direct Native Linkers (4 Native Targets + Wasm32)**:
  - **macOS ARM64 Mach-O** ([`compiler/macho_linker.ichor`](compiler/macho_linker.ichor)): Standalone `MH_EXECUTE` arm64 binaries with chained fixups and embedded SHA-256 `LC_CODE_SIGNATURE`.
  - **Linux x86-64 & ARM64 ELF64** ([`compiler/elf_linker.ichor`](compiler/elf_linker.ichor)): Dynamic ELF64 and **195-byte** zero-libc 2-PHDR static ELF64 executables.
  - **Windows x86-64 PE32+** ([`compiler/pe_linker.ichor`](compiler/pe_linker.ichor)): Direct `.exe` generation with zero MSVC/MinGW.
  - **WebAssembly (`--target wasm32`)**: Standalone `.wasm` modules with first-class closures powering [`ichorlang.org`](https://ichorlang.org), [`ui.html`](https://ichorlang.org/ui.html), and [`ichorcast.html`](https://ichorlang.org/ichorcast.html).
- **Soundness, Tooling & Batteries-Included Stdlib**:
  - $2n \times 2n$ Antoine Miné Integer Octagon DBM static verifier (`requires`, `ensures`, bounds/div0 elision), whole-program static `with` capabilities, **35/35** soundness audit ([`tests/soundness_audit.ichor`](tests/soundness_audit.ichor)), built-in **`ichor lsp`** (LSP 3.17) + **`ichor fmt`**, and official MIT TextMate grammar ([`editors/textmate/`](editors/textmate/) / [`yetone/ichor-textmate`](https://github.com/yetone/ichor-textmate)).
  - Built-in [`std/`](std/): `std.ichorui`, `std.sqlite`, `std.pg` (SCRAM-SHA-256), `std.mysql`, `std.redis`, `std.http`, `std.tls` (TLS 1.3), `std.net`, `std.thread`/`std.sync` (OS threads + HW atomics), `std.regex`, `std.json`, `std.crypto` (HW SHA-256 / CRC-32C / Ed25519), and declarative `extern "<lib>"` FFI.

### Verified `v0.41.0` Cross-Arch Bit-Identical Self-Hosting Fixed Point (`Stage-1 == Stage-2`)

| Target | Raw Binary | Seed (`bootstrap/`) | Verified `v0.41.0` SHA-256 (`Stage-1 == Stage-2`) |
|---|---:|---:|---|
| **`macos-arm64`** | `1,982,041` B | `ichor_stage0.macos-arm64.gz` | `af5492e57d35e1f4aa494307c154dbd6d87999ac8f040b0130f5aa747f4d4eae` |
| **`linux-x64`** | `2,285,664` B | `ichor_stage0.linux-x64.gz` | `de16a24d48c2cf4a333c19130d3cdc3fd35d483f5022d0832287daf28850f095` |
| **`linux-arm64`** | `1,970,280` B | `ichor_stage0.linux-arm64.gz` | `c102c36515cd6835dc36219573671adbd0299b7c9757bd0b5b5d32bbf0b21d54` |
| **`windows-x64`** | `2,652,672` B | `ichor_stage0.windows-x64.gz` | `a57566156b7ba7e978c130a924b1ff3a411c8e8fd822a4e0547fb9dfd20d8917` |

---

## Verified Highlights & Benchmarks

- **Wave 9 Zero-LLVM Compiler vs Clang `-O3` (Real-World HTML Corpus)**: **`14.61B` vs `16.50B` instructions (`-11.5%`)**, **`3.26B` vs `4.23B` cycles (`1.30×` faster 1T)**, wall parity at `t=8` (`169.2 ms` vs `169.1 ms`), plus **`31/34` wins vs Grace** (`0.78×` ARM64 Stdlib) — full methodology, tradeoffs, and rollback switches in [`docs/VS_GRACE.md`](docs/VS_GRACE.md) and [`CHANGELOG.md`](CHANGELOG.md).
- **`ivim` vs Official Neovim v0.13.0 + LuaJIT (`mote.local`, 5-run median)**: **`12 / 12` wins** across startup (`10.14` vs `10.73 ms`), 100K-line open (`15.53` vs `18.36 ms`), mid-buffer 1K edits (`1.23` vs `2.42 ms`), 20K regex substitution (`13.43` vs `28.76 ms`), Lua compute JIT (`4.72` vs `6.60 ms`, ARM64 JIT with clean bytecode fallback on x86-64/Windows), syntax scroll (`1.78` vs `88.67 ms`), peak RSS (`24.08` vs `30.48 MB`), and Msgpack-RPC (`38.89` vs `51.38 ms`).
- **IchorCast + Raycast Extensions (`raycast/ext_worker/VALIDATION.md`)**: **`50 / 50`** unmodified official extensions installed & bundled (`245/245` commands), **`50 / 50`** Node & Bun crash-free launches, **`25 / 25`** macOS AppKit & **`25 / 25`** Linux GTK3 native `ext_bridge` E2E passes.

<p align="center">
  <a href="https://ichorlang.org">
    <img src="site/poster.jpg" alt="ICHOR [0.41] — 4K Constructivist Clockwork Noir Promo Film & Pure-Ichor std.ui Wasm32 Homepage" width="100%" />
  </a>
  <br />
  <sub><a href="https://ichorlang.org"><strong>ichorlang.org — Rendered Directly by <code>std/ui.ichor</code> in WebAssembly</strong></a> · <a href="https://ichorlang.org/ui.html">IchorUI Studio</a> · <a href="https://ichorlang.org/ichorcast.html">IchorCast Web</a></sub>
</p>

---

## Zero-Clang Self-Hosting Bootstrap (`Stage-1 == Stage-2`)

Unpack your platform's verified native seed (requires **only `gzip`** — **zero `clang`, zero `ld`, zero `as`, zero `codesign`, zero MSVC**):

```sh
git clone https://github.com/yetone/ichor && cd ichor
mkdir -p build
# Choose macos-arm64, linux-x64, linux-arm64, or windows-x64:
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor_stage0
chmod +x build/ichor_stage0

# Full Stage-1 == Stage-2 bit-for-bit verification with ZERO external tools:
PATH=/nonexistent ./build/ichor_stage0 build bootstrap/bootstrap.ichor -o build/bootstrap
PATH=/nonexistent ./build/bootstrap --verify
```

---

## Editor Support (`source.ichor`)

- Official MIT-licensed TextMate grammar & VS Code syntax package: [`editors/textmate/`](editors/textmate/) and standalone mirror [`yetone/ichor-textmate`](https://github.com/yetone/ichor-textmate) (`v0.1.0`, PCRE & Oniguruma verified for VS Code, Cursor, Windsurf, Shiki, and future GitHub Linguist integration).
- Built-in LSP 3.17 server (`ichor lsp`) and deterministic formatter (`ichor fmt`).

## Honest Current Scope

- Memory safety uses conservative escape-aware RAII + flow-sensitive `take` move tracking rather than a full Rust lifetime borrow checker; escaping cyclic graphs or unproved aliasing conservatively retain allocations rather than risking UAF/double-free.
- Static `with` clauses enforce compile-time capability checking rather than resumable algebraic effect handlers.
- Native OS threads + atomics + `Mutex`/`RwLock`/`CondVar`/`Channel` are implemented (`with sys.Thread`), while `async`/`await` coroutines, a static `Send`/`Sync` race-freedom proof, full DWARF/PDB line tables, and a package registry are not yet built.
- Note on repository purity: the Ichor compiler, runtime, stdlib, IchorUI, IchorCast native app, ivim, Ichor Browser, and `ichorlang.org` are written in pure `.ichor`; `raycast/ext_worker/` provides the Node/Bun compatibility host required to run unmodified third-party JavaScript/TypeScript Raycast extensions, and `scripts/` provides Apple Developer ID notarization & Ed25519 release signing/verification tooling.

## License

[MIT](LICENSE)
