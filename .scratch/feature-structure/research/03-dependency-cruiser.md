# Research 03: dependency-cruiser for platform and feature boundaries

Question: can one root `lint:boundaries` script use dependency-cruiser over this pnpm workspace (`nodeLinker: hoisted`, TS source consumed directly, no build) to enforce:

- forbidden platform modules per path: `apps/web` must not use `react-native*`/`expo*`, `apps/mobile` must not use `react-dom`, `packages/*` must use neither;
- feature isolation in core, web and mobile: `src/features/<a>/` must not import `src/features/<b>/` unless `b` is `shared`, and `features/shared` must not import any other feature;
- transitive detection through workspace packages (web → `@fairshare/core` → `react-native`)?

Answer: yes, with one catch. The repo's `typescript@7.0.2` cannot parse anything for dependency-cruiser, and the cruise passes without a word if you don't plan for that. Add `@swc/core` and set `parser: "swc"` (or move to TypeScript >=7.1 when it ships). Set `enhancedResolveOptions.exportsFields: ["exports"]` so workspace imports resolve to `packages/*/src/*.ts` and get followed. Leave out `combinedDependencies` and `tsConfig`, because they changed nothing here.

Everything below marked **verified** was run in this worktree on 2026-11-28 (Node v24.22.1, pnpm 10.28.0), using temporary files that were then removed.

## Version and Node requirement

| Item                         | Value                                  | Source                                                                          |
| ---------------------------- | -------------------------------------- | ------------------------------------------------------------------------------- |
| Latest dependency-cruiser    | `18.9.0` (published 2026-11-22)        | `npm view dependency-cruiser version time`                                      |
| Node engines                 | `^22 \|\| ^24 \|\| >=26`               | `npm view dependency-cruiser engines`; the repo's `engines.node >=22.18.0` fits |
| Supported `typescript` range | `>=2.0.0 <7.0.0 \|\| >=7.1.0 <8.0.0`   | `node_modules/dependency-cruiser/src/meta.cjs` line 14                          |
| `@swc/core` range            | `>=1.0.0 <2.0.0` (tested with 1.16.22) | `depcruise --info`                                                              |

Note: 18.9.0 was published six days before this research. If the repo has a minimum-release-age policy, pin `18.8.0` (2026-11-16) or older.

## The TypeScript 7.0 problem (verified)

The workspace catalog pins `typescript: ^7.0.2`, which the hoisted linker puts at `node_modules/typescript`. TS 7.0 is the native compiler. Its main export is only `lib/version.cjs` (`{ version, versionMajorMinor }`), and it has no `createSourceFile` or `transpileModule`. dependency-cruiser loads `typescript` from its own install location (`src/utl/typescript-facade.mjs`). For a major version of 7 or higher it tries `typescript/sync` and `typescript/ast` (the 7.1 API) and falls back to "not available". The `apps/mobile` copy of `typescript@6.0.3` in `apps/mobile/node_modules` is never seen.

What happens when you install dependency-cruiser alone:

```
$ pnpm exec depcruise --info
    x typescript             >=2.0.0 <7.0.0||>=7.1.0 <8.0.0 -
    x .ts
    x .tsx
$ pnpm exec depcruise apps packages
✔ no dependency violations found (2 modules, 1 dependencies cruised)
‼ missing-tsc-transpiler: ... => typescript@7.0 is not supported as its API lacks what dependency-cruiser needs.
exit=0
```

Every `.ts`/`.tsx` file is skipped, and the cruise still exits 0. **This is a silent false green.**

Three ways around it:

1. **`@swc/core` plus `parser: "swc"` (recommended, verified).** Add `@swc/core` as a root devDependency. `.ts`/`.tsx`/`.d.ts` become available, and the experiment found every violation. The upstream options reference says the `swc` value for `parser` is "deprecated and will be removed in a future version" ([options-reference.md#parser](https://github.com/sverweij/dependency-cruiser/blob/main/doc/options-reference.md#parser)), but 18.9.0 still honours it and prints no warning.
2. **No `parser` key, with `@swc/core` installed.** This found the same 19 violations, but it works by accident. `.ts` files are gathered because swc is installed (`extensionIsAvailable` in `src/extract/transpile/meta.mjs`). They are then handed untranspiled to the acorn path, because the `.ts` transpiler is `typescript` and that is unavailable (`src/extract/transpile/index.mjs`, `transpile()` returns the raw source). Type-only imports lose their `type-only` tag. Don't rely on this.
3. **TypeScript >=7.1 (verified in a scratch project with `typescript@7.1.0-beta`).** `depcruise --info` shows `✔ typescript ... typescript@7.1.0-beta`, and `--ts-pre-compilation-deps` picks up `import type`. 7.1 is only `beta`/`next` today (`latest` is 7.0.2). When the catalog moves to 7.1 stable, drop `@swc/core` and `parser`, and optionally use `parser: "tsc"` / `tsPreCompilationDeps: true`.

Don't set `tsPreCompilationDeps: true` while using swc. It requires tsc and keeps printing the `missing-tsc-transpiler` warning (`src/analyze/summarize/verify-environment.mjs`, `tscIsConsistent`). With `parser: "swc"`, type-only imports are still extracted and tagged `["npm-no-pkg","import","type-only"]` (verified), so a type-only `import type { ViewProps } from "react-native"` in web is still flagged.

## Workspace resolution: exports, combinedDependencies, tsConfig (verified)

How it resolves: with pnpm `hoisted`, workspace deps are symlinks in `apps/<app>/node_modules/@fairshare/{core,theme}` that point to `packages/*`. dependency-cruiser uses enhanced-resolve and follows symlinks to their real path (`preserveSymlinks` defaults to false), so a resolved workspace import lands on `packages/core/src/...`. That path is not under `node_modules`, so `doNotFollow` doesn't stop it and the cruise follows into core.

- **`enhancedResolveOptions.exportsFields: ["exports"]` is required.** Without it, `@fairshare/core`, `@fairshare/core/react`, `@fairshare/theme` and `@fairshare/theme/recipes` all come back `couldNotResolve` (dependency type `unknown`). Those packages have no `main` field and no root `index.*`, so the cruise **stops at the package boundary**. Cruising only `apps/web` gave 30 modules in that case. With `exportsFields: ["exports"]`, `@fairshare/core/react` resolves to `packages/core/src/react.tsx`, and cruising only `apps/web` reaches `packages/core/src/leak.ts → node_modules/react-native/index.js`. Upstream documents the option in [options-reference.md#exportsfields](https://github.com/sverweij/dependency-cruiser/blob/main/doc/options-reference.md#exportsfields). The `depcruise --init` template also turns it on (`src/cli/init-config/config-template.mjs` line 305).
- **`conditionNames`.** The exports maps here are plain strings, so any conditions work. Use `["import", "require", "node", "default"]`. If you add `"types"` (the init template does), npm packages resolve to typings. For example, `react-native` resolved to `node_modules/react-native/types_generated/index.d.ts`. The rules still fire, but the paths are less obvious, so leave `"types"` out.
- **`combinedDependencies` is not needed.** It only changes which `package.json` is used to classify a dependency (`npm` vs `npm-no-pkg`, per [options-reference.md#mono-repo-behaviour---combineddependencies](https://github.com/sverweij/dependency-cruiser/blob/main/doc/options-reference.md#mono-repo-behaviour---combineddependencies)). The run with it set to `true` and the run without it gave identical dependency types and 19 violations each. The rules below match on resolved paths, not dependency types. Workspace imports come out as `undetermined`, because the real path is outside `node_modules`.
- **`tsConfig` is not needed.** No tsconfig in the repo uses `paths`/`baseUrl`. With swc it isn't used for parsing either. Specifiers like `./leak.ts` (allowed by `allowImportingTsExtensions`) and extensionless `./types` both resolve.

### Is the transitive chain caught?

Yes, in two independent ways (verified):

- `packages-platform-agnostic` fires on the actual leak, `packages/core/src/leak.ts → node_modules/react-native/index.js`. It fires even when you cruise only `apps/web`, because core is reached through `exports`.
- A `reachable: true` rule from `^apps/web/src/` to the native paths reports **one violation per web module** that can reach react-native. In the experiment that was 6 existing web files plus the temp files, each with the full chain (`apps/web/src/App.tsx → Dashboard.tsx → ui.tsx → packages/core/src/index.ts → packages/core/src/leak.ts → node_modules/react-native/index.js`). Upstream semantics: [rules-reference.md#reachable](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md#reachable---detecting-dead-wood-and-transient-dependencies). It is noisy, and it duplicates what the direct rules already catch, because every module in the workspace is cruised. Keep it only if something not cruised could ever sit in the chain, such as a third-party package that depends on react-native. Those live under `node_modules`, so `doNotFollow` would hide them anyway. **Recommendation: leave the reachable rules out.** The three direct rules plus cruising `apps packages` cover the web → core → react-native case.

## Feature isolation with capture groups (verified)

From the [rules reference, 'group matching'](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md#group-matching): groups captured in `from.path` are available as `$1`, `$2`, … in `to.path` and `to.pathNot`.

One rule covers both requirements, in all three workspaces:

```js
{
  name: "feature-isolation",
  severity: "error",
  from: { path: "^((?:apps|packages)/[^/]+)/src/features/([^/]+)/" },
  to: {
    path: "^$1/src/features/",
    pathNot: ["^$1/src/features/$2/", "^$1/src/features/shared/"],
  },
}
```

- `$1` is the workspace (`packages/core`, `apps/web`, `apps/mobile`). The rule only bites inside one workspace. A web feature importing a core feature is cross-workspace and isn't flagged, which the platform rules govern instead.
- `$2` is the importing feature. Its own folder and `shared` are allowed.
- When `$2` is `shared`, both `pathNot` entries become `features/shared/`. So `shared` may import only itself, which covers "shared must not import any other feature" without a second rule.

Experiment fixtures in each workspace: `features/alpha/a.ts` imported `../beta/b.ts` and `../shared/s.ts`, `features/alpha/a2.ts` imported `./a.ts`, and `features/shared/s.ts` imported `../beta/b.ts`. Result: exactly two violations per workspace, `alpha/a.ts → beta/b.ts` and `shared/s.ts → beta/b.ts`. Neither `alpha → shared` nor `alpha → alpha` was flagged.

## Config shape (`.dependency-cruiser.cjs`)

Use `.cjs`: the root `package.json` has `"type": "module"`, and `module.exports` in a `.cjs` file is what dependency-cruiser auto-discovers. This is the configuration that was run, minus the two `reachable` rules that the previous section recommends leaving out:

```js
const NATIVE = "(^|/)node_modules/(react-native|@react-native|expo|@expo)";
const DOM = "(^|/)node_modules/react-dom/";

module.exports = {
  forbidden: [
    {
      name: "web-no-native",
      severity: "error",
      from: { path: "^apps/web/" },
      to: { path: NATIVE },
    },
    {
      name: "mobile-no-dom",
      severity: "error",
      from: { path: "^apps/mobile/" },
      to: { path: DOM },
    },
    {
      name: "packages-platform-agnostic",
      severity: "error",
      from: { path: "^packages/" },
      to: { path: [NATIVE, DOM] },
    },
    {
      name: "feature-isolation",
      severity: "error",
      from: { path: "^((?:apps|packages)/[^/]+)/src/features/([^/]+)/" },
      to: {
        path: "^$1/src/features/",
        pathNot: ["^$1/src/features/$2/", "^$1/src/features/shared/"],
      },
    },
  ],
  options: {
    doNotFollow: { path: "(^|/)node_modules/" },
    exclude: { path: "(^|/)(dist|\\.expo|coverage)/" },
    parser: "swc",
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
      extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json"],
    },
  },
};
```

Notes:

- `NATIVE` matches `react-native`, `react-native-svg`, `react-native-safe-area-context`, `@react-native/*`, `@react-native-async-storage/*`, `expo`, `expo-blur`, `expo-status-bar` and `@expo/*`. Rules match resolved paths. An import of a package that isn't installed resolves to nothing and is not matched. If that matters, add a `module`-based variant or a `couldNotResolve` rule.
- `from.path: "^apps/web/"` also covers `apps/web/vite.config.ts`. Narrow it to `^apps/web/src/` if build config should be exempt.
- `doNotFollow` on `node_modules` keeps the graph to workspace code (67 modules, 135 dependencies in the experiment) while npm modules still appear as leaf nodes, so path rules can match them.

## Root script and CLI

Root `package.json`:

```json
"devDependencies": {
  "@swc/core": "catalog:",
  "dependency-cruiser": "catalog:"
},
"scripts": {
  "lint:boundaries": "depcruise apps packages"
}
```

With `catalogMode: prefer`, `pnpm add -Dw dependency-cruiser @swc/core` writes both to the catalog: `dependency-cruiser: 18.9.0` and `'@swc/core': ^1.16.22`. Watch out: that command also reformats `pnpm-workspace.yaml` quotes from `"` to `'`.

- `depcruise apps packages` picks up `.dependency-cruiser.cjs` from the cwd automatically. Pass `--config .dependency-cruiser.cjs` to be explicit.
- The default output is the `err` reporter: one line per violation plus the chain for `reachable` rules. Exit code = number of `error` violations (it was `exit=17` in one run), so CI fails on any error. Add `-T err-long` to print the rule comments.
- Run time was 0.32 s wall clock for the whole workspace.
- Optional for CI hygiene: wire it into `ready` (`vp check && pnpm lint:boundaries && ...`).

## Experiment log (all reverted)

1. `git switch -c research/dependency-cruiser`, then `pnpm add -Dw dependency-cruiser@18.9.0`. A first `pnpm install` had raced and left the workspace symlinks missing, so I ran `pnpm install` again to restore `apps/*/node_modules/@fairshare`.
2. Temporary fixtures:
   - `{packages/core,apps/web,apps/mobile}/src/features/{alpha,beta,shared}/*.ts`
   - `apps/web/src/features/alpha/native.ts` (`import { View } from "react-native"`)
   - `apps/web/src/features/beta/typeonly.ts` (`import type { ViewProps } from "react-native"`)
   - `apps/mobile/src/features/alpha/dom.ts` (`react-dom/client`)
   - `packages/core/src/leak.ts` (`react-native`), plus `export * from "./leak.ts";` appended to `packages/core/src/index.ts`.
3. Runs:
   - With only TS 7.0.2: 2 modules, 0 violations, exit 0 (false green).
   - With `@swc/core`: 66–67 modules and all expected violations. These were `web-no-native` ×2 (incl. type-only), `mobile-no-dom` ×1, `packages-platform-agnostic` ×1, `feature-isolation` ×6, and the `reachable` rules ×9.
   - Without `exportsFields`: workspace imports unresolved, chain not followed.
   - With `combinedDependencies: true`: no difference.
   - In a scratchpad project, `typescript@7.1.0-beta` parses `.ts` natively.
4. Reverted with `git checkout -- package.json pnpm-lock.yaml pnpm-workspace.yaml packages/core/src/index.ts`, removed all fixtures and the config, then ran `pnpm install` to prune. The only change committed on this branch is this file.

## Sources

- npm registry metadata: `npm view dependency-cruiser version engines dependencies time`; `npm view typescript dist-tags`.
- dependency-cruiser 18.9.0 package source:
  - `src/meta.cjs` (supported transpiler ranges)
  - `src/utl/typescript-facade.mjs` (TS <7 vs >=7.1 handling)
  - `src/extract/transpile/meta.mjs` and `src/extract/transpile/index.mjs` (extension availability, transpile fallback)
  - `src/extract/extract-dependencies.mjs` and `src/extract/swc/extract.mjs` (parser selection)
  - `src/analyze/summarize/verify-environment.mjs` (`missing-tsc-transpiler`)
  - `types/options.d.mts` (`enhancedResolveOptions`, `combinedDependencies`, `parser`)
  - `src/cli/init-config/config-template.mjs`
- Upstream docs (main branch, fetched via `gh api repos/sverweij/dependency-cruiser/contents/doc/...`):
  - [rules-reference.md](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md) ('group matching', `reachable`)
  - [options-reference.md](https://github.com/sverweij/dependency-cruiser/blob/main/doc/options-reference.md) (`parser`, `exportsFields`, `conditionNames`, `combinedDependencies`)
- TypeScript 7.0.2 `package.json` `exports` (`"." → ./lib/version.cjs`, API only under `./unstable/sync`), from the installed package.
