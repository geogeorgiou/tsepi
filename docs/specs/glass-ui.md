# Fairshare — Frosted Glass UI spec

Nov 27, 2026 · George · Living version: https://claude.ai/artifact/5dKV9uerN6j1fcdRGvbBBF · Design canvas: https://claude.ai/artifact/WwZDD4LKaJiycWsQDkvZHV

## Summary

Restyle Fairshare's web and mobile apps in the **Frosted Forest** direction: frosted glass panels over soft glowing circles of colour, one large net balance on the home screen, and white high-contrast navigation icons. The work happens entirely in `@fairshare/theme` and the two apps' rendering layer. `@fairshare/core` (logic, reducer, hooks) does not change.

**Goals**

- One set of glass tokens in `tokens.ts` drives both apps, in light and dark.
- A shared `Glass` surface: CSS `backdrop-filter` on web, `expo-blur` `BlurView` on mobile.
- A new home screen built around the net balance across all groups, with four round actions and a group carousel.
- Group, Settle up and web dashboard screens restyled to match.
- Money shown with the € sign after the amount, at half the number's size, on the hero balances.

**Non-goals**

- No changes to the split, balance or settlement logic, or to storage.
- No new features beyond what the screens need. The cross-group "Net across N groups" and "To settle" lists only aggregate existing per-group data.
- No move to `react-native-web`. The web app stays React DOM.

## Context: the repo today

Nothing in the codebase has changed yet. This spec is based on a read-only look at the `fairshare` monorepo.

| Area          | Path                            | What it does now                                                                                                                                                                        |
| ------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens        | `packages/theme/src/tokens.ts`  | Light and dark palettes (`canvas`, `surface`, `fg`, `fgMuted`, `primary`, `accent`, `positive`, `negative`…), 7 swatches, radius `sm 6 / md 10 / lg 16`, font sizes `xs 12` to `2xl 34` |
| Generated CSS | `packages/theme/theme.css`      | Tailwind v4 `@theme` built by `scripts/generate-css.ts`; a test fails if it is stale and checks WCAG contrast for both palettes                                                         |
| Recipes       | `packages/theme/src/recipes.ts` | `tailwind-variants` for `card`, `button`, `chip`, `stat`, `avatar`, `bar` and others. Only Uniwind-safe classes: no grid, no hover                                                      |
| Web           | `apps/web`                      | React 19 + Vite+, Tailwind v4, `App.tsx`, `GroupView.tsx`, `ui.tsx`                                                                                                                     |
| Mobile        | `apps/mobile`                   | Expo SDK 58, RN 0.88, Uniwind, `HomeScreen.tsx`, `GroupScreen.tsx`, `ui.tsx`                                                                                                            |

Dark mode follows the system on both platforms by swapping CSS variables, so components don't use `dark:` classes. The glass work must keep that rule.

## Design reference

The source of truth for the look is the [Fairshare glass explorations canvas](https://claude.ai/artifact/WwZDD4LKaJiycWsQDkvZHV). The implementer should match it screen by screen. Values in this spec are copied from its artboards.

| Artboard                                       | Status          | Use it for                                                            |
| ---------------------------------------------- | --------------- | --------------------------------------------------------------------- |
| A · Frosted Forest — Home (`Main`)             | Chosen, revised | Mobile home: balance hero, actions, group carousel, activity, tab bar |
| A · Frosted Forest — Group (`Group`)           | Chosen          | Mobile group screen; has a dark/light `scheme` tweak                  |
| A · Frosted Forest — Web dashboard (`WebHome`) | Chosen          | Web home: sidebar, hero panel, group grid, activity + to-settle       |
| B · Daylight Glass — Group                     | Reference       | The light-palette look of the same glass tokens                       |
| C · Member Wallet — Settle up (`Wallet`)       | Optional        | Settle-up flow with per-member cards; see Open questions              |

**Visual rules**

- Glass sits on colour, never on flat grey. Each screen has 2–3 blurred circles in `primary`, cobalt and magenta behind the content.
- One glass recipe everywhere: a translucent white fill, a 1 px white hairline border, a backdrop blur.
- Big, heavy numbers: hero balance 56 px / weight 800 on mobile, 72 px on web, decimals muted at about 0.57×.
- Icons are 2.4–2.6 stroke-width line icons. Navigation icons are white; the active item is shown by an orange (`navActive`) pill, not by icon colour.
- Inter as the reference face (close to the system font both apps use today). Tabular numerals on all money.

## Token changes

Palette updated to Ember, see `.scratch/ember-palette/spec.md`.

Add glass tokens to `tokens.ts`, generate them into `theme.css`, and extend the theme test. Every new colour gets a light and a dark value under the same key, as the existing palette does.

| Token                                     | Light                    | Dark                     | Tailwind name          |
| ----------------------------------------- | ------------------------ | ------------------------ | ---------------------- |
| `glass`                                   | `rgba(255,255,255,0.55)` | `rgba(255,255,255,0.07)` | `bg-glass`             |
| `glassStrong` (tab bar, floating buttons) | `rgba(255,255,255,0.72)` | `rgba(16,24,44,0.55)`    | `bg-glass-strong`      |
| `glassBorder`                             | `rgba(255,255,255,0.90)` | `rgba(255,255,255,0.14)` | `border-glass-border`  |
| `glassDivider`                            | `#DCE2EC`                | `rgba(255,255,255,0.10)` | `border-glass-divider` |
| `positiveSoft`                            | `rgba(26,93,192,0.10)`   | `rgba(140,200,255,0.16)` | `bg-positive-soft`     |
| `navActive`                               | `rgba(194,65,12,0.14)`   | `rgba(255,138,76,0.34)`  | `bg-nav-active`        |

Non-colour tokens:

- `blur = { md: 20, lg: 24, xl: 28 }` (px). Web gets `--blur-*` theme variables; mobile reads the numbers from TS for `BlurView` `intensity`.
- `radius` gains `xl: 24` and `2xl: 32` for glass cards and the web hero panel.
- `fontSize` gains `3xl: 56` and `4xl: 72` for hero balances.
- `orbs`: an array of `{ color, size, x, y, blur }` per scheme, so both apps draw the same background.

**Tests**

- `theme.css` stays generated and committed; the stale-file test covers the new variables.
- Contrast test: `fg` and `fgMuted` must pass 4.5:1 against `glass` composited over `canvas`, in both palettes. Compute the composite colour in the test; don't skip translucent tokens.

## Components

Build one `Glass` surface per platform, then express everything else as recipes on top of it. Recipes keep the existing rule: Uniwind-safe classes only, web-only classes added at the call site.

| Component         | Web (`apps/web`)                                                                  | Mobile (`apps/mobile`)                                                                                             | Spec                                                                                 |
| ----------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `Glass`           | `<div>` with `bg-glass border border-glass-border backdrop-blur-[var(--blur-lg)]` | `expo-blur` `BlurView` (`tint` from scheme, `intensity` from `blur.lg`) inside a `View` with the border and radius | Props: `radius`, `strong`, `children`. Clips children to its radius                  |
| `Orbs`            | Absolutely positioned divs with `filter: blur()`                                  | Absolutely positioned `View`s; blur via pre-rendered PNGs or `expo-blur` behind them                               | Reads `orbs[scheme]` from tokens; `pointerEvents="none"`, hidden from screen readers |
| `ActionButton`    | `<button>` 48 px circle on `Glass` + label below                                  | `Pressable` 48 px circle + `Text` label                                                                            | Icon 22 px, stroke 2.6; label 12 px / 500                                            |
| `TabBar` (mobile) | —                                                                                 | Floating pill, 64 px tall, 20 px side inset, 24 px from the bottom safe area, `glassStrong`                        | 4 items, 52×44 hit area, white icons stroke 2.4, active = `bg-nav-active` pill       |
| `SideNav` (web)   | 220–260 px glass column, 44 px rows                                               | —                                                                                                                  | Same icons and active pill as the tab bar                                            |
| `Money`           | `<span>`                                                                          | `<Text>`                                                                                                           | See below                                                                            |

**Money format** (`Money` component, shared formatting in `@fairshare/core`)

- Hero balances: integer part at full size, decimals in `fgMuted` at about 0.57×, then a space and the € sign at 0.5× of the integer size. Example: `184` `.20` `€`.
- Everywhere else: one size, sign after the amount: `62.40 €`, `+62.40 €`, `−38.50 €` (true minus sign).
- Add a `formatCentsParts(cents, currency)` helper next to `formatCents` that returns `{ sign, int, dec, symbol, symbolPosition }`, so neither app slices strings. The symbol's position should come from the currency or locale, not be hard-coded to the end (see Open questions).

**Icons**

- Line icons on a 24 px grid, round caps and joins. The canvas uses hand-drawn SVGs; in code use one icon set (for example `lucide-react` / `lucide-react-native`, which share names) with `strokeWidth` 2.4 for navigation and 2.6 for actions.

## Screens

Each screen below maps to an artboard on the canvas. The data comes from existing `useFairshare` / `useGroup` hooks, plus one new selector for totals across groups.

**Mobile · Home** (`HomeScreen.tsx`, artboard `Main`)

1. Header: brand mark + "Fairshare", search and profile buttons (44 px glass circles).
2. Hero: "Net across N groups", net balance in the hero money format, a pill reading "You're owed overall" / "You owe overall" / "All settled" in `positive` / `negative` / `fgMuted`.
3. Four actions: Add, Settle, Group, Invite. Add and Settle open a group picker when there is more than one group.
4. Groups carousel: 156×148 glass cards with a swatch tile (initials), name, "N people · total", and the user's balance in that group.
5. Recent activity: a glass list of the latest 3 expenses or settlements across groups.
6. Floating tab bar. Content scrolls under it, so the last item needs about 112 px of bottom padding.

**Mobile · Group** (`GroupScreen.tsx`, artboard `Group`)

- Top bar: back circle, stacked member avatars, options circle.
- Hero: "Group name · N expenses", total spent, pills for "You get back X" and "Your share X".
- Member balances in a 3-column row of glass cards (horizontal scroll above 3 members).
- "Where it went": a single segmented bar by category plus a 2-column legend. Shown only when `trackCategories` is on.
- Expenses list in one glass card; long-press to delete stays.
- Floating bottom bar: "Settle up" (glass) and "Add expense" (primary).
- The add-expense form and the People editor move into bottom sheets opened from those buttons and the options menu.

**Mobile · Settle up** (new screen or sheet)

- Lists `summary.settlements` as transfers "Ben pays you 42.30 €" with "Mark as paid". The current Settle up card is the starting point. Choose the layout via Open questions (glass list vs the Member Wallet cards).

**Web · Dashboard** (`App.tsx` + `GroupView.tsx`, artboard `WebHome`)

- Layout: a `flex-wrap` row, `SideNav` `flex: 1 1 220px; max-width: 260px`, main `flex: 999 1 560px; min-width: 0`, max width 1360 px. Below about 840 px the nav stacks on top.
- Hero panel (radius 32): net balance at 72 px, actions as labelled pills, with Add expense filled `primary`.
- Group grid: `repeat(auto-fit, minmax(min(240px, 100%), 1fr))`, each card with a category bar.
- Two panels on `repeat(auto-fit, minmax(min(380px, 100%), 1fr))`: Recent activity and To settle (all transfers involving the user across groups).
- The group page reuses the mobile Group layout in a centred 720 px column, or two columns on wide screens.

## Accessibility, performance, fallbacks

Glass must degrade to solid surfaces without breaking layout or contrast.

- **Reduce transparency:** when the OS setting is on (`AccessibilityInfo.isReduceTransparencyEnabled` on iOS, `prefers-reduced-transparency` on web), `Glass` renders `surface` with `border` and no blur, and `Orbs` render nothing.
- **Android:** `BlurView` blur on Android is costly and uneven by device. Default Android to the solid fallback, or to `experimentalBlurMethod` behind a flag after profiling on a low-end device. Never nest blurs (no glass inside glass).
- **Web:** check `@supports (backdrop-filter: blur(1px))`, and use `glassStrong` as a solid-enough fill when blur isn't supported.
- **Contrast:** text on glass must pass 4.5:1 against the composited background (see Token changes). Balance colours (`positive`, `negative`) are paired with a sign and a word ("gets back", "owes"), never colour alone.
- **Targets:** every control at least 44×44. Icon-only buttons carry `accessibilityLabel` / `aria-label`.
- **Motion:** none required. If the orbs are animated later, respect reduce-motion.

## Implementation plan

Five phases, each one PR on its own branch, each ending green on `pnpm ready` (format, lint, typecheck, tests, both builds). Phases 1–2 are foundations; 3 and 4 can run in parallel after them.

**Phase 1 · Tokens** (`packages/theme`)

- [ ] Add the glass colours, `blur`, `radius.xl/2xl`, `fontSize.3xl/4xl` and `orbs` to `tokens.ts`
- [ ] Extend `generate-css.ts`; run `pnpm --filter @fairshare/theme gen`; commit `theme.css`
- [ ] Contrast test for `fg` / `fgMuted` on composited glass, both palettes

Done when: `bg-glass`, `border-glass-border` and `backdrop-blur-*` compile on web, and the same colour classes resolve in Uniwind.

**Phase 2 · Primitives**

- [ ] `formatCentsParts` in `@fairshare/core` with unit tests (positive, negative, zero, rounding)
- [ ] Cross-group selector (net across groups, my transfers across groups) in `@fairshare/core`, with tests
- [ ] `Glass`, `Orbs`, `Money`, `ActionButton` in `apps/web/src/ui.tsx` and `apps/mobile/src/ui.tsx`; add `expo-blur`
- [ ] Glass recipes in `recipes.ts` (`glassCard`, `actionButton`, `navItem`), Uniwind-safe
- [ ] Reduce-transparency fallback on both platforms

Done when: a test screen renders glass over orbs in light and dark on iOS, Android and web, and falls back to solid with the OS setting on.

**Phase 3 · Mobile screens**

- [ ] Floating `TabBar` + navigation shell
- [ ] New `HomeScreen` matching artboard `Main`
- [ ] Restyled `GroupScreen` matching artboard `Group`; add-expense and People move into sheets
- [ ] Settle up screen

**Phase 4 · Web screens**

- [ ] `SideNav` shell with responsive stacking
- [ ] Dashboard matching artboard `WebHome`
- [ ] Group page restyle

**Phase 5 · Polish**

- [ ] Visual check of every screen in light and dark against the canvas
- [ ] Profile Android blur on a low-end device; decide on the Android default
- [ ] Update the README "Styling" section with the glass tokens and the `Glass` rule

Rules for the implementer: never hand-edit `theme.css`; no `dark:` classes; no hover or grid in shared recipes; `@fairshare/core` changes are additive only.

## Deviations

What the build does differently from this spec, and why.

- **Nav icons use `fg`, not white.** White icons fail contrast on light glass; `fg` is near-white in dark, so dark mode looks the same.
- **Web dashboard "Settle up" scrolls to To settle** (and focuses its heading) instead of opening a sheet or picking a group.
- **Mobile has Activity and Settle up tabs** in the tab bar, rendering the cross-group overview's activity and transfers.
- **Web uses hash routes** (`#/`, `#/new`, `#/group/<id>`, `#/group/<id>/add|settle`) so pages are links and Back works.
- **Web uses cards, not sheets:** add expense and Settle up are side-column cards on the group page; expense rows delete with a × button rather than a swipe.
- **Orbs:** per-scheme opacity on each orb, `x` as a fraction of the container width (so they adapt to any width), and on mobile SVG radial gradients instead of blurred Views.
- **Settlements (`recordSettlement`) are left out of paid and share**, as well as totals and categories: they only move balances, so "Your share" stays real consumption.
- **`$` and `£` go before the amount** (`$12.00`, `−£5.00`); `€` stays after (`62.40 €`). `currencySymbol` returns the symbol and its position.

## Open questions

- [ ] **Light mode:** ship dark-only glass first, or both palettes together? (Daylight Glass shows light works but reads as soft cards.)
- [ ] **Settle up layout:** glass list in the Frosted Forest style, or the Member Wallet cards from direction C?
- [ ] **Euro position:** always after the amount, or by locale (`12,50 €` in Greece and France, `€12.50` in Ireland)? Decimal comma too?
- [ ] **Font:** keep the system font, or bundle Inter on both apps to match the canvas?
- [ ] **Android:** solid fallback by default, or real blur on capable devices?
- [ ] **Search and Invite:** the home screen shows both; neither exists today. Placeholder buttons, or hide until built?
- [ ] **Navigation:** mobile has no router yet (`HomeScreen` ↔ `GroupScreen` via state). Add Expo Router with the tab bar, or keep state navigation?
