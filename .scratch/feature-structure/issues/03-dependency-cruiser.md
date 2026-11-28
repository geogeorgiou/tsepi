# dependency-cruiser in this pnpm monorepo

Type: research
Status: resolved
Blocked by:

## Question

How does dependency-cruiser run over a pnpm workspace with `nodeLinker: hoisted`, TS source consumed via `exports` (`@fairshare/core` → `./src/index.ts`), and `.tsx` files in web and mobile? Find the config needed for: forbidden module rules per path (web ✗ `react-native*`/`expo*`, mobile ✗ `react-dom`, packages ✗ both), and feature isolation rules using path capture groups (`features/<a>` ✗ `features/<b>` unless `b` is `shared`; `shared` ✗ any other feature). Does it resolve workspace packages to their source so a web → core → react-native chain is caught? Record config shape, CLI invocation for one root `lint:boundaries` script, and the current version.

## Answer

Findings: `.scratch/feature-structure/research/03-dependency-cruiser.md` on local branch `research/dependency-cruiser` (commit cc8f20f), verified by experiment.

- `dependency-cruiser@18.9.0`, Node `^22||^24||>=26`, supports `typescript >=2 <7.0 || >=7.1 <8`. With the repo's `typescript@7.0.2` it parses no TS and exits 0 with no violations (false green).
- Fix: root devDependency `@swc/core`, `options.parser: "swc"` (deprecated upstream, still honoured silently). Drop swc once on TypeScript 7.1. Do not set `tsPreCompilationDeps`.
- Workspace resolution needs `enhancedResolveOptions.exportsFields: ["exports"]` (+ `conditionNames`); then `@fairshare/*` resolves to package source and the cruise follows into core.
- Transitive web → core → react-native is caught by the direct `packages/*` rule; skip `reachable` rules (noisy).
- One capture-group rule gives feature isolation in all three workspaces, including shared ✗ other features.
- Script: `"lint:boundaries": "depcruise apps packages"`; picks up `.dependency-cruiser.cjs`; exit code = error count; ~0.3 s.
