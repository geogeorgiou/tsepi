# Fairshare

A no-ads, no-paywall Splitwise alternative. One monorepo, two apps:

| App    | Stack                                               | Where         |
| ------ | --------------------------------------------------- | ------------- |
| Web    | React 19 + **Vite+** (`vp dev` / `vp build`)        | `apps/web`    |
| Mobile | React Native 0.88 + **Expo SDK 58** (Metro, Hermes) | `apps/mobile` |

Both use the same domain logic, state, form logic, colour palette (light + dark) and styling classes.

## Quick start

```bash
# one-time: install the Vite+ CLI (optional; `pnpm exec vp` works too)
curl -fsSL https://vite.plus | bash

pnpm install          # pnpm 10.28 is auto-downloaded via devEngines if needed

pnpm dev:web          # http://localhost:5173
pnpm dev:mobile       # Expo dev server → scan the QR code with Expo Go, or press i / a
pnpm ready            # format + lint, typecheck, file-size check, boundaries, tests, both builds (cached)
```

## What's in it (MVP)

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

## Layout

```
fairshare/
├── vite.config.ts                # Vite+ root: lint (oxlint, type-aware), fmt (oxfmt), staged hook, task cache
├── .dependency-cruiser.cjs       # boundary rules (pnpm lint:boundaries)
├── pnpm-workspace.yaml           # workspaces + version catalog (one React version everywhere)
├── packages/
│   ├── core/                     # @fairshare/core — pure TS, no platform code
│   │   └── src/
│   │       ├── index.ts          #   public entry "@fairshare/core": types, money, split, store, overview…
│   │       ├── react.ts          #   public entry "@fairshare/core/react": provider and hooks (re-export only)
│   │       └── features/
│   │           ├── shared/       #   types.ts, utils/{money,balanceWord,split,store,fairshareStore,context}, FairshareProvider, useFairshare
│   │           │   └── utils/
│   │           │       ├── money.ts
│   │           │       └── money.test.ts   # colocated test, beside the file it covers
│   │           ├── overview/     #   utils/summarizeOverview, hooks/useOverview
│   │           └── group/        #   utils/categoryEmoji, hooks/{useGroup,useExpenseForm}
│   └── theme/                    # @fairshare/theme — the look of both apps
│       ├── src/tokens.ts         #   palettes, swatches, radius, font sizes, blur, orbs (source of truth)
│       ├── src/recipes.ts        #   "@fairshare/theme/recipes": shared class recipes (tailwind-variants)
│       ├── theme.css             #   GENERATED Tailwind v4 theme (pnpm --filter @fairshare/theme gen)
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
    │       └── test/             #   test-only: setup.ts, renderWithFairshare.tsx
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

| Alias                       | Points to                                           |
| --------------------------- | --------------------------------------------------- |
| `#shared/components/X`      | `src/features/shared/components/X.tsx`              |
| `#shared/hooks/X`           | `src/features/shared/hooks/X.ts`                    |
| `#shared/utils/X`           | `src/features/shared/utils/X.ts`                    |
| `#shared/types`             | `src/features/shared/types.ts` (core, mobile)       |
| `#features/<name>`          | `src/features/<name>/index.ts` (apps, from `app/`)  |
| `#test/renderWithFairshare` | `src/test/renderWithFairshare.tsx` (web tests only) |

Relative imports are only for files inside the same feature. oxlint's `no-restricted-imports` rejects `../../`,
`../features/` and `../test/`.

Each alias target carries its file extension (`*.tsx` for components, `*.ts` for hooks and utils) because TypeScript
doesn't add an extension to an `imports` target. Subpath imports resolve against the nearest `package.json`, so
core's `#shared/…` and an app's `#shared/…` never collide, even though the apps compile core from source.

### How reuse works

```
        @fairshare/theme: tokens.ts → theme.css + recipes.ts
                   │                          │
        Tailwind v4 (Vite)             Uniwind (Metro)
                   │                          │
 @fairshare/core ──┼── logic, reducer, hooks ──┼──
                   ▼            ▼
               apps/web     apps/mobile
           (<div>, <select>) (<View>, <Dropdown>)
```

- **State.** One pure `reducer` holds the domain rules. `<FairshareProvider>` wraps it in a Zustand store (one per
  provider) that saves through `persist`. Components read with `useFairshare(selector)` and change state with
  `useFairshareActions()`; `useHydrated()` is true once saved data has loaded. See ADR 0006.
- **Shared core, thin renderers.** Everything except the rendering layer is shared. `useExpenseForm(group)` holds the
  whole add-expense form (state, validation, the "≈ €12.34 each" preview, submit), so each app only maps it to its
  own inputs. The only platform-specific piece of state is the `StorageAdapter` passed to `<FairshareProvider>`.
- **One theme source** for both platforms: `packages/theme/src/tokens.ts` (see Styling).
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

### Styling

Both apps style with the same Tailwind class names, from one theme:

- **Tokens** live in `packages/theme/src/tokens.ts`. Colours are semantic (`canvas`, `surface`, `fg`, `fg-muted`,
  `primary`, `on-primary`, `positive`, `negative`…) and have a light and a dark value. Tailwind's default colours,
  radii, font sizes and blurs are removed, so only the shared ones exist (`bg-blue-500` doesn't compile). Spacing is
  Tailwind's default 4px scale.
- **Dark mode** follows the system setting on both platforms. The colour variables swap, so components don't need
  `dark:` classes.
- **Recipes** (`@fairshare/theme/recipes`) are `tailwind-variants` definitions such as `button({ intent: "primary" })`.
  Both apps use the same class strings.
- **Glass** is the surface for panels and cards: a translucent `bg-glass` fill, a 1 px `border-glass-border`
  hairline and a backdrop blur, over soft blurred circles of colour (`Orbs`). Tokens: `glass`, `glassStrong`
  (tab bar, floating buttons, no-blur fallback), `glassBorder`, `glassDivider`, `positiveSoft`, `navActive`, `scrim`
  (behind dialogs and sheets), `blur` (`backdrop-blur-md|lg|xl` on web, `BlurView` intensity on mobile),
  `radius.xl|2xl`, `fontSize.3xl|4xl` (hero balances) and `orbs` (per scheme). The rules:
  - Use each app's `Glass` component (`features/shared/components/Glass.tsx`), never the `glassCard` recipe alone:
    `Glass` adds the blur and the fallbacks.
  - **Fallbacks.** Reduced transparency (OS setting) gives a solid `surface` + `border` and no orbs. Android is solid
    by default. Browsers without `backdrop-filter` get the `glassStrong` fill. On web, `styles.css` defines the
    `reduce-transparency` and `no-backdrop` variants that `Glass` uses.
  - **Never put glass inside glass.** An inner `Glass` renders plain, so blurs don't stack. That's also why the web
    `PillButton` uses a flat fill: it often sits on glass.
- **Money** in the glass UI goes through `Money` (from `formatCentsParts` / `formatMoney` in core): `62.40 €`,
  `+62.40 €`, `−38.50 €`, `+$3.00` with a true minus and tabular digits. Next to a signed balance, show the word from
  `balanceWord` (`get back`, `owes`…), not colour alone.
- **Runtime colours** (member and category swatches) are inline styles from `swatchFor()` and `swatchAt()`. RN
  colour props use Uniwind's `*ColorClassName` props, e.g. `placeholderTextColorClassName="accent-fg-muted"`.

#### Tokens and recipes

- `tokens.ts` is the single source. `scripts/generate-css.ts` turns it into `theme.css`, which is committed and which
  Tailwind (web) and Uniwind (mobile) both import. After editing tokens run `pnpm --filter @fairshare/theme gen`. A
  test fails if `theme.css` is stale.
- Text contrast is checked by that test for both palettes (WCAG). Text on glass is checked against `glass`
  composited over `canvas`, as the screen shows it.
- Every swatch keeps white text at ≥ 4.5:1 and stays visible on both canvases.
- Font sizes use T-shirt names (`text-xs … text-4xl`) so class merging recognises them as sizes.
- `swatchAt(i)` picks a colour by position. Use it for ordered lists, such as a group's categories, so neighbours
  never clash. `swatchFor(name)` gives a stable colour for a string.
- Orb geometry is drawn for a ~390px phone: `x` is a fraction of the container width, `y`, `size` and `blur` are px.
  The web scales them up.
- Recipe rules:
  - Only classes Uniwind supports on React Native: no grid, hover, cursor or other web-only utilities. Web adds those
    at the call site, e.g. `cn(button(), "cursor-pointer")`.
  - Say `flex` explicitly when a layout matters: RN views are flex by default, divs are not.
  - Slots exist because RN can't style text through a container. The web applies `root` and `label` to one element,
    mobile puts `label` on the inner `<Text>`.

#### Design artboards → pages

The look comes from the glass design canvas (see `docs/specs/glass-ui.md`). Its artboards map to pages:

- `WebHome` → web `features/home/page/HomePage.tsx`
- `Main` → mobile `features/home/page/HomePage.tsx`
- `Group` → `features/group/page/GroupPage.tsx` on both apps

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
in `packages/core/vite.config.ts`). Web tests run in `happy-dom` with Testing Library; `renderWithFairshare` (in
`apps/web/src/test/`) wraps a page in a real `FairshareProvider` with in-memory storage and seeds it by running real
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

Code carries no comments. oxlint's local `fairshare/no-comments` rule reports every comment except these bare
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
2. The bundle is compiled to **Hermes bytecode** (`.hbc`). Run `pnpm --filter @fairshare/mobile build` and look in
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

Useful commands:

```bash
pnpm --filter @fairshare/mobile doctor           # expo-doctor: checks SDK version alignment
cd apps/mobile && npx expo install <pkg>         # installs the SDK-compatible version of a native lib
cd apps/mobile && npx expo run:ios               # local native build (needs Xcode)
```

## Ideas for after the MVP

- A **Groups** tab on mobile, once there is a group list screen (the home carousel covers it for now)
- **Search** and a **profile**: the home screen leaves room for both buttons
- Uneven splits (exact amounts / percentages / shares), with the reducer already validating split members
- Sync across devices (Supabase or a tiny API) by replacing `StorageAdapter`
- expo-router once the mobile app needs more screens than state navigation handles well
