# Exact banned globals, modules and comment exceptions

Type: grilling
Status: resolved
Blocked by: 02, 03

## Question

Given what oxlint and dependency-cruiser can express, what are the exact lists: banned globals per zone (mobile, core; does web ban anything beyond `react-native` imports?), banned module patterns per zone, how the comment rule treats JSX comments and config files (`metro.config.js`, `vite.config.ts`), and which rules run where (`vp check` vs `lint:boundaries`)?

Also decide: how to guard `lint:boundaries` against a silent false green (dependency-cruiser parses nothing under TypeScript 7.0 without swc), and whether to pin swc as temporary until TypeScript 7.1.

Zones now include `app/` (from Feature inventory and file placement): `app/` may import any feature but only through its `index.ts`; no feature imports `app/`; core has its own `shared`/`overview`/`group` isolation.

## Answer

Facts behind it: core tsconfig lib is `es2023` (TS already rejects DOM globals); mobile extends `expo/tsconfig.base` with `DOM`, so oxlint is the only guard there. No DOM globals in core/mobile code today. Core's only npm import is `react`; theme's is `tailwind-variants`. ~30 JS/TS files carry comments (10 JSX), one `eslint-disable-next-line` in `react.tsx`.

**Banned globals** (oxlint `no-restricted-globals`, `checkGlobalObject: true`, a `message` per entry, via root `lint.overrides`)

- mobile + core: `window`, `self`, `document`, `localStorage`, `sessionStorage`, `indexedDB`, `location`, `history`, `matchMedia`, `getComputedStyle`, `addEventListener`, `removeEventListener`, `dispatchEvent`, `alert`, `confirm`, `prompt`, `open`, `MutationObserver`, `ResizeObserver`, `IntersectionObserver`, `requestIdleCallback`, `crypto` (message carries the Hermes note now in `createId`'s comment).
- core also: `navigator`, `__DEV__`.
- web: none (its tsconfig has no RN types; module bans cover imports). `HTMLElement`-style classes not listed.

**Banned modules** (dependency-cruiser)

- web ✗ `^(react-native|@react-native|@react-native-async-storage|expo|@expo|uniwind|lucide-react-native)(/|-|$)`
- mobile ✗ `^react-dom(/|$)`, `^lucide-react$`
- core: allowlist, any npm dependency except `react` forbidden; ✗ `@fairshare/theme`, ✗ `apps/**`
- theme ✗ web and mobile denylists, ✗ `@fairshare/core`, ✗ `apps/**`
- everywhere: app ✗ other app; packages ✗ apps
- isolation: feature ✗ other feature, shared ✗ any feature, feature ✗ `app/`, `app/` → feature only via its `index.ts`; same capture-group rule covers core's `overview`/`group`/`shared`.

**Comment rule** (local oxlint JS plugin, `getAllComments`)

- Scope: every file oxlint lints: all JS/TS incl. tests, `*.config.*`, `metro.config.js`, `.d.ts`, theme. JSX `{/* */}` comments banned like any other.
- `apps/mobile/src/uniwind-types.d.ts` is ignored by lint entirely (generated), as by fmt.
- Not enforced: CSS, HTML, YAML, `.gitignore`, hook scripts. CSS comments (`styles.css` x4, `global.css` x1) are removed by hand during the move, knowledge relocated; YAML/`.gitignore` comments stay.
- Allowed, bare only (no trailing `-- reason`): `oxlint-disable`, `oxlint-disable-next-line`, `oxlint-disable-line`, `oxlint-enable`, `@ts-expect-error`, `/// <reference .../>`.
- Banned: `eslint-disable*` (the one in `react.tsx` becomes `oxlint-disable-next-line`), `@ts-ignore`, `@ts-nocheck`, magic comments (`@__PURE__`, `@vite-ignore`) until one is needed.

**Where rules run**

- oxlint in `vp check` (staged hook + `pnpm ready`): banned globals, comment ban, existing `vite-plus/prefer-vite-plus-imports`.
- dependency-cruiser in `lint:boundaries`, run by `pnpm ready` only; not in the pre-commit hook (user's call).

**False-green guard**: `required` rules, so a parse failure (no edges) fails loudly: `apps/web/src/main.tsx` → `apps/web/src/app/App.tsx`; `apps/mobile/index.ts` → `apps/mobile/src/app/App.tsx`; `packages/core/src/index.ts` → `packages/core/src/features/shared/types.ts`.

**swc**: root devDependency `@swc/core` at an exact version, `parser: "swc"`; not marked temporary in code. README tooling section notes it is needed until TypeScript 7.1 and that the required rules catch silent parse failure. Dropping it is future cleanup outside this effort.
