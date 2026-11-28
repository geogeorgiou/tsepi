# Boundary linting with dependency-cruiser

Type: task
Status: resolved
Blocked by:

## What to build

A root `lint:boundaries` script, run by `pnpm ready`, that enforces platform module bans and feature isolation with dependency-cruiser. Feature isolation has nothing to check until the moves land. Every rule must pass on today's code.

See `spec.md` → Boundaries, `issues/03-dependency-cruiser.md`, `issues/05-lint-rule-lists.md`, and `research/03-dependency-cruiser.md` (config shape, false-green trap).

- Root devDependencies: `dependency-cruiser@18.9.0`, plus `@swc/core` at an exact version, via the catalog. Afterwards run `vp fmt pnpm-workspace.yaml`.
- `.dependency-cruiser.cjs` options:
  - `parser: "swc"`
  - `enhancedResolveOptions.exportsFields: ["exports"]` and `conditionNames: ["import","require","node","default"]`
  - `doNotFollow` `node_modules`
  - no `reachable` rules, no `tsPreCompilationDeps`
- Rules from the spec:
  - web, mobile, core and theme module bans (core allowlists only `react`)
  - app ✗ other app, packages ✗ apps
  - feature isolation: one capture-group rule, including shared ✗ features
  - feature ✗ `app/`
  - `app/` → a feature only via `index.ts`, with deep paths into `shared` allowed
- `required` rules at today's paths: `apps/web/src/main.tsx` → `apps/web/src/App.tsx`, `apps/mobile/index.ts` → `apps/mobile/src/App.tsx`, `packages/core/src/index.ts` → `packages/core/src/types.ts`. Moves 12, 14 and 15 repoint them.
- Root `package.json`: `"lint:boundaries": "depcruise apps packages"`, and `ready` becomes `vp check && pnpm lint:boundaries && vp run -r test && vp run -r build`. It is not added to the staged hook.

## Acceptance criteria

- [x] `pnpm lint:boundaries` reports 0 violations on current code and cruises every workspace module, not 2.
- [x] Checked with throwaway fixtures, then removed:
  - web importing `react-native`, including `import type`, fails
  - mobile importing `react-dom/client` fails
  - core importing an npm package other than `react`, or `@fairshare/theme`, fails
  - `features/a` → `features/b` fails, `features/a` → `features/shared` passes, `features/shared` → `features/b` fails
  - `app/` deep-importing a feature file other than `index.ts` fails
- [x] Uninstalling `@swc/core` makes `lint:boundaries` fail through the `required` rules instead of passing silently. Restore it afterwards.
- [x] `pnpm ready` is green.

## Comments

### Implementation (2026-11-28)

- **False-green guard changed.** With `@swc/core` uninstalled, dependency-cruiser gathers no `.ts`/`.tsx` files. The `required` rules then match no module and pass vacuously (exit 0, 3 modules). The config now calls `require.resolve("@swc/core")` at load time and throws, so `lint:boundaries` exits 1. The `required` rules stay: they catch "file gathered but no edges extracted" (verified by pointing one at a wrong target). Issue 16's README swc note should mention the load-time check.
- `exclude` is anchored to `^(apps|packages)/[^/]+/(dist|.expo|coverage)/`. The research's `(^|/)dist/` also matched `node_modules/<pkg>/dist/…`, which silently dropped edges to packages like `tailwind-variants`.
- Core allowlist: `dependencyTypesNot: ["local"]` minus `react`. This means Node builtins (`node:fs`) and unresolved specifiers (`@fairshare/thme`) also fail. Core test files (`*.test.ts(x)`) are exempt because they import `vite-plus/test`.
- `@fairshare/theme` can't be resolved from core (it isn't a dependency). The core/theme rules therefore match both the resolved path and the bare specifier.
- Mobile `lucide-react` ban also covers subpaths (`lucide-react(/|$)`). `lucide-react-native` is still allowed.
- The web `src/test/` zone rule is left to issue 13.
