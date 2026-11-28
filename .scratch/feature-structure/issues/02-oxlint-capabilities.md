# Oxlint and oxfmt capabilities in Vite+

Type: research
Status: resolved
Blocked by:

## Question

Through the root `vite.config.ts` (`vite-plus` lint/fmt config), can we: (1) apply `no-restricted-globals` (and restricted DOM-only identifiers) per path, e.g. only `apps/mobile/**` and `packages/core/**`; (2) write a custom oxlint JS plugin rule that reports every comment except `oxlint-disable*`/`eslint-disable*`, `@ts-expect-error`/`@ts-ignore` and `/// <reference>` — is comment access exposed to JS plugins, or is there a built-in rule that does this; (3) make oxfmt skip a single file (`apps/mobile/src/uniwind-types.d.ts`)? Record exact config syntax and the versions it needs.

## Answer

Findings: `.scratch/feature-structure/research/02-oxlint-capabilities.md` on local branch `research/oxlint-capabilities` (commit 4a89737). Verified on vite-plus 1.8.0, oxlint 1.94.0, oxfmt 0.79.0, Node 24.

1. Per-path globals: yes, via root `lint.overrides` (package-level lint blocks are not applied per file). `no-restricted-globals` with `checkGlobalObject: true` catches `window`, `globalThis.window`, `HTMLElement.prototype`; type-only use and shadowing locals are not flagged.
2. No built-in all-comments rule (`no-restricted-syntax` unimplemented). Custom JS plugin works: `context.sourceCode.getAllComments()`, plugin listed in `jsPlugins` by path relative to config, imported from `vite-plus/lint/plugins`, rule named `<meta.name>/<rule>`. Exceptions for `/// <reference>`, `oxlint-disable*`, `@ts-expect-error` verified. JS plugins are alpha; `.ts` plugin needs Node ≥22.18. `uniwind-types.d.ts` header comment needs a lint ignore or override.
3. oxfmt skip: `fmt.ignorePatterns: ["apps/mobile/src/uniwind-types.d.ts"]` works. Gotcha: when that file is the only staged file, `vp check <file>` exits 2; staged hook needs `--no-error-on-unmatched-pattern`.
