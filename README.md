<div align="center">

<img src="docs/assets/banner.svg" alt="Tsepi: the coin-and-pocket logo next to the name and the tagline 'Split shared expenses. No ads, no paywall.'" width="100%" />

# Tsepi

A no-ads, no-paywall app for splitting shared expenses, on the web and on your phone.

</div>

---

## Overview

One pnpm monorepo, two layers: **apps** that run on a platform and **packages** that both apps share. Both apps
use the same domain logic, state, form logic, UI copy, colour palette (light + dark) and styling classes; only
rendering and storage differ.

<img src="docs/assets/overview.svg" alt="Tsepi monorepo layers. Two apps, web (React 19, Vite+, Tailwind v4, localStorage) and mobile (React Native, Expo, Uniwind, AsyncStorage), each import all three packages: core (money, split, the Zustand store and React hooks, on zod and zustand), i18n (UI copy in English and Greek, on i18next) and theme (palette tokens, class recipes and the generated theme.css, on tailwind-variants). Packages never import each other or an app, and apps never import each other." width="100%" />

| Layer   | Workspace                       | What it does                                                                                                                                                      |
| ------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App     | `@tsepi/web` (`apps/web`)       | Browser app: React 19 + **Vite+** (`vp dev` / `vp build`), Tailwind v4. Saves groups to `localStorage`.                                                           |
| App     | `@tsepi/mobile` (`apps/mobile`) | iOS and Android app: React Native 0.88 + **Expo SDK 58** (Metro, Hermes), Tailwind classes through Uniwind. Saves groups to `AsyncStorage`.                       |
| Package | `@tsepi/core`                   | Pure TypeScript domain: types, money, splitting, settle-up, the Zustand store and the React provider and hooks (`@tsepi/core/react`). No platform code, no words. |
| Package | `@tsepi/i18n`                   | Every string the apps show, in English and Greek, plus the i18next setup and `I18nProvider`. Words only.                                                          |
| Package | `@tsepi/theme`                  | The look: palette tokens (light + dark), swatches, radius, type scale, the logo (`brand.ts`), class recipes and the generated Tailwind `theme.css`.               |

Imports only point down: apps use packages, packages never use an app or each other, and the apps never import each
other. `pnpm lint:boundaries` enforces it.

The banner and this diagram are generated from the theme tokens and the logo in `brand.ts`: redraw them with
`pnpm docs:assets` after changing either (`pnpm ready` fails if they're stale).

## Quick start

```bash
# one-time: install the Vite+ CLI (optional; `pnpm exec vp` works too)
curl -fsSL https://vite.plus | bash

nvm use               # Node 24.22.3 from .nvmrc (engines: ^24.22.3)
pnpm install          # pnpm 10.28 is auto-downloaded via devEngines if needed

pnpm dev:web          # http://localhost:5173
pnpm dev:mobile       # Expo dev server → scan the QR code with Expo Go, or press i / a
pnpm ready            # format + lint, typecheck, file-size check, boundaries, tests, both builds (cached)
```

## Features

- **Groups** with a custom name, currency and members (add/remove; a member with expenses can't be removed)
- **Expenses**: description, amount, who paid, who it's split between
- **Totals**: group total, and per person: paid, share, and net balance ("gets back" / "owes")
- **Categories (opt-in per group)**: dropdown with Food, Supermarket, Gas and _Other…_, which shows a text field. Custom
  categories are remembered for the group, and there's a per-category breakdown
- **Smart split**: equal split by default among everyone (toggle people off per expense). Leftover cents are assigned
  deterministically so shares always add up to the exact total
- **Settle up**: net balances are collapsed into a short list of "X pays Y" transfers, and "Mark as paid" records one
- **Overview**: your net across groups, recent activity and everything you still have to settle
- Data is stored locally (`localStorage` on web, `AsyncStorage` on mobile)

Domain terms (member, "me", share, net, transfer…) are defined in [`GLOSSARY.md`](GLOSSARY.md). Decisions with a
lasting trade-off are recorded in [`docs/adr/`](docs/adr/).

## Web deploy and privacy policy

The web app is deployed on Vercel at `https://tsepi.vercel.app`. The root `vercel.json` holds the whole setup:

- **Build:** installs the workspace with pnpm 10.28 (through corepack), builds only `@tsepi/web`, serves `apps/web/dist`.
  `--filter` would not trim the install: with `nodeLinker: hoisted`, pnpm installs the whole lockfile anyway.
- **Skipped deploys:** `ignoreCommand` skips a deploy when the last commit touched nothing the web build reads.
- **Headers:** a strict Content-Security-Policy (same-origin only) and the usual hardening headers. `vp preview` serves
  the same headers, read from `vercel.json`, so `pnpm e2e:web` runs under the production CSP. A new third-party
  script, style or request needs a CSP change.

The privacy policy is its own page, `apps/web/privacy/index.html`, served at `/privacy` (Vercel's `cleanUrls`; a
small Vite plugin does the same in dev and preview). It picks English or Greek from `?lang=`, then the browser. Its
copy is in `@tsepi/i18n` under `privacy.*`. The developer name, contact email, "Last updated" date and section order
are `privacyPolicy` in `@tsepi/core`, so web and mobile show the same policy. **When the policy text changes, update
`lastUpdated`.**

Mobile shows the policy inside the app: in the device-storage sheet ("Privacy policy" swaps the sheet to the policy)
and in a sheet from the first-run language screen. The store listings link to `https://tsepi.vercel.app/privacy`;
moving to another domain means updating both listings.

## Architecture

```
tsepi/
├── vite.config.ts                # Vite+ root: lint (oxlint, type-aware), fmt (oxfmt), staged hook, task cache
├── .dependency-cruiser.cjs       # boundary rules (pnpm lint:boundaries)
├── pnpm-workspace.yaml           # workspaces + version catalog (one React version everywhere)
├── packages/
│   ├── core/                     # @tsepi/core — pure TS, no platform code
│   │   └── src/
│   │       ├── index.ts          #   public entry "@tsepi/core": types, money, split, store, overview…
│   │       ├── react.ts          #   public entry "@tsepi/core/react": provider and hooks (re-export only)
│   │       └── features/
│   │           ├── shared/       #   types.ts, utils/{money,balanceWord,expense,group,split,store,tsepiStore,context}, TsepiProvider, useTsepi
│   │           │   └── utils/
│   │           │       ├── money.ts
│   │           │       └── money.test.ts   # colocated test, beside the file it covers
│   │           ├── overview/     #   utils/summarizeOverview, hooks/useOverview
│   │           └── group/        #   utils/categoryEmoji, hooks/{useGroup,useExpenseForm,useNewGroupForm,useMemberForm}
│   └── theme/                    # @tsepi/theme — the look of both apps
│       ├── src/tokens.ts         #   palettes, swatches, radius, font sizes, blur, orbs (source of truth)
│       ├── src/recipes.ts        #   "@tsepi/theme/recipes": shared class recipes (tailwind-variants)
│       ├── theme.css             #   GENERATED Tailwind v4 theme (pnpm --filter @tsepi/theme gen)
│       └── tests/                #   theme.css freshness + contrast
└── apps/
    ├── web/                      # React DOM + Tailwind v4
    │   └── src/
    │       ├── main.tsx          #   Vite entry, localStorage adapter
    │       ├── styles.css
    │       ├── app/              #   App.tsx (router switch) + components/{SideNav,NavLink,BrandMark,Orbs}
    │       ├── features/
    │       │   ├── shared/       #   components/ (Glass, Money, Button…), hooks/useColorScheme, utils/routes
    │       │   ├── home/         #   index.ts, page/{HomePage,NewGroupPage}, components/, utils/
    │       │   └── group/        #   index.ts, page/GroupPage, components/, utils/reveal
    │       └── test/             #   test-only: setup.ts, renderWithTsepi.tsx
    └── mobile/                   # React Native + Uniwind (Tailwind v4 classes on RN)
        ├── index.ts              #   Expo entry
        └── src/
            ├── global.css, css.d.ts, uniwind-types.d.ts (generated)
            ├── app/              #   App.tsx (AsyncStorage adapter, tab state) + components/{TabBar,Orbs}
            └── features/
                ├── shared/       #   types.ts, components/ (Glass, Sheet, TabPage, rows…), hooks/, utils/rowClass
                ├── home/         #   index.ts, page/HomePage, components/NewGroupForm
                ├── group/        #   index.ts, page/GroupPage, components/{People,AddExpense}
                ├── activity/     #   index.ts, page/ActivityPage
                └── settle-up/    #   index.ts, page/SettleUpPage
```

Every workspace follows the same shape:

- `src/features/<feature>/{components,hooks,utils,page}/`, with a subfolder only when the feature needs it. One
  component per PascalCase file. A `types.ts` may sit at a feature root.
- Features are screen-shaped and share names across apps (`home`, `group`, plus mobile's `activity` and
  `settle-up`). A feature can be missing on one platform but is never renamed.
- `features/shared/` holds whatever more than one feature uses. It has no `index.ts`; import files by path.
- Each other feature has an `index.ts` that exports only what `app/` mounts: its page(s), named `<Feature>Page`, and
  their prop types.
- `src/app/` is the app shell: the root component and the chrome around pages (navigation, background).
- Tests sit beside the file they cover as `X.test.ts(x)` and import that neighbour file directly.

### Imports

Imports that leave a feature use the **subpath aliases** in each workspace's `package.json` `imports` field:

| Alias                   | Points to                                          |
| ----------------------- | -------------------------------------------------- |
| `#shared/components/X`  | `src/features/shared/components/X.tsx`             |
| `#shared/hooks/X`       | `src/features/shared/hooks/X.ts`                   |
| `#shared/utils/X`       | `src/features/shared/utils/X.ts`                   |
| `#shared/types`         | `src/features/shared/types.ts` (core, mobile)      |
| `#features/<name>`      | `src/features/<name>/index.ts` (apps, from `app/`) |
| `#test/renderWithTsepi` | `src/test/renderWithTsepi.tsx` (web tests only)    |

Relative imports are only for files inside the same feature. oxlint's `no-restricted-imports` rejects `../../`,
`../features/` and `../test/`.

Each alias target carries its file extension (`*.tsx` for components, `*.ts` for hooks and utils) because TypeScript
doesn't add an extension to an `imports` target. Subpath imports resolve against the nearest `package.json`, so
core's `#shared/…` and an app's `#shared/…` never collide, even though the apps compile core from source.

### How reuse works

```
        @tsepi/theme: tokens.ts → theme.css + recipes.ts
                   │                          │
        Tailwind v4 (Vite)             Uniwind (Metro)
                   │                          │
 @tsepi/core ──┼── logic, reducer, hooks ──┼──
                   ▼            ▼
               apps/web     apps/mobile
           (<div>, <select>) (<View>, <Dropdown>)
```

- **State.** One pure `reducer` holds the domain rules. `<TsepiProvider>` wraps it in a Zustand store (one per
  provider) that saves through `persist`. Components read with `useTsepi(selector)` and change state with
  `useTsepiActions()`; `useHydrated()` is true once saved data has loaded. See ADR 0006.
- **Shared core, thin renderers.** Everything except the rendering layer is shared. The only platform-specific piece
  of state is the `StorageAdapter` passed to `<TsepiProvider>`.
- **Forms live in core.** Each form is a core hook (`useNewGroupForm()`, `useMemberForm(group)`,
  `useExpenseForm(group)`) that holds its state, zod validation and submit, so each app only maps it to its own
  inputs. Every one returns the `FormState` contract:
  - `fields` to render and `set` to wire inputs to
  - `error`: the first validation message, or null. A field left empty shows no error yet; only `canSubmit` is false
  - `canSubmit` to disable the submit button
  - `submit()` commits, resets the form and returns the result (the new group id, or `true`), or null when invalid

  A hook may add extras next to these, such as `currencyOptions` or the `perPersonCents` preview.

- **One theme source** for both platforms: `packages/theme/src/tokens.ts`.
- **Navigation.** Web uses hash routes (`#/`, `#/new`, `#/group/<id>`, `#/group/<id>/add|settle`), so pages are real
  links and the browser's Back button works. Mobile has no router: `app/App.tsx` keeps the active tab and an open
  group in state, and Android's back button closes the group.
- **Boundaries** (checked by `pnpm lint:boundaries`):
  - a feature imports only itself and `shared`, and `shared` imports no feature
  - no feature imports `app/`
  - `app/` imports a feature only through its `index.ts`, and `shared` by deep path
  - on web, only test files may import `src/test/`
  - web can't import React Native, Expo, Uniwind or `lucide-react-native`; mobile can't import `react-dom` or
    `lucide-react`
  - core may use no npm package but `react`, `zod` and `zustand`, and neither core nor theme may import the other or an app

Shared packages are **consumed as TypeScript source** (`"exports": "./src/index.ts"`): no build step, no watch mode.
Vite and Metro both compile them directly, so a change in `packages/core` hot-reloads into both apps.

**Next step for more reuse:** UI components themselves could be shared by having the web app render React Native
primitives through `react-native-web` (alias `react-native` → `react-native-web` in `apps/web/vite.config.ts`). It
wasn't done here so the web app stays plain React DOM, which is lighter and easier to style, and so the two rendering
models are easy to compare.

## Vite+ in this repo

- `vp check`: oxfmt + oxlint (type-aware rules), configured once in the root `vite.config.ts`. It skips the full type
  check (`typeCheck: false`) to stay fast; `pnpm typecheck` (`vp lint --type-aware --type-check`) runs it in
  `pnpm ready`.
- `scripts/check-file-tokens.js`: fails on any file over ~6k tokens (about 24k characters), so files stay reviewable.
  Lockfiles, `.d.ts`, generated CSS and images are in its `IGNORED` list.
- The staged hook runs `vp check --fix` and the file-token check on staged files.
- `vp test`: Vitest, imported from `vite-plus/test`
- `vp dev` / `vp build`: the web app (Vite + Rolldown)
- `vp run -r <task>`: runs a script in every workspace in dependency order, with caching. Run `pnpm build` twice and
  the second run is a cache hit
- The mobile `build` script is `expo export`, so `vp run -r build` builds web **and** native JS bundles

Expo isn't a Vite app, so Vite+ handles lint, format, tests and task orchestration for it, while Expo CLI / Metro
does the bundling.

### Tests

```bash
pnpm test                                   # every workspace (vp run -r test)
cd packages/core && pnpm exec vp test       # one workspace; also apps/web, packages/theme
pnpm exec vp test src/features/home         # inside a workspace: only matching files
```

Core and theme tests run in Node, except core's `*.test.tsx` hook tests, which run in `happy-dom` (the two projects
in `packages/core/vite.config.ts`). Web tests run in `happy-dom` with Testing Library; `renderWithTsepi` (in
`apps/web/src/test/`) wraps a page in a real `TsepiProvider` with in-memory storage and seeds it by running real
actions through the reducer. Mobile has no component tests yet.

### Boundaries: `pnpm lint:boundaries`

`depcruise apps packages` with `.dependency-cruiser.cjs`. It runs in `pnpm ready`, not in the staged hook. It checks
the rules listed under How reuse works: platform module bans per workspace, feature isolation, the `app/` rules and
the web test zone.

dependency-cruiser parses with **swc** (`@swc/core`, a root devDependency at an exact version). That is needed
until TypeScript 7.1: with TypeScript 7.0, dependency-cruiser's own parser reads nothing and the run passes with zero
dependencies. Three `required` rules guard against that silent green: each entry file (`apps/web/src/main.tsx`,
`apps/mobile/index.ts`, `packages/core/src/index.ts`) must be seen importing its first module, so a cruise that
parsed nothing fails loudly.

### Banned globals

`no-restricted-globals` (via `lint.overrides` in the root `vite.config.ts`) bans DOM-only globals in mobile and core:
`window`, `document`, `localStorage`, `location`, `matchMedia`, the observers, `alert`, `crypto` and more. Core also
can't use `navigator` or `__DEV__`, because it has to run in Node, web and React Native. Each entry has a message,
such as `crypto`'s: `crypto.randomUUID` isn't guaranteed on Hermes, and a simple id is enough for local data. Web
bans none.

### Comment policy

Code carries no comments. oxlint's local `tsepi/no-comments` rule reports every comment except these bare
directives (no trailing reason):

- `oxlint-disable`, `oxlint-disable-next-line`, `oxlint-disable-line`, `oxlint-enable`
- `@ts-expect-error`
- `/// <reference … />`

`eslint-*`, `@ts-ignore`, `@ts-nocheck` and JSDoc are reported too. Knowledge that a name or a test can't carry goes
into this README, a term in [`GLOSSARY.md`](GLOSSARY.md), or an ADR in [`docs/adr/`](docs/adr/). CSS isn't linted
but follows the same policy; the generated header in `theme.css` stays.

## Platform notes

How a React Native build works, in short:

1. **Metro** (React Native's bundler) bundles `apps/mobile/index.ts` and everything it imports, including
   `packages/*`, into one JS bundle. `metro.config.js` uses `expo/metro-config`, which (Expo SDK 52+) detects the pnpm
   workspace automatically: it watches the repo root and resolves from both `node_modules` folders.
2. The bundle is compiled to **Hermes bytecode** (`.hbc`). Run `pnpm --filter @tsepi/mobile build` and look in
   `apps/mobile/dist/_expo/static/js/{ios,android}/`.
3. That bytecode runs inside a native shell app:
   - **Expo Go** (dev): a prebuilt shell from the App Store / Play Store. It already contains every native module in
     the Expo SDK, so you only ship JS. Good enough as long as you don't need custom native code.
   - **Development build / production** (`npx expo prebuild` → generates `ios/` + `android/`, or
     `eas build` in the cloud): compiles your own native binary with exactly the native modules you depend on
     (here: AsyncStorage, safe-area-context). Use this once you add a library that Expo Go doesn't include.
4. **OTA updates** (`eas update`) replace step 1–2 output on installed apps without a store release, as long as the
   native layer (step 3) hasn't changed.

Gotchas this code works around:

- **One `Sheet` per screen on iOS.** iOS can't present a second `Modal` while the first is still dismissing, so a
  screen has one sheet and switches its content with state. That content state is kept apart from the open flag so
  the sheet keeps its content while it slides away.
- **Android glass is solid by default.** Android has no Reduce transparency setting, and blur there is costly and
  uneven.
- **No CSS blur in RN**, so the orbs are SVG radial gradients (`react-native-svg`).
- **No `<select>` in RN**, so mobile has a small inline `Dropdown`.
- **Third-party components need `withUniwind`** to accept `className` (e.g. `SafeAreaView`).
- **Uniwind must be the outermost Metro wrapper** in `metro.config.js`. It compiles `src/global.css` (Tailwind v4 +
  the shared theme) into RN styles.
- **The `light` variant.** The theme switches palettes with `light`/`dark` variants. Uniwind defines `light` on
  mobile; `apps/web/src/styles.css` defines it for web from `prefers-color-scheme`.
- Both `styles.css` and `global.css` add `@source` for `packages/theme/src`, so Tailwind sees the recipe classes that
  live outside the app.

Why `nodeLinker: hoisted` in `pnpm-workspace.yaml`? React Native tooling (autolinking, Gradle, CocoaPods) still
assumes a flat `node_modules`. Hoisting avoids a class of "module not found" / duplicate-React issues, and Vite
doesn't care either way.

### App icon and splash

The logo (`Mark`: a coin dropping into a stitched pocket) is defined once in `packages/theme/src/brand.ts`: geometry
in a 100×100 box plus four palettes (`brand`, `dark`, `light`, `mono`). Everything else comes from it:

- **Icons and splash image**: `pnpm --filter @tsepi/mobile icons` renders `apps/mobile/assets/*.png` with resvg.
  Re-run it after changing `brand.ts` and commit the PNGs.
  - `icon.png` / `icon-dark.png` / `icon-tinted.png`: iOS, square and opaque (iOS applies the corner mask).
  - `adaptive-icon.png`: Android foreground at 0.66 scale so the glyph stays inside the 66 dp safe zone of the 108 dp
    layer. The background layer is `#C2410C`, set in `app.json`.
  - `monochrome.png`: Android 13 themed icon. Only alpha is used, so the halo and stitching are cut out (`knockout`).
  - `splash-icon.png`: white knockout glyph for the native splash.
- **Native splash**: the `expo-splash-screen` plugin in `app.json` shows a brand-orange screen with the mark at 168 pt.
  A native splash can only be a colour plus one image, so there is no wordmark and no blur. `index.ts` keeps it up
  and `HideSplashWhenHydrated` hides it once saved groups have loaded, or after 3 s at the latest.
- **Web favicon**: `pnpm --filter @tsepi/web icons` writes `apps/web/public/favicon.svg`; a test fails if it drifts
  from `brand.ts`.
- **In-app**: `#shared/components/Mark` (web: SVG, mobile: `react-native-svg`) draws the same geometry and is the logo
  in the web sidebar and the mobile Home header, drawn as vector (inline SVG / `react-native-svg`) rather than PNGs
  so it stays sharp at every density and follows the colour scheme (brand in light, dark in dark). It always draws
  the stitching so it matches the app icon; only the 32 px favicon drops it (`stitch: false`).

**Expo Go shows its own icon and splash**, so check these in a development build (`npx expo run:ios` /
`run:android`).

Useful commands:

```bash
pnpm --filter @tsepi/mobile doctor           # expo-doctor: checks SDK version alignment
cd apps/mobile && npx expo install <pkg>         # installs the SDK-compatible version of a native lib
cd apps/mobile && npx expo run:ios               # local native build (needs Xcode)
cd apps/mobile && pnpm exec expo run:ios --configuration Release --device  # Release build on a connected iPhone (pick it from the list)
```

## Future Ideas

- A **Groups** tab on mobile, once there is a group list screen (the home carousel covers it for now)
- **Search** and a **profile**: the home screen leaves room for both buttons
- Uneven splits (exact amounts / percentages / shares), with the reducer already validating split members
- Sync across devices (Supabase or a tiny API) by replacing `StorageAdapter`
- expo-router once the mobile app needs more screens than state navigation handles well
