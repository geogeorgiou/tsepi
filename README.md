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
pnpm ready            # format + lint + typecheck, tests, both production builds (cached)
```

## What's in it (MVP)

- **Groups** with a custom name, currency and members (add/remove; a member with expenses can't be removed)
- **Expenses**: description, amount, who paid, who it's split between
- **Totals**: group total, and per person: paid, share, and net balance ("gets back" / "owes")
- **Categories (opt-in per group)**: dropdown with Food, Supermarket, Gas and _Other…_, which shows a text field. Custom
  categories are remembered for the group, and there's a per-category breakdown
- **Smart split**: equal split by default among everyone (toggle people off per expense). Leftover cents are assigned
  deterministically so shares always add up to the exact total
- **Settle up**: net balances are collapsed into a short list of "X pays Y" transfers
- Data is stored locally (`localStorage` on web, `AsyncStorage` on mobile)

## Layout

```
fairshare/
├── vite.config.ts            # Vite+ root: lint (oxlint, type-aware), fmt (oxfmt), task runner cache
├── pnpm-workspace.yaml       # workspaces + version catalog (one React version everywhere)
├── packages/
│   ├── core/                 # @fairshare/core — pure TS, no platform code
│   │   ├── src/types.ts      #   Group, Member, Expense…
│   │   ├── src/money.ts      #   integer-cents parsing/formatting ("12,50" → 1250)
│   │   ├── src/split.ts      #   equal split, balances, debt simplification
│   │   ├── src/store.ts      #   reducer + actions (the whole state machine)
│   │   ├── src/react.tsx     #   @fairshare/core/react: Provider, useGroup, useExpenseForm
│   │   └── tests/            #   vp test (Vitest, bundled with Vite+)
│   └── theme/                # @fairshare/theme — the look of both apps
│       ├── src/tokens.ts     #   light/dark palettes, swatches, radius, font sizes (source of truth)
│       ├── theme.css         #   GENERATED Tailwind v4 theme (`pnpm --filter @fairshare/theme gen`)
│       └── src/recipes.ts    #   @fairshare/theme/recipes: shared class recipes (tailwind-variants)
├── apps/
│   ├── web/                  # React DOM + Tailwind v4
│   └── mobile/               # React Native + Uniwind (Tailwind v4 classes on RN)
```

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

Everything except the rendering layer is shared. `useExpenseForm(group)` contains the full add-expense form (state,
validation, "≈ €12.34 each" preview, submit), so each app only maps it to its own inputs. The only platform-specific
piece of state is the `StorageAdapter` passed to `<FairshareProvider>`.

### Styling

Both apps style with the same Tailwind class names, from one theme:

- **Tokens** live in `packages/theme/src/tokens.ts`. Colours are semantic (`canvas`, `surface`, `fg`, `fg-muted`,
  `primary`, `on-primary`, `positive`, `negative`…) and have a light and a dark value. Tailwind's default colours,
  radii and font sizes are removed, so only the shared ones exist (`bg-blue-500` doesn't compile). Spacing is
  Tailwind's default 4px scale.
- **`theme.css` is generated** from the tokens and committed. After editing tokens run
  `pnpm --filter @fairshare/theme gen`. A test fails if you forget, and also checks WCAG contrast for both palettes.
- **Dark mode** follows the system setting on both platforms. The colour variables swap, so components don't need
  `dark:` classes.
- **Recipes** (`@fairshare/theme/recipes`) are `tailwind-variants` definitions such as `button({ intent: "primary" })`
  or `card()`. Both apps use the same class strings. They may only use classes that Uniwind supports on React
  Native: no grid, no hover. Web adds those at the call site, e.g. `cn(card(), "md:p-6")`.
- **Glass** is the surface for panels and cards: a translucent `bg-glass` fill, a 1 px `border-glass-border`
  hairline and a backdrop blur, over soft blurred circles of colour (`Orbs`). Tokens: `glass`, `glassStrong`
  (tab bar, floating buttons, no-blur fallback), `glassBorder`, `glassDivider`, `positiveSoft`, `navActive`, `scrim` (behind dialogs and sheets),
  `blur` (`backdrop-blur-md|lg|xl` on web, `BlurView` intensity on mobile), `radius.xl|2xl`,
  `fontSize.3xl|4xl` (hero balances) and `orbs` (per scheme). Use each app's `Glass` component (in `ui.tsx`),
  never the `glassCard` recipe alone: `Glass` adds the blur and the fallbacks. Reduced transparency (OS
  setting) gives a solid `surface` + `border` and no orbs; Android is solid by default; browsers without
  `backdrop-filter` get the `glassStrong` fill. **Never put glass inside glass** (an inner `Glass` renders
  plain). Text on glass is contrast-checked against `glass` composited over `canvas`.
- **Money** in the glass UI goes through `Money` (from `formatCentsParts` / `formatMoney` in core): `62.40 €`,
  `+62.40 €`, `−38.50 €`, `+$3.00` with a true minus and tabular digits. Next to a signed balance, show the word from `balanceWord` (`get back`, `owes`…), not colour alone.
- **Runtime colours** (member and category swatches) are inline styles from `swatchFor()` and `swatchAt()`. RN
  colour props use Uniwind's `*ColorClassName` props, e.g. `placeholderTextColorClassName="accent-fg-muted"`.

Shared packages are **consumed as TypeScript source** (`"exports": "./src/index.ts"`): no build step, no watch mode.
Vite and Metro both compile them directly, so a change in `packages/core` hot-reloads into both apps.

**Next step for more reuse:** UI components themselves could be shared by having the web app render React Native
primitives through `react-native-web` (alias `react-native` → `react-native-web` in `apps/web/vite.config.ts`). It
wasn't done here so the web app stays plain React DOM, which is lighter and easier to style, and so the two rendering
models are easy to compare.

## Vite+ in this repo

- `vp check`: oxfmt + oxlint (type-aware) + type check, configured once in the root `vite.config.ts`
- `vp test`: Vitest, imported from `vite-plus/test`
- `vp dev` / `vp build`: the web app (Vite + Rolldown)
- `vp run -r <task>`: runs a script in every workspace in dependency order, with caching. Run `pnpm build` twice and
  the second run is a cache hit
- The mobile `build` script is `expo export`, so `vp run -r build` builds web **and** native JS bundles

Expo isn't a Vite app, so Vite+ handles lint, format, tests and task orchestration for it, while Expo CLI / Metro
does the bundling.

## How React Native builds work (the short version)

1. **Metro** (React Native's bundler) bundles `apps/mobile/index.ts` and everything it imports, including
   `packages/*`, into one JS bundle. `metro.config.js` uses `expo/metro-config`, which detects the pnpm workspace
   automatically (watching the repo root and resolving from both `node_modules` folders).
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

- Uneven splits (exact amounts / percentages / shares), with the reducer already validating split members
- Record settle-up payments as a special expense type
- Sync across devices (Supabase or a tiny API) by replacing `StorageAdapter`
- expo-router once the mobile app needs more than two screens
