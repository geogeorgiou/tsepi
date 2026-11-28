# Web component test setup with Vite+

Type: research
Status: resolved
Blocked by:

## Question

What is the minimal setup for React 19 component tests in `apps/web` under `vp test` (Vitest bundled with Vite+, imported from `vite-plus/test`): jsdom vs happy-dom, `@testing-library/react` + `user-event` versions, where environment config goes (root vs app `vite.config.ts`), and whether Tailwind CSS imports or `backdrop-filter`/`matchMedia` (used by `Glass` and `useColorScheme`) need stubs? Record versions and config.

## Answer

Findings: `.scratch/feature-structure/research/04-web-test-setup.md` on local branch `research/web-test-setup` (commit 7979b77), verified with a throwaway test under `vp run -r test` and `vp check`.

- Vitest bundled with vite-plus 1.8.0 is 5.1.1; React 19.3.0.
- Add `@testing-library/react@16.3.3`, `@testing-library/dom@10.4.2` (peer), `@testing-library/user-event@14.6.13`, `@testing-library/jest-dom@8.0.0` (`/vitest` entry), `happy-dom@21.0.4`.
- happy-dom over jsdom: has `matchMedia` (jsdom 31 lacks it and needs Node ^22.22.2). No stubs needed; CSS imports are empty modules, so assert classes/roles, not computed styles.
- Config in `apps/web/vite.config.ts` `test: { environment: "happy-dom", setupFiles: [...] }`; setup imports `@testing-library/jest-dom/vitest` and registers `afterEach(cleanup)` (no auto-cleanup without globals).
- Add `"test": "vp test"` to `apps/web/package.json`; add test files to tsconfig `include`.
- `pnpm add` rewrites `pnpm-workspace.yaml` quotes; run `vp fmt pnpm-workspace.yaml` after.
