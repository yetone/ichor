# Ichor TextMate Grammar (`source.ichor`)

> Canonical source: [`yetone/ichor/editors/textmate`](https://github.com/yetone/ichor/tree/main/editors/textmate) · Standalone mirror for GitHub Linguist & editors: [`yetone/ichor-textmate`](https://github.com/yetone/ichor-textmate)

TextMate syntax highlighting (`source.ichor`) and editor configuration for the [Ichor](https://ichorlang.org) programming language (`.ichor`), aligned directly with the self-hosted lexer and parser in [`compiler/ichorc.ichor`](https://github.com/yetone/ichor/blob/main/compiler/ichorc.ichor).

Compatible with GitHub Linguist (`grammar-compiler` / PCRE2 & Oniguruma), VS Code, Cursor, Windsurf, VSCodium, and Shiki.

## Coverage

- Comments: `///` doc comments, `//` line comments, and `/* ... */` block comments.
- Literals: multi-line double-quoted strings with escapes (`\n`, `\r`, `\t`, `\0`, `\"`, `\\`), single-quoted character literals, hex (`0x...`), decimal, and IEEE-754 floating-point numbers with `_` digit separators.
- Keywords & modifiers: `fn`, `struct`, `enum`, `impl`, `let`, `var`, `const`, `test`, `pub`, `mut`, `static`, `extern`, `ref`, `use`, `as`, `take`, `if`, `else`, `while`, `for`, `in`, `loop`, `match`, `break`, `continue`, `return`, `become`, `assert`.
- Verification contracts & static capabilities: `requires`, `ensures`, `with pure`, `fs.Read`, `fs.Write`, `sys.Exec`, `sys.Args`, `sys.Thread`, `sys.Ffi`, `net.Connect`, `gui.Window`.
- Types & calls: primitives (`i64`, `f64`, `bool`, `str`, `void`, `i32`, `u8`), built-in runtime containers (`Vec`, `Bytes`, `StrVec`, `StrMap`, `StringBuilder`, `Map`, `HashMap`, `BinaryHeap`, `JsonDoc`, `Arena`, `Ptr`, `Option`, `Result`), enum variants (`Shape::Circle`), generic function calls (`max_val[i64](...)`), and operators (`..=`, `..`, `->`, `=>`, `::`, bitwise/logical/comparison/compound assignment).

## Install in VS Code / Cursor / Windsurf / VSCodium

### Local symlink

```sh
ln -s "$(pwd)" ~/.vscode/extensions/ichor
```

Reload the editor window after creating the symlink.

### Package a `.vsix`

```sh
npx @vscode/vsce package --no-dependencies
code --install-extension ichor-0.1.0.vsix
```

### Use with Shiki or other TextMate highlighters

Load `syntaxes/ichor.tmLanguage.json` directly with scope name `source.ichor`.

## GitHub Linguist Readiness

GitHub officially recognizes new language extensions through [`github-linguist/linguist`](https://github.com/github-linguist/linguist), which requires **at least 2,000 indexed `.ichor` files** across a healthy spread of public non-fork repositories (excluding `-user:yetone`) over the past year.

Once public GitHub usage crosses that threshold (`https://github.com/search?type=code&q=NOT+is%3Afork+path%3A*.ichor+fn+-user%3Ayetone`), this repository is ready for `script/add-grammar`:

1. Add the entry to `lib/linguist/languages.yml` (omitting `language_id` until `script/update-ids`):

   ```yaml
   Ichor:
     type: programming
     color: "#A6211A"
     extensions:
     - ".ichor"
     tm_scope: source.ichor
     ace_mode: text
   ```

   (`#A6211A` is the primary crimson from Ichor's official emblem `assets/ichor-mark.svg`, currently unused in `languages.yml`.)

2. Register this standalone MIT-licensed grammar submodule:

   ```sh
   script/add-grammar https://github.com/yetone/ichor-textmate
   ```

3. Add representative real-world MIT-licensed samples from `yetone/ichor` to `samples/Ichor/` (e.g., `examples/complete_language.ichor`, `examples/octagon_contracts.ichor`, `examples/structs_and_impl.ichor`, `examples/tailcall_vm.ichor`).

4. Run `script/update-ids`, `bundle exec rake test`, and `bundle exec script/cross-validation --test`, then open the Linguist PR.

## License

MIT — see [LICENSE](./LICENSE).
