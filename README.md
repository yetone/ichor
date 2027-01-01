<p align="center">
  <a href="https://ichorlang.org">
    <img src="assets/ichor-logo.png" alt="ICHOR [0.3] — 0% LLVM, Batteries-Included DB/HTTP Stdlib, 100% Pure-Ichor Self-Hosted Zero-GC Systems Language" width="100%" />
  </a>
</p>

<p align="center">
  <strong>0% LLVM · 0% Clang · 0% <code>ld</code>/<code>as</code>/<code>codesign</code> · 100% Pure-Ichor Repository (0% Go · C · Rust · Python · Shell · JS/HTML/CSS) · Built-In <code>std.sqlite</code> / <code>std.pg</code> (SCRAM-SHA-256) / <code>std.mysql</code> / <code>std.redis</code> / <code>std.http</code> · Cross-Arch Bit-Identical · 30/30 Soundness &amp; Fuzzing Suite</strong>
</p>

<p align="center">
  <a href="https://ichorlang.org"><strong>Official Website — ichorlang.org (Rendered Live by <code>std/ui.ichor</code> in Wasm32)</strong></a> ·
  <a href="docs/NEOVIM.md"><strong>100% Pure-Ichor Neovim v0.13.0</strong></a> ·
  <a href="docs/BROWSER.md"><strong>100% Pure-Ichor Web Browser</strong></a> ·
  <a href="std/ui.ichor"><code>std/ui.ichor</code> Wasm32 UI Lib</a> ·
  <a href="docs/SPEC.md">Language Spec (v0.3.0)</a> ·
  <a href="docs/VS_GRACE.md">Honest Benchmarks &amp; 30/30 Audit</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

---

## v0.3.0 — Batteries-Included Standard Library (SQLite3, PostgreSQL, MySQL, Redis, HTTP/1.1)

Every database and network client ships directly in [`std/`](std/) with **zero C files, zero header files, zero Clang**, capability enforcement (`with fs.Read, fs.Write` / `with net.Connect`), and **live real-server CI** ([`tests/live_db_ci_test.ichor`](tests/live_db_ci_test.ichor) against official `postgres:16`, `mysql:8.0`, `redis:7`, and `libsqlite3` + offline loopback TCP integration in [`tests/stdlib_db_http_test.ichor`](tests/stdlib_db_http_test.ichor)):

| Module | Implementation | Highlights |
|---|---|---|
| **[`std/sqlite.ichor`](std/sqlite.ichor)** | Zero-header runtime `dlopen` (`libsqlite3.dylib` / `libsqlite3.so.0`) | Parameterized `SqliteStmt` (`bind_i64/f64/str/blob/null`), WAL mode, transactions/rollback, `last_insert_rowid`, `changes`, `errmsg`, SQLi-safe |
| **[`std/pg.ichor`](std/pg.ichor)** | 100% Pure-Ichor **PostgreSQL Wire Protocol v3.0** | Trust, Cleartext, MD5, & full **RFC 7677 `SCRAM-SHA-256`** (w/ `ServerSignature` verification), Simple Query & **Extended `Parse/Bind/Describe/Execute/Sync`** (`$1`, `$2`...), NULLs, SQLSTATE, transactions |
| **[`std/mysql.ichor`](std/mysql.ichor)** | 100% Pure-Ichor **MySQL / MariaDB Protocol v10** | `HandshakeV10`, **`caching_sha2_password`** (MySQL 8 default) + `mysql_native_password` + `AuthSwitchRequest`, `COM_PING`, `COM_QUERY`, `OK`/`ERR`/`EOF`, `last_insert_id`, `0xFB` NULLs |
| **[`std/redis.ichor`](std/redis.ichor)** | 100% Pure-Ichor **Redis / Valkey RESP2 & RESP3** | Binary-safe RESP encoder/decoder (`+`, `-`, `:`, `$`, `*`, `_`, `#`, `,`, `%`, `~`), `AUTH`, `PING`, `SET`/`SET EX`/`GET`, `INCR`/`INCRBY`, `DEL`, `HSET`/`HGET`, `LPUSH`/`RPUSH`/`LRANGE`, `SADD`/`SMEMBERS`, `exec` |
| **[`std/http.ichor`](std/http.ichor)** | 100% Pure-Ichor **HTTP/1.1 Client & Server** | `http.get`, `http.post`, `http.request`, case-insensitive headers, `Content-Length`, **`Transfer-Encoding: chunked`**, plus server `http.read_request` / `http.write_response` |
| **[`std/net.ichor`](std/net.ichor)** & **[`std/crypto.ichor`](std/crypto.ichor)** | POSIX TCP Client/Server + Pure-Ichor RFC/FIPS Crypto | `tcp_connect/listen/accept/local_port/send/recv/recv_exact`, `sha256_raw`, `hmac_sha256`, `pbkdf2_hmac_sha256`, `sha1_raw/hex`, `md5_raw/hex`, CSPRNG `random_bytes` |

---

## Zero-LLVM Native Compiler (`PATH=/nonexistent`)

Ichor v0.2.0 replaces LLVM/Clang entirely with a **15,373-line pure-`.ichor` native compiler backend** (plus 2,896-line pure-`.ichor` runtime = **18,269 LOC total** across 11 files) that compiles, optimizes, encodes machine code, links, and signs standalone executables with **zero external tools** (`PATH=/nonexistent` works end-to-end):

- **Typed SSA MIR & Optimizer** ([`compiler/mir.ichor`](compiler/mir.ichor), [`compiler/mir_opt.ichor`](compiler/mir_opt.ichor)): Entry-block `mem2reg`, intra-block store-to-load forwarding, `x * 2 -> x + x`, `MOP_BR_CMP` fused branch-compare, dead-code elimination, and fallthrough jump elision.
- **Native ARM64 & x86-64 Codegen + Hot-Slot Register Promotion** ([`compiler/arm64_isel.ichor`](compiler/arm64_isel.ichor), [`compiler/x64_isel.ichor`](compiler/x64_isel.ichor), [`compiler/arm64_enc.ichor`](compiler/arm64_enc.ichor), [`compiler/x64_enc.ichor`](compiler/x64_enc.ichor)): Linear-scan register allocation + zero-phi loop-weighted hot-slot register promotion, guaranteed $O(1)$-stack `become` self-tailcalls (even with >8 stack arguments), defined `i64::MIN / -1` wrapping on x86-64 (zero `SIGFPE`), and strict IEEE-754 `NaN != NaN == 1`.
- **Direct Executable Linkers — Zero `ld`, Zero `as`, Zero `codesign`**:
  - **macOS ARM64 Mach-O** ([`compiler/macho_linker.ichor`](compiler/macho_linker.ichor)): Emits ready-to-run `MH_EXECUTE` arm64 binaries with chained fixups, `LC_UUID`, and an embedded pure-Ichor **SHA-256 ad-hoc `LC_CODE_SIGNATURE` (`CodeDirectory v=20400`)** that passes `codesign -dvvv` and runs natively on Apple Silicon.
  - **Linux x86-64 & ARM64 ELF64** ([`compiler/elf_linker.ichor`](compiler/elf_linker.ichor)): Emits dynamic `ET_EXEC` ELF64 binaries (`PT_INTERP`, `.plt`/`.got.plt`, `.rela.plt`, `libc.so.6` + `libm.so.6`) natively and cross-compiled from any host.
  - **WebAssembly (`--target wasm32`)**: Emits zero-dependency `.wasm` binaries directly from [`compiler/ichorc.ichor`](compiler/ichorc.ichor).

### Cross-Architecture Bit-Identical & Diverse Double-Compiling (DDC) Verification

Every v0.2.0 compiler binary is **bit-for-bit identical** regardless of whether it was compiled natively on Apple Silicon macOS ARM64, cross-compiled on Linux x86-64 (`PATH=/nonexistent`, zero Clang), **or independently reproduced via Ken Thompson Diverse Double-Compiling (DDC) from the human-inspectable text-only `v0.1.1` LLVM IR seed** (`git show v0.1.1:bootstrap/ichor_stage0.ll.gz`):

| Target | Raw Binary | Gzip Seed (`bootstrap/`) | Verified SHA-256 (Identical Across macOS ARM64 &amp; Linux x86-64) |
|---|---:|---:|---|
| **`macos-arm64`** | 892,857 B | 216 KiB (`ichor_stage0.macos-arm64.gz`) | `384453138e43860383d819bfccfc05179efdaced51418aff8c366b0531608107` |
| **`linux-x64`** | 1,248,480 B | 248 KiB (`ichor_stage0.linux-x64.gz`) | `d00798b15e74286ca2753be67c5131ab623e423e141866a5d155336c4b1378cf` |
| **`linux-arm64`** | 920,800 B | 209 KiB (`ichor_stage0.linux-arm64.gz`) | `d40bb469547fff5eb66d477a4105159aff2a3072b0661155ebf3ae93f244431e` |

---

## Honest v0.2.0 Zero-LLVM Benchmarks (Compile Time & Runtime)

Measured live on **Apple Silicon (`mica`, macOS arm64)** under `PATH=/nonexistent` (zero Clang, zero LLVM) across all **18/18 bit-exact workloads** ([`bench/run_vs_grace.ichor`](bench/run_vs_grace.ichor)). Full Before → After progression, Linux x86-64 timings, and archived v0.1.1 LLVM-backend 3-way / Clang `-O3` tables are disclosed transparently in [`docs/VS_GRACE.md`](docs/VS_GRACE.md):

| Workload (18/18 Bit-Exact) | Build Time (`v0.2.0`) | Initial Zero-LLVM | **v0.2.0 After Reg-Promo** | v0.2.0 Speedup | Archived v0.1.1 LLVM `-O3` | Honest Notes |
|---|---:|---:|---:|---:|---:|---|
| **Full Compiler Self-Host** (18.3k LOC) | **264 ms** | — | **264 ms** (562 ms x64) | — | ~4–6 s (Clang) | **~15–20× faster builds**, `PATH=/nonexistent` |
| **`json`** (100k strict RFC 8259) | **16.0 ms** | ~24 ms | **11.8 ms** | **~2.0×** | 10.4 ms | **1.13× of LLVM `-O3`**; faster than Grace 0.2.17 (`13.6 ms`) |
| **`crc32c`** (100 MB, native HW CRC32CX) | **14.2 ms** | ~35 ms | **19.0 ms** | **~1.8×** | 15.0 ms | **1.26× of LLVM `-O3`**, zero LLVM |
| **`sieve_50m`** (50M `Bytes`, Octagon) | **14.4 ms** | ~300 ms | **166.5 ms** | **~1.8×** | 129.0 ms | **1.29× of LLVM `-O3`**, `bounds_elided=3` |
| **`sort`** (2M `i64`, 128-way IPS4o) | **14.0 ms** | ~55 ms | **26.6 ms** | **~2.1×** | 17.5 ms | Faster than Blood (`27.8 ms`) with zero LLVM |
| **`nbody`** (5M `f64` orbital steps) | **19.0 ms** | 829 ms | **296.0 ms** | **2.80×** | 177.7 ms | **Faster than Go 1.25.7 (`307.6 ms`)** with zero LLVM |
| **`mandelbrot`** (2000×2000 `f64`) | **14.5 ms** | 2027 ms | **1076.4 ms** | **1.88×** | 665.0 ms | ~1.62× of LLVM `-O3` |
| **`collatz`** (1..1M) | **19.2 ms** | ~420 ms | **189.9 ms** | **~2.2×** | 110.4 ms | Leaf GPR hot-slot promotion |
| **`quicksort`** (2M `i64` Hoare) | **16.0 ms** | ~410 ms | **233.5 ms** | **~1.8×** | 127.7 ms | ~1.83× of LLVM `-O3` |
| **`spectral_norm`** (N=2000 `Vec[f64]`) | **19.5 ms** | 770 ms | **356.5 ms** | **2.16×** | 122.9 ms | Loop-invariant scalar hoisting not yet in MIR |
| **`sha256`** (64 MiB) / **`base64`** (32 MiB) | **14.8 / 14.2 ms** | 744 / ~180 ms | **510.1 / 98.7 ms** | **1.46× / ~1.8×** | 176.6 / 46.2 ms (port) | Portable scalar (ARMv8 SHA-256 / NEON `tbl` encoders planned) |
| **`churn`** (4.0 GB RAII `Vec`) | **14.7 ms** | — | **626.7 ms** | — | 152.4 ms | Faster than Grace 0.2.17 (`978.7 ms`) |

> **Honest Tradeoff Disclosure**: Dropping LLVM eliminates 100% of external compiler/linker/codesign dependencies and gives **14–22 ms** native builds (**264 ms** full self-host), at the cost of ~1.3×–1.8× slower runtime on compute-heavy scalar loops (and portable-scalar crypto/Base64 until hardware crypto instructions are added to `arm64_enc.ichor`). Archived v0.1.1 LLVM-backend benchmarks (`1.24×` Grace 0.2.17, `0.99×` Clang 17 `-O3` C) remain preserved and clearly separated in [`docs/VS_GRACE.md`](docs/VS_GRACE.md).

---

## Zero Cheats, Zero Silent Parser Holes — 30 / 30 Soundness, Fuzzing & Stdlib Audit

[`tests/soundness_audit.ichor`](tests/soundness_audit.ichor) runs on every CI commit (`ubuntu-latest` + `macos-latest`, **zero Clang installed**) in **100% pure Ichor**:

- **Audits 1–21 (Anti-Cheat, Octagon DBM, Language Completeness, RAII & Safe Strings)**: Kampfer mutation audits (1–5), Native + Wasm32 structs (6), sound $2n \times 2n$ Octagon DBM with `oct_forget`/overflow-clamping/aliasing/closed-world `ensures` (7, 9, 10, 15, 16, 17), randomized differential stdlib + strict RFC 8259 JSON (8, 11), strict static type/immutability/move/exhaustive-match/generics/modules/closures (12–14), transitive `with` capabilities + Wasm32 checking (18–19), RAII drops across `break`/`continue`/returns (`1.5 GB` churn @ `~2.2 MiB` RSS, 20), and $O(1)$ bounds-checked `str.byte_at`/`str.slice` (21).
- **Audit 22 (Zero-Toolchain Native Execution)**: Compiles and runs native Mach-O/ELF64 binaries with `PATH=/nonexistent` (zero `clang`, `ld`, `as`, `codesign`, `chmod`, `uname`).
- **Audits 23–25 (Strict Lexer, Strict Parser, Multi-File `^` Carets & Type Soundness)**: Rejects unterminated strings/chars/comments, illegal characters, missing delimiters, dangling operators, unknown types (`Striing`, `i32`), duplicate definitions, missing/void returns, stray `break`/`continue`, `if`/`else` branch mismatches, invalid `become` signatures, `take` use-after-move inside loops, and user-code `Ptr` type confusion — all with exact multi-file `file:line:col` source-line + `^` caret diagnostics.
- **Audit 26 (Cross-Arch Defined Arithmetic & Strict IEEE-754)**: Verifies `i64::MIN / -1 == i64::MIN` and `i64::MIN % -1 == 0` (zero x86-64 hardware `SIGFPE`), all 4 signed div/mod quadrants, and strict IEEE-754 `NaN != NaN == 1`, `NaN == NaN == 0`, `NaN < 1.0 == 0` on both ARM64 and x86-64.
- **Audit 27 (Adversarial Compiler Crash/Hang Fuzzer — [`tests/compiler_fuzz.ichor`](tests/compiler_fuzz.ichor))**: Feeds **211 crafted pathological, deeply-nested (320-deep `(((`, `{{{`, `---`, `if`), PRNG-token, and byte-mutated programs** to `PATH=/nonexistent ./build/ichor check` — **0 crashes, 0 hangs, 0 silent accepts**.
- **Audit 28 (Differential Codegen & ABI Fuzzer — [`tests/diff_fuzz.ichor`](tests/diff_fuzz.ichor))**: Stress-tests 20-arg mixed GPR/FPR stack-arg ABI, 32 simultaneously live variables across calls & loops, 50,000-step 8-arg & 10-arg stack-arg `become` self-tailcalls, and **256 randomized generated loop/bitwise/div/mod kernels** against an independent pure-Ichor reference interpreter — **identical checksum `8222573548489961324` on both macOS ARM64 and Linux x86-64**.
- **Audits 29–30 (Stdlib Database & HTTP Clients + Capability Enforcement — [`tests/stdlib_db_http_test.ichor`](tests/stdlib_db_http_test.ichor))**: Type-directed capability enforcement rejecting `sqlite.open`/`net.tcp_listen`/`pg.connect` inside `with pure` (with zero cross-struct false positives), plus real `libsqlite3` (WAL, BLOB/NULL/f64, rollback, SQLi defense), real loopback TCP PostgreSQL v3 SCRAM-SHA-256 + Extended Query, MySQL v10 `caching_sha2_password`, Redis RESP2/3, HTTP/1.1 client/server chunked encoding, and RFC/FIPS crypto vectors — plus a dedicated CI job ([`tests/live_db_ci_test.ichor`](tests/live_db_ci_test.ichor)) against **live official `postgres:16`, `mysql:8.0`, and `redis:7` containers**.

---

## Real Non-Toy Software Written in Pure Ichor

1. **Self-Hosted Zero-LLVM Compiler & Native Linkers (`compiler/`, `runtime/`)**: 19k LOC pure `.ichor`, self-hosts under `PATH=/nonexistent`.
2. **100% Pure-Ichor Neovim v0.13.0 (`nvim/`, [`docs/NEOVIM.md`](docs/NEOVIM.md))**: Complete standalone **Neovim v0.13.0 (API Level 15)** implementation (`17,783` LOC pure `.ichor`, 1.0 MB macOS ARM64 / 1.3 MB Linux x86-64 binary, 0% C/LuaJIT/libuv/msgpack-c): pure-Ichor Lua 5.1/LuaJIT VM, `vim.*` stdlib, Vimscript, all **379/379 options**, **169 API functions (0 missing non-deprecated)**, **69/69 UI events**, modal editing + v0.13.0 Multiple Cursors, 24-bit TrueColor ANSI TUI, and live two-way Msgpack-RPC (`--embed`, `--listen`, `--server --remote*`) verified **61/61 differentially against official upstream Neovim v0.13.0**.
3. **100% Pure-Ichor Web Browser Engine & Desktop App (`browser/`, [`docs/BROWSER.md`](docs/BROWSER.md))**: Built from bare POSIX TCP sockets to anti-aliased TrueType CJK pixels (TLS 1.3 + HTTP/1.1 + Gzip + HTML5 + CSS4 + Flexbox/Grid/Tables + ES2025 JS VM & Live SPA Runtime + Wasm32 VM + Chrome-grade macOS AppKit GUI) — runs **real official React 18.3.1, Vue 3.5.13, Preact 10.25.4, ES Modules (`importmap` / dynamic `import()`), and live online TodoMVC SPAs (`todomvc.com` React/Vue/Preact + live HTTPS `fetch()`)**, plus **280/301 (`93.0%`) Chrome WPT WebAudio (`4,640/4,693`, `98.8%`)**, **83.2% TC39 Test262 (`22,100/26,563`)**, **99.81% WaSP Acid2**, **12/12 CI standards**, **23/23 WPT HTML**, and **16/16 live websites**.
4. **Pure-Ichor Declarative Wasm32 UI Library & Official Website ([`std/ui.ichor`](std/ui.ichor), [`site/app.ichor`](site/app.ichor) → `ichorlang.org`)**: Renders 600+ DOM/SVG nodes, 150 CSSOM rules, 11 reactive event handlers, live 6×6 Octagon prover, and 60 FPS 640×320 RGBA framebuffer with **0 HTML strings** (`0` `innerHTML`, `0` `.js`/`.html`/`.css` files in repo).

<p align="center">
  <a href="https://ichorlang.org">
    <img src="site/poster.jpg" alt="ICHOR [REEL 01] — 4K Constructivist Clockwork Noir Promo Film & Pure-Ichor std.ui Wasm32 Homepage" width="100%" />
  </a>
  <br />
  <sub><a href="https://ichorlang.org"><strong>ichorlang.org — Rendered Directly by <code>std/ui.ichor</code> in WebAssembly</strong></a> · <a href="https://ichorlang.org/ichor_promo.mp4">Direct 4K MP4</a></sub>
</p>

---

## Zero-Clang Self-Hosting Bootstrap (Stage-1 == Stage-2)

Unpack your platform's verified native seed (requires **only `gzip`** — **zero `clang`, zero `ld`, zero `as`, zero `codesign`**):

```sh
git clone https://github.com/yetone/ichor && cd ichor
mkdir -p build
# Choose macos-arm64, linux-x64, or linux-arm64:
gzip -dc bootstrap/ichor_stage0.macos-arm64.gz > build/ichor_stage0
chmod +x build/ichor_stage0

# Full Stage-1 == Stage-2 bit-for-bit verification with ZERO external tools:
PATH=/nonexistent ./build/ichor_stage0 build bootstrap/bootstrap.ichor -o build/bootstrap
PATH=/nonexistent ./build/bootstrap --verify
```

Want to verify the seed without trusting any binary (Ken Thompson Diverse Double-Compiling)? Check out tag `v0.1.1`'s text-only LLVM IR seed (`bootstrap/ichor_stage0.ll.gz`), build `v0.1.1`, compile `v0.2.0` Stage-1 → Stage-2 → Stage-3, and compare SHA-256 against the table above — **every byte matches identically** (`docs/VS_GRACE.md#5-verified-self-hosting-fixed-point--ddc-trusting-trust-audit`).

---

## Verified Capabilities & Honest Scope (v0.3.0)

| Dimension | Ichor 0.3.0 (100% Pure `.ichor` Repository) |
|---|---|
| **Zero-Dependency Backend** | Pure-Ichor SSA MIR + MIR Optimizer + ARM64 & x86-64 encoders/regalloc/hot-slot promotion + direct Mach-O (embedded SHA-256 `LC_CODE_SIGNATURE`) + direct Linux ELF64 dynamic linker + zero-dep Wasm32 — **0% LLVM, 0% Clang, 0% `ld`/`as`/`codesign`** |
| **Language Purity** | Compiler, runtime, `std.ui` Wasm32 UI lib, bootstrapper, test runner, Wasm32 VM, 28/28 soundness + fuzzers, benchmark suites, site generator, and web browser — **0 `.go`, 0 `.c`, 0 `.h`, 0 `.rs`, 0 `.py`, 0 `.sh`, 0 `.js`, 0 `.html`, 0 `.css`** |
| **Type System & Diagnostics** | Strict lexer/parser (256-depth nesting guard, zero silent skips), multi-file `file:line:col` source-line + `^` caret diagnostics, duplicate-def & missing-return checking, `take` loop-move checking, `Ptr` user-code lockdown, exhaustive `match`, monomorphized generics, capturing closures, multi-file `use` modules |
| **Sound Static Verifier** | $2n \times 2n$ Antoine Miné Integer Octagon DBM with `oct_forget`, overflow-safe clamping, alias-aware container bounds, closed-world `ensures`, relational `requires`, and fixed-point transitive `with` capabilities (native + Wasm32) |
| **Honest Current Non-Goals** | Single-threaded (no threads/async/LSP/DWARF yet); lexical escape-aware RAII + `take` move checking rather than a full Rust lifetime borrow checker; Windows PE/COFF target not yet implemented; hardware SHA-256 / NEON Base64 encoders not yet ported to the zero-LLVM backend (runs portable scalar); compute-bound scalar loops are ~1.3×–1.8× slower than LLVM `-O3` in exchange for 14–22 ms builds and zero external toolchain. |

## License

[MIT](LICENSE)
