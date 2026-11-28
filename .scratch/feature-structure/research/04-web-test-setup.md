# Research 04: React component tests in `apps/web` under `vp test`

Question: what is the smallest setup that lets `apps/web` run React 19 component tests with `vp test` and `vp run -r test`? Which DOM environment should it use, which Testing Library versions work, where does the config go, and what needs stubbing?

Researched 2026-11-28 against the installed `vite-plus@1.8.0` (bundles `vitest@5.1.1`), `react@19.3.0`, Node 24.22.1. Every claim marked **[verified]** was checked with a throwaway experiment in this repo. The experiment was then reverted.

## Answer

1. Use **happy-dom**. It provides `matchMedia`, so `useColorScheme` and `Orbs` render with **no stubs at all**. jsdom fails on `matchMedia` and would need a stub.
2. Add these dev dependencies to `apps/web` (exact versions, added through the pnpm catalog):
   - `@testing-library/react@16.3.3`
   - `@testing-library/dom@10.4.2`
   - `@testing-library/user-event@14.6.13`
   - `@testing-library/jest-dom@8.0.0`
   - `happy-dom@21.0.4`
3. Put a `test` block in **`apps/web/vite.config.ts`**. Do not put it in the root config.
4. Add a **`"test": "vp test"` script** to `apps/web/package.json`. Without this script, `vp run -r test` skips the app.
5. Add a setup file that does two things: registers the jest-dom matchers, and calls `afterEach(cleanup)`. Testing Library does not clean up on its own here (see below).
6. Add `"tests"` to `apps/web/tsconfig.json` `include` so that `vp check` type-checks the tests and the jest-dom matcher types.

```ts
// apps/web/vite.config.ts
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "happy-dom",
    setupFiles: ["./tests/setup.ts"],
  },
});
```

```ts
// apps/web/tests/setup.ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vite-plus/test";

afterEach(cleanup);
```

## Versions and compatibility

| Package                       | Version                              | Why it fits                                                                                                                                                                                                                | Source                                                                             |
| ----------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| vitest (bundled)              | 5.1.1                                | `vite-plus@1.8.0` pins `"vitest": "5.1.1"`. `vp test` resolves Vitest from vite-plus first.                                                                                                                                | `node_modules/vite-plus/package.json`; `node_modules/vite-plus/docs/guide/test.md` |
| `@testing-library/react`      | 16.3.3 (latest)                      | Peers: `react` / `react-dom` / `@types/react` / `@types/react-dom` `^18 \|\| ^19`, plus `@testing-library/dom ^10`. React 19.3 satisfies them.                                                                             | `npm view @testing-library/react peerDependencies`                                 |
| `@testing-library/dom`        | 10.4.2 (latest)                      | Required peer since RTL 16. It must be installed explicitly.                                                                                                                                                               | same                                                                               |
| `@testing-library/user-event` | 14.6.13 (latest)                     | Peer: `@testing-library/dom >=7.21.4`.                                                                                                                                                                                     | `npm view @testing-library/user-event peerDependencies`                            |
| `@testing-library/jest-dom`   | 8.0.0 (latest, published 2026-11-19) | Peers: `vitest >=5 <6` (optional) and `@testing-library/dom >=10 <11`. Use the `./vitest` export. The bundled vitest 5.1.1 is hoisted (`nodeLinker: hoisted`), and `pnpm install` printed no peer warnings **[verified]**. | `npm view @testing-library/jest-dom@8.0.0 exports peerDependencies`                |
| `happy-dom`                   | 21.0.4 (latest)                      | Vitest 5.1.1 declares `happy-dom: "*"` and `jsdom: "*"` as optional peers. Node `>=20`.                                                                                                                                    | `node_modules/vitest/package.json` peerDependencies; `npm view happy-dom engines`  |
| `jsdom` (not chosen)          | 31.0.1                               | Its engines field is `^22.22.2 \|\| ^24.15.0 \|\| >=26`, which is stricter than the repo's `"node": ">=22.18.0"`.                                                                                                          | `npm view jsdom engines`                                                           |

jest-dom is optional, but it is worth having: `toBeInTheDocument`, `toHaveAttribute` and similar matchers make assertions shorter. `vp check` resolved `toBeInTheDocument` on an `HTMLElement` and rejected a bogus matcher **[verified]**. That means the matcher types load from the TS setup file once `tests` is in the tsconfig `include`. This follows the Vite+ guidance: "load `@testing-library/jest-dom/vitest` in `compilerOptions.types` or import it from a TypeScript setup file that your `tsconfig.json` includes" (`node_modules/vite-plus/docs/guide/vitest-v5.md`, Review checklist). The same doc warns about a jest-dom type conflict, but it only applies when **browser-mode** declarations are also loaded. That does not apply here.

Note on `vite-plus/test/jsdom`: vite-plus exports this entry, but it only re-exports `vitest/jsdom` types (`node_modules/vite-plus/dist/test/jsdom.d.ts`). It does not bundle jsdom. Both jsdom and happy-dom must be installed separately.

## jsdom vs happy-dom: experiment results

The same test file was run under both environments [verified]. It rendered `Orbs` (which reads `matchMedia` through `useSyncExternalStore`) and filled in and submitted `NewGroupForm` inside `FairshareProvider` using `user-event`.

| Probe                                                          | jsdom 31.0.1                                                            | happy-dom 21.0.4              |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------- |
| `typeof window.matchMedia`                                     | `undefined`, so `Orbs` throws `TypeError: matchMedia is not a function` | `function`, so `Orbs` renders |
| `matchMedia("(prefers-color-scheme: dark)").matches`           | n/a                                                                     | `false` (light)               |
| `matchMedia("(prefers-reduced-transparency: reduce)").matches` | n/a                                                                     | `false`                       |
| `CSS.supports("backdrop-filter", "blur(1px)")`                 | `true`                                                                  | `true`                        |
| `import "../src/styles.css"`                                   | OK                                                                      | OK                            |
| `user-event` typing and clicking, `NewGroupForm` submit        | pass                                                                    | pass                          |
| File run duration                                              | ~650 ms                                                                 | ~320 ms                       |

## Stubs: what is actually needed

- **`matchMedia`**: no stub under happy-dom. Under jsdom you would need a `window.matchMedia` stub that returns `{ matches, addEventListener, removeEventListener }`. To test dark mode under happy-dom, override `window.matchMedia` with `vi.spyOn` or `vi.stubGlobal` inside that test.
- **`CSS.supports`**: no stub. Also, the app does not call it from JS. The no-backdrop fallback is a CSS `@supports` custom variant (`apps/web/src/styles.css:11`, `no-backdrop`), and reduced transparency is a CSS `@media` variant (`styles.css:10`). Neither runs in a DOM test. Both environments return `true` for `CSS.supports("backdrop-filter", ...)` anyway.
- **Tailwind CSS imports**: no stub. With Vitest's default `test.css` setting, plain (non-module) CSS files are not processed, and importing them yields an empty module. `import css from "../src/styles.css?inline"` gave `""`, and no `<style>` tags were injected [verified]. The `@tailwindcss/vite` plugin in the shared config caused no errors. Source: Vitest config reference, `css.include` (default `[]`), https://vitest.dev/config/#css. A side effect: tests cannot assert computed Tailwind styles. Assert class names or roles instead.
- **`localStorage`**: not needed if tests give `FairshareProvider` an in-memory `StorageAdapter` (`{ load: () => null, save: () => {} }`) instead of rendering `main.tsx`.

## Cleanup between tests (gotcha)

RTL registers automatic cleanup only when a global `afterEach` exists (`@testing-library/react` `dist/index.js`, guarded by `typeof afterEach === 'function'` and `RTL_SKIP_AUTO_CLEANUP`; see https://testing-library.com/docs/react-testing-library/api#cleanup). Vitest does not expose globals unless `test.globals: true` is set. Without cleanup, renders leak across tests: the second of two tests that each render one `<Button>` found **2** buttons [verified]. Fix it with `afterEach(cleanup)` in the setup file, as above. That is preferable to turning on `globals: true`, which would conflict with the repo's explicit `vite-plus/test` imports and with the `vite-plus/prefer-vite-plus-imports` lint rule.

## Where config goes and how `vp run -r test` finds it

- `vp test` reads the `test` block of the `vite.config.ts` in the directory it runs in. Vite+ advises against a separate `vitest.config.ts` (`node_modules/vite-plus/docs/guide/test.md`, Configuration; `docs/config/test.md`).
- Vitest 5 **no longer searches parent directories** for a config (`node_modules/vite-plus/docs/guide/vitest-v5.md`, "Run below a config directory"). So the root `vite.config.ts` (fmt, lint, staged, run) does not affect `apps/web` tests, and a root `test` block would not reach the app. Put the block in `apps/web/vite.config.ts`. That file already carries the React and Tailwind plugins, which `vp test` reuses.
- Per-workspace `test.projects` is **not needed**. `vp run -r test` runs each package's `test` **package.json script** in dependency order (`node_modules/vite-plus/docs/guide/run.md`, "Recursive (-r)"). Each script runs `vp test` in its own package directory with that package's config. In the experiment, `vp run -r test` ran `packages/core`, then `packages/theme`, then `apps/web`, and all passed: core 67, theme 50, web 4 [verified]. `packages/core` (no `vite.config.ts`) kept running in the default node environment, unaffected.
- `apps/web/package.json` currently has no `test` script, so today `vp run -r test` skips it. Adding `"test": "vp test"` is the switch that turns it on.

## Install notes

- `pnpm --filter @fairshare/web add -D ...` writes the versions into the root `pnpm-workspace.yaml` catalog because of `catalogMode: prefer`. pnpm rewrites the whole YAML file with single quotes, which then fails `vp check` formatting. Run `vp fmt pnpm-workspace.yaml` afterwards [verified].
- With `tests` added to `include`, `vp check` (lint + type-aware type check) passed on the test files [verified].
