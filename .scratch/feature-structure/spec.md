# Feature-based structure, platform boundaries and comment ban

Status: ready-for-agent

Map: `.scratch/feature-structure/map.md`. Decision tickets: `issues/01`–`08`, findings in `research/02`–`04`. This spec gathers their decisions. When a detail table lives in a ticket, the spec points to it rather than copying it.

## Problem Statement

Fairshare's code is laid out by file type in flat folders (`apps/web/src/ui.tsx` with ~20 components, `GroupView.tsx` at ~600 lines, core in one flat `src/`). Nothing stops web code from importing React Native, mobile code from importing `react-dom`, core from touching DOM globals, or one screen's code from reaching into another's. About 200 comments carry knowledge that is invisible outside the file, half of them only restating the code. The web app has no tests; core tests sit apart from the code they cover.

## Solution

- Every workspace (core, web, mobile) uses `src/features/<feature>/{components,hooks,utils,page}/`, with cross-feature code in `features/shared/` and the app shell in `src/app/`.
- `pnpm ready` enforces platform and feature boundaries with dependency-cruiser (`lint:boundaries`). `vp check` enforces banned platform globals and a comment ban with oxlint.
- The knowledge in comments moves to README, `GLOSSARY.md`, five ADRs, clearer names and tests, then comments are banned.
- Web gets component and page tests. Core tests become colocated.
- Behaviour stays identical. Every implementation issue leaves `pnpm ready` green.

## Decisions

### Layout (ticket 01, full file table there)

- `src/features/<feature>/{components,hooks,utils,page}/`. Subfolders only when needed. PascalCase component files, one component per file. `ui.tsx` is deleted with no barrel re-export.
- A `types.ts` is allowed at a feature root (core `shared/types.ts`).
- Features are screen-shaped. Web: `home`, `group`. Mobile: `home`, `group`, `activity`, `settle-up`. Same names on both apps. A feature may be missing on one platform but is never renamed.
- `features/shared/` holds cross-feature code and has no `index.ts`; import it by deep path. Generic `ui.tsx` primitives go to `shared/components`, hooks to `shared/hooks`, whatever their consumer count. File-private helpers stay with their component.
- Each feature's `index.ts` exports only what `app/` mounts: its page(s) and their prop types. Pages are named `<Feature>Page` (web adds `NewGroupPage` in `home`).
- App shell in `src/app/`: web `App.tsx` + `components/{SideNav,NavLink,BrandMark,Orbs}.tsx`. Mobile `App.tsx` (AsyncStorage adapter) + `components/{TabBar,Orbs}.tsx`. Entries stay: web `src/main.tsx`, mobile `index.ts`.
- Core keeps the public entries `@fairshare/core` (`src/index.ts`, non-React) and `@fairshare/core/react` (`src/react.tsx` → `src/react.ts`, re-export only; `package.json` `exports` updated). Core features: `shared`, `overview`, `group`. Apps see core as a flat API.
- Moves to core: `categoryInitials` (from web `GroupView`) → `group/utils/categoryInitials.ts`. Overview status labels ("You're owed overall" / "You owe overall" / "All settled", duplicated in web `Dashboard` and mobile `HomeScreen`) go into `overview/utils/summarizeOverview.ts`. className maps, web `reveal` and sheet titles stay in the apps.
- `packages/theme` keeps its layout.
- Small constants stay in the one file that uses them. They move to `utils/` only when two files in the feature need them.
- Imports that leave a feature use Node subpath imports (the `imports` field in each workspace's `package.json`), not `../..`: `#shared/{components,hooks,utils}/<Name>`, `#shared/types` (core), `#features/<name>` (an app's `app/` → that feature's `index.ts`), `#test/<helper>` (web). Imports inside one feature stay relative. Subpath imports resolve against the nearest `package.json`, so core's `#shared` and an app's `#shared` never collide, even though the apps compile core from source. Each pattern carries its file extension (`components/*` → `*.tsx`, `hooks/*` and `utils/*` → `*.ts`) because TypeScript doesn't add an extension to an `imports` target. oxlint `no-restricted-imports` rejects `../../`, `../features/` and `../test/`.

### Boundaries (tickets 03, 05; config shape in `research/03`)

- `dependency-cruiser@18.9.0` with root devDependency `@swc/core` at an exact version and `options.parser: "swc"`. TypeScript 7.0 makes dependency-cruiser parse nothing and exit 0. swc is needed until TypeScript 7.1 (noted in README, not in code). Do not set `tsPreCompilationDeps`.
- `enhancedResolveOptions.exportsFields: ["exports"]`, `conditionNames: ["import","require","node","default"]`. `doNotFollow` `node_modules`. No `reachable` rules.
- Root script `"lint:boundaries": "depcruise apps packages"`, config `.dependency-cruiser.cjs`. Runs in `pnpm ready` only, not in the staged hook.
- Module bans:
  - web ✗ `^(react-native|@react-native|@react-native-async-storage|expo|@expo|uniwind|lucide-react-native)(/|-|$)`
  - mobile ✗ `^react-dom(/|$)`, `^lucide-react$`
  - core: any npm dependency except `react` forbidden. ✗ `@fairshare/theme`, ✗ `apps/**`
  - theme: ✗ the web and mobile denylists, ✗ `@fairshare/core`, ✗ `apps/**`
  - app ✗ other app. packages ✗ apps.
- Isolation, per workspace (one capture-group rule, `research/03`):
  - feature ✗ other feature, and `shared` ✗ any feature
  - feature ✗ `app/`
  - `app/` → a feature only via its `index.ts`, with deep paths into `shared` allowed
  - web: non-test files ✗ `src/test/`
- False-green guard: `required` rules, so parsing nothing fails loudly. Final targets:
  - `apps/web/src/main.tsx` → `apps/web/src/app/App.tsx`
  - `apps/mobile/index.ts` → `apps/mobile/src/app/App.tsx`
  - `packages/core/src/index.ts` → `packages/core/src/features/shared/types.ts`
  - They start at today's paths (`./App`, `./src/App`, `./types`), and each move repoints its own.

### Banned globals (tickets 02, 05)

- oxlint `no-restricted-globals` with `checkGlobalObject: true` and a `message` per entry, via root `vite.config.ts` `lint.overrides`. Package-level lint blocks don't apply per file.
- mobile + core: `window`, `self`, `document`, `localStorage`, `sessionStorage`, `indexedDB`, `location`, `history`, `matchMedia`, `getComputedStyle`, `addEventListener`, `removeEventListener`, `dispatchEvent`, `alert`, `confirm`, `prompt`, `open`, `MutationObserver`, `ResizeObserver`, `IntersectionObserver`, `requestIdleCallback`, `crypto`. The `crypto` message carries the Hermes note: `crypto.randomUUID` isn't guaranteed on Hermes, and a simple id is enough for local data.
- core also: `navigator`, `__DEV__`.
- web: none.

### Comment ban (tickets 02, 05, 08)

- Local oxlint JS plugin (`getAllComments`, imported from `vite-plus/lint/plugins`), rule `fairshare/no-comments`. Template in `research/02`.
- Scope: every file oxlint lints. That covers all JS/TS, tests, `*.config.*`, `metro.config.js`, `.d.ts`, theme, and JSX `{/* */}` comments.
- Allowed, bare only (no trailing `-- reason`): `oxlint-disable`, `oxlint-disable-next-line`, `oxlint-disable-line`, `oxlint-enable`, `@ts-expect-error`, `/// <reference .../>`.
- Banned: `eslint-disable*` (the one in core `react.tsx` becomes `oxlint-disable-next-line`), `@ts-ignore`, `@ts-nocheck`, magic comments (`@__PURE__`, `@vite-ignore`).
- `apps/mobile/src/uniwind-types.d.ts` is generated, so both lint and fmt ignore it. It stays committed.
- CSS isn't enforced. CSS comments in `styles.css` (×4) and `global.css` (×1) are removed by hand and their knowledge relocated. The generated "do not edit" header (`css.ts` string literal, `theme.css` output) stays. YAML and `.gitignore` comments stay.
- Where knowledge goes: ticket 08 Answer has the per-comment destinations (README sections, `GLOSSARY.md` terms, ADRs 0001–0005, renames, tests). Restating comments are deleted outright.

### Tests (tickets 04, 06)

- Vitest bundled with vite-plus. Colocated `X.test.ts(x)`. Core `tests/` moves into the features (`me.test` + `settlement.test` merge into `store.test.ts`, describe blocks verbatim). Colocated tests import their neighbour file, not `../src/index`.
- Web setup:
  - `@testing-library/react@16.3.3`, `@testing-library/dom@10.4.2`, `@testing-library/user-event@14.6.13`, `@testing-library/jest-dom@8.0.0`, `happy-dom@21.0.4`
  - `test: { environment: "happy-dom", setupFiles: ["./src/test/setup.ts"] }` in `apps/web/vite.config.ts`
  - `"test": "vp test"` in `apps/web/package.json`
  - setup imports `@testing-library/jest-dom/vitest` and registers `afterEach(cleanup)`
  - no stubs
  - `pnpm add` rewrites `pnpm-workspace.yaml` quotes, so run `vp fmt pnpm-workspace.yaml` after
- `apps/web/src/test/` is a test-only zone with `setup.ts` and `renderWithFairshare.tsx`. That helper wraps in `FairshareProvider` with an in-memory `StorageAdapter`, takes `seed: (dispatch) => void` that dispatches real actions, and returns state so tests can read the generated ids.
- Done means the fixed file list in ticket 06's Answer. No coverage threshold.
- Correction to ticket 06: with no groups, `App` renders the new-group form instead of the home page, so the "empty state" check belongs in `App.test.tsx`, not `HomePage.test.tsx`.
- Core hooks are tested only through web pages. Core stays Node-only.

### Formatting and hooks (ticket 02)

- `fmt.ignorePatterns: ["apps/mobile/src/uniwind-types.d.ts"]` and `lint.ignorePatterns` with the same path.
- Staged hook: `vp check --fix --no-error-on-unmatched-pattern`.

### Docs (tickets 07, 08)

- README rewrite: the layout tree, how reuse works (shared core with thin renderers, one theme source, hash routing on web, state navigation with no router on mobile), Styling (glass rules, "Tokens and recipes", artboard → page lines), "How React Native builds work" → "Platform notes", Vite+ section (`lint:boundaries`, comment policy, test commands, the swc note), "Ideas for after the MVP" (Groups tab, search, profile).
- Root `GLOSSARY.md` with 13 terms. `docs/adr/0001`–`0005`. Lists in ticket 08 Answer.

## Implementation issues

Each issue leaves `pnpm ready` green. Rules switch on in the issue where they first pass. No temporary allowlist.

| #   | Issue                                      | Blocked by |
| --- | ------------------------------------------ | ---------- |
| 09  | Ignore generated uniwind types in lint/fmt | —          |
| 10  | Ban DOM globals in mobile and core         | —          |
| 11  | Boundary linting with dependency-cruiser   | —          |
| 12  | Core feature layout                        | 11         |
| 13  | Web test setup and tests                   | 11         |
| 14  | Web feature layout                         | 12, 13     |
| 15  | Mobile feature layout                      | 12         |
| 16  | README rewrite                             | 12, 14, 15 |
| 17  | Comment ban and knowledge relocation       | 16         |

## Out of scope

- Mobile component tests (a later effort).
- Restructuring `packages/theme`.
- Sharing UI via `react-native-web`.
- Swapping web `tone`/`amountTone` for theme `balanceTone`.
- Dropping `@swc/core` (after TypeScript 7.1).
