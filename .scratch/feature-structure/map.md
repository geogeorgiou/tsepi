# Feature-based structure, platform boundaries and comment ban

Label: wayfinder:map

## Destination

A spec at `.scratch/feature-structure/spec.md` plus numbered implementation issues: feature-based layout for core, web and mobile; platform and feature boundary linting; a comment ban; web and core tests; the uniwind types file left alone by oxfmt; an updated README. Ready to hand off with nothing left to decide.

## Notes

- Domain: repo structure and tooling, not product behaviour. Refactor must keep behaviour identical and pass `pnpm ready`.
- Consult skills: `grilling`, `domain-modeling`, `codebase-design` (for feature public surfaces).
- No comments in code, config included. Allowed only: lint/ts directives (`oxlint-disable…`, `@ts-expect-error`) and `/// <reference>`. Knowledge in existing comments moves to README or an ADR.
- Settled while charting (no ticket):
  - Layout everywhere (core, web, mobile): `src/features/<feature>/{components,hooks,utils,page}/`, subfolders only when needed, `page/` on both apps, PascalCase, one component per file, `ui.tsx` deleted, no barrel re-export of it.
  - `features/shared/` holds cross-feature code in core and in each app. A feature imports only itself and `shared`; `shared` imports no other feature.
  - Core keeps its public entries `@fairshare/core` and `@fairshare/core/react`. Platform-neutral logic in apps moves to `core/src/features/<feature>`; app `utils/` holds platform-only code. `packages/theme` keeps its layout.
  - Same feature names in web and mobile; a feature may be absent on one platform but never renamed.
  - `lint:boundaries` (root `package.json`, also in `pnpm ready`) runs dependency-cruiser: web ✗ `react-native*`/`expo*`; mobile ✗ `react-dom`; core/theme ✗ both; feature ✗ other feature; shared ✗ any feature.
  - Platform globals (`window`, `document`, `localStorage`… in mobile and core) are banned by oxlint inside `vp check`.
  - Comment ban is a lint rule (custom oxlint JS plugin unless a built-in exists).
  - `apps/mobile/src/uniwind-types.d.ts` stays committed; oxfmt ignores it.
  - Tests: Vitest, colocated `X.test.ts(x)`; core's `tests/` moves into features. Cover core utils and web.

## Decisions so far

- [dependency-cruiser in this pnpm monorepo](issues/03-dependency-cruiser.md): 18.9.0 with @swc/core parser (TS 7.0 unsupported, silent false green), exportsFields for workspace source, one capture-group rule for feature isolation, `depcruise apps packages`
- [Oxlint and oxfmt capabilities in Vite+](issues/02-oxlint-capabilities.md): root lint.overrides + no-restricted-globals (checkGlobalObject) for DOM globals; comment ban needs a local JS plugin via getAllComments; fmt.ignorePatterns skips the uniwind file, staged hook needs --no-error-on-unmatched-pattern
- [Web component test setup with Vite+](issues/04-web-test-setup.md): happy-dom + Testing Library 16, config in the web app vite.config.ts, setup file with jest-dom and afterEach(cleanup), no stubs
- [Feature inventory and file placement](issues/01-feature-inventory.md): screen-shaped features (web `home`, `group`; mobile + `activity`, `settle-up`), shell in `src/app/`, generic UI and most of core in `shared`, pages named `<Feature>Page`, full file table in the ticket
- [Exact banned globals, modules and comment exceptions](issues/05-lint-rule-lists.md): DOM globals + `crypto` banned in mobile/core (core adds `navigator`, `__DEV__`), core npm allowlist of `react`, comment ban over all linted JS/TS with bare oxlint/ts directives only, `lint:boundaries` in `pnpm ready` only, `required` rules guard the swc false green
- [Web test coverage](issues/06-web-test-coverage.md): fixed file list, no threshold; tests for Glass/Money/Chip, routes, reveal, App routing, page flows through FairshareProvider (feature components via pages); core adds categoryInitials + status-label tests, hooks covered via web only; `src/test/` test-only zone with `renderWithFairshare` seeding via real actions
- [Implementation slicing and rule switch-on order](issues/07-implementation-slicing.md): nine issues (lint ignores, globals, depcruise with required rules at today's paths, core move, web tests before web move, web move, mobile move, README, comment ban last); rules switch on when they first pass, no allowlist; issue files 09–17 written with the spec once the map is complete
- [Where existing comment knowledge goes](issues/08-comment-knowledge.md): 198 comments, ~half deleted as restating; README (issue 8) gains Styling "Tokens and recipes" + artboard lines, RN "Platform notes", reuse/routing notes, roadmap ideas; issue 9 writes `GLOSSARY.md` (13 terms), ADRs 0001–0005 (currencies not summed, non-locale money, settlements as expenses, swatch by position, greedy simplification), renames, tests, strips comments

## Not yet specified

Nothing. README content is settled by tickets 07 and 08 and specified in implementation issue 16.

## Destination reached

- [Spec](spec.md) and implementation issues [09](issues/09-ignore-uniwind-types.md)–[17](issues/17-comment-ban.md), all `ready-for-agent`. Start with 09, 10 and 11 (unblocked, independent).

## Out of scope

- Mobile component tests (ruled out while charting; revisit as a new effort).
- Restructuring `packages/theme`.
- Sharing UI components via `react-native-web`.
