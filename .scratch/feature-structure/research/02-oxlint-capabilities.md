# Research 02: oxlint / oxfmt capabilities via root `vite.config.ts`

Question: through the root `vite.config.ts` (`vite-plus` `lint` / `fmt` blocks), can we

1. scope `no-restricted-globals` (DOM-only identifiers) to `apps/mobile/**` and `packages/core/**`;
2. ship a local oxlint JS plugin rule that reports every comment except directive comments;
3. make oxfmt skip `apps/mobile/src/uniwind-types.d.ts`?

**Short answer: yes to all three.** Every snippet below was run against the installed toolchain in a throwaway worktree experiment (since reverted).

## Versions verified

| Tool            | Installed                              | Source                                             |
| --------------- | -------------------------------------- | -------------------------------------------------- |
| vite-plus       | 1.8.0                                  | `pnpm-workspace.yaml` catalog, `vp --version`      |
| oxlint          | 1.94.0                                 | `node_modules/oxlint/package.json`, `vp --version` |
| @oxlint/plugins | 1.94.0 (pinned `=1.94.0` by vite-plus) | `node_modules/vite-plus/package.json`              |
| oxfmt           | 0.79.0                                 | `node_modules/oxfmt/package.json`                  |
| Node            | 24.22.1 (repo `engines` >= 22.18.0)    | `node --version`, root `package.json`              |

Minimum versions for the features used:

- `lint.overrides` and `fmt.overrides` / `fmt.ignorePatterns` in `vite.config.ts`: documented in vite-plus 1.8.0 (`node_modules/vite-plus/docs/guide/monorepo.md`, `docs/config/fmt.md`).
- `no-restricted-globals`: in oxlint since v0.4.0 ([rule page](https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-globals.html)). The `{ globals, checkGlobalObject, globalObjects }` object form came later, in oxc PR #23663 (commit `ff65285`, 2026-06-21). Our 1.94.0 has it.
- `SourceCode#getAllComments` in JS plugins: oxc PR #14589 (commit `b1a9a03`, 2025-10-14). It is present in the `@oxlint/plugins` 1.94.0 typings (`index.d.ts`: `getAllComments(): CommentType[]`, and `Program.comments: CommentType[]`).
- TypeScript plugin files (`.ts` in `jsPlugins`): Node >= 22.18.0 for native type stripping (`node_modules/oxlint/configuration_schema.json`, `jsPlugins` description).

## 1. Per-path `no-restricted-globals`

`lint` is typed as oxlint's `OxlintConfig` (`node_modules/vite-plus/dist/define-config-*.d.ts`: `lint?: OxlintConfig; fmt?: OxfmtConfig;`). So `lint.overrides` takes oxlint's `OxlintOverride`: `files` (required), `excludeFiles`, `rules`, `plugins`, `jsPlugins`, `env`, `globals` (`node_modules/oxlint/configuration_schema.json`). Globs resolve from the root `vite.config.ts`, so workspace paths like `apps/mobile/**` work (`node_modules/vite-plus/docs/guide/monorepo.md`, "Root Config With Overrides"). Nested package-level `lint` blocks do **not** apply per file in Vite+ mode, so overrides are the only per-path mechanism (`docs/guide/troubleshooting.md`, "Nested lint or format config is not applied").

Option forms accepted by the rule (oxc source `crates/oxc_linter/src/rules/eslint/no_restricted_globals.rs` @ `oxlint_v1.94.0`):

- strings: `["error", "window", "document"]`;
- `{ name, message }` objects: `["error", { name: "window", message: "..." }]`;
- or a single object `{ globals: [string | {name,message}], checkGlobalObject?: boolean, globalObjects?: string[] }`. `globalThis`, `self` and `window` are always counted as global objects.

Behaviour from the source and confirmed in the experiment:

- Only **unresolved** references are reported, so a local `let window` or a parameter named `event` is not flagged.
- **Type-only references are skipped.** `const h: HTMLElement | null` was not flagged; `HTMLElement.prototype` (a value) was.
- Without `checkGlobalObject`, `globalThis.window` is not flagged. With `checkGlobalObject: true` it is, and so are `window.foo` and `window["foo"]` for restricted names. Nested `window.window.foo` is unsupported (TODO in the source).

Verified config (flagged `window`, `document`, `localStorage`, `navigator`, the `HTMLElement` value use and `globalThis.window` in `packages/core/src/*.ts`; the identical file in `apps/web/src/` got **no** `no-restricted-globals` reports):

```ts
const domGlobals = ["window", "document", "localStorage", "navigator", "HTMLElement"];

export default defineConfig({
  lint: {
    overrides: [
      {
        files: ["apps/mobile/**", "packages/core/**"],
        rules: {
          "no-restricted-globals": [
            "error",
            {
              globals: domGlobals.map((name) => ({ name, message: `${name} is DOM-only.` })),
              checkGlobalObject: true,
            },
          ],
        },
      },
    ],
  },
});
```

The output looks like `eslint(no-restricted-globals): Unexpected use of 'window'. window is DOM-only.`

Side note: `packages/core` already has no DOM `lib` in its tsconfig, so with `typeCheck: true` tsrs also reports `TS2304 Cannot find name 'window'` there. The lint rule adds a clear message, and it still fires for files whose tsconfig does include DOM types (for example if `apps/mobile` pulls in `lib.dom` through a dependency).

## 2. Custom "no comments" rule via a local JS plugin

**No built-in rule does this.** The oxlint rule list ([rules page](https://oxc.rs/docs/guide/usage/linter/rules.html)) has these comment rules: `eslint/capitalized-comments`, `eslint/no-inline-comments`, `eslint/no-warning-comments`, `jest|vitest/no-commented-out-tests`, `react/jsx-no-comment-textnodes`, `typescript/ban-ts-comment`, `typescript/ban-tslint-comment`. None of them bans all comments. `no-restricted-syntax` is not implemented, and it cannot match comments anyway.

**Comments are exposed to JS plugins.** `context.sourceCode.getAllComments()`, `getCommentsBefore/After/Inside`, `commentsExistBetween` and `Program.comments` all exist (`node_modules/@oxlint/plugins/index.d.ts`). The comment type is `{ type: "Line" | "Block" | "Shebang"; value: string; start; end; range; loc }`. `value` excludes the `//` and `/* */` markers, so `/// <reference ...>` has a `value` starting with `/ <reference`. The [JS plugins page](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) lists `SourceCode` APIs as supported. JS plugins are still marked **alpha** and not subject to semver.

**Referencing a local plugin:** put a path string in `lint.jsPlugins`. "Paths are resolved relative to the config file itself" ([js-plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html)). The rule is then addressed as `<meta.name>/<rule>`. `{ name, specifier }` gives an alias. Vite+ says to import the authoring API from `vite-plus/lint/plugins` rather than depending on `oxlint` or `@oxlint/plugins` directly (`node_modules/vite-plus/docs/guide/lint.md`, "Writing Your Own Rules"); the existing `vite-plus/prefer-vite-plus-imports` rule enforces this. A `.ts` plugin file loaded fine on Node 24.

Verified plugin (`lint/comments-plugin.ts` in the experiment):

```ts
import { definePlugin, defineRule } from "vite-plus/lint/plugins";

const allowed = [
  /^\s*(oxlint|eslint)-(disable|enable)/,
  /^\s*@ts-(expect-error|ignore)/,
  /^\/\s*<reference\s/,
];

const noComments = defineRule({
  meta: { messages: { noComment: "Comments are not allowed." } },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          if (allowed.some((re) => re.test(comment.value))) continue;
          context.report({ node: comment, messageId: "noComment" });
        }
      },
    };
  },
});

export default definePlugin({
  meta: { name: "fairshare" },
  rules: { "no-comments": noComments },
});
```

```ts
lint: {
  jsPlugins: [
    { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
    "./lint/comments-plugin.ts",
  ],
  rules: {
    "vite-plus/prefer-vite-plus-imports": "error",
    "fairshare/no-comments": "error",
  },
}
```

Result on a sample file: `// a normal line comment`, `/* a block comment */` and `/** jsdoc */` were reported as `fairshare(no-comments): Comments are not allowed.` The following were **not** reported: `/// <reference types="node" />`, `// oxlint-disable-next-line no-console` and `// @ts-expect-error testing`.

Caveats:

- The allowlist above also lets through `eslint-enable` / `oxlint-enable`. Tighten the regex if only `*-disable*` should pass.
- JSDoc is reported too. Exempt `comment.type === "Block" && comment.value.startsWith("*")` if JSDoc should stay.
- **Generated files.** `apps/mobile/src/uniwind-types.d.ts` starts with `// NOTE: This file is generated by uniwind...`, and the rule flags it (confirmed). Exclude it with `lint.ignorePatterns: ["apps/mobile/src/uniwind-types.d.ts"]`, or with an override `{ files: ["apps/mobile/src/uniwind-types.d.ts"], rules: { "fairshare/no-comments": "off" } }`.

## 3. Make oxfmt skip one file

Use `fmt.ignorePatterns`. Per `node_modules/oxfmt/configuration_schema.json`, these are gitignore-style patterns "rooted at the directory containing the configuration file"; `..` is rejected. The vite-plus `fmt` block is typed `OxfmtConfig`, and `docs/config/fmt.md` shows `ignorePatterns` in it.

```ts
fmt: { ignorePatterns: ["apps/mobile/src/uniwind-types.d.ts"] },
```

Verified by deliberately misformatting the file (`declare module 'uniwind'     {`):

- `vp fmt --check` from the root passed (68 files, the ignored one excluded). It also passed when run from `apps/mobile`, because the root `fmt` block is still used there.
- **Gotcha:** passing _only_ the ignored file explicitly (`vp fmt --check apps/mobile/src/uniwind-types.d.ts` or `vp check apps/mobile/src/uniwind-types.d.ts`) exits **2** with "Expected at least one target file. All matched files may have been excluded by ignore rules." This hits the existing `staged: { "*": "vp check --fix" }` hook whenever uniwind regenerates that file and it is the only staged file. Adding `--no-error-on-unmatched-pattern` (supported by both `vp fmt` and `vp check`) made the format step exit 0:

```ts
staged: { "*": "vp check --fix --no-error-on-unmatched-pattern" },
```

`fmt.overrides` exists too (`{ files, options }`), but it only changes formatting options. It cannot exclude a file.

## Sources

- `node_modules/vite-plus/docs/config/lint.md`, `docs/config/fmt.md`, `docs/guide/lint.md`, `docs/guide/monorepo.md`, `docs/guide/troubleshooting.md` (vite-plus 1.8.0)
- `node_modules/vite-plus/dist/define-config-*.d.ts`, `dist/lint-plugins.d.ts`, `package.json`
- `node_modules/oxlint/configuration_schema.json`, `dist/index.d.ts` (oxlint 1.94.0)
- `node_modules/@oxlint/plugins/index.d.ts` (1.94.0)
- `node_modules/oxfmt/configuration_schema.json` (0.79.0)
- https://github.com/oxc-project/oxc/blob/oxlint_v1.94.0/crates/oxc_linter/src/rules/eslint/no_restricted_globals.rs
- https://oxc.rs/docs/guide/usage/linter/rules.html
- https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-globals.html
- https://oxc.rs/docs/guide/usage/linter/js-plugins.html
- https://oxc.rs/docs/guide/usage/linter/writing-js-plugins.html
- oxc commits `ff65285` (PR #23663, `checkGlobalObject`) and `b1a9a03` (PR #14589, `getAllComments`)
- Local experiment: `vp lint`, `vp fmt --check` and `vp check` run on sample files in this worktree, then reverted
