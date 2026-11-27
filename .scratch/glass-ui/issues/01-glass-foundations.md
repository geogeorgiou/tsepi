# 01: Glass foundations: tokens, primitives, "me", settlements and overview

**What to build:** Everything both apps' new screens stand on, landed so the _current_ screens already use it. When this is done, today's home and group screens on web and mobile show orbs behind glass cards. Glass falls back to solid surfaces when the OS asks for reduced transparency, on Android, and on browsers without `backdrop-filter`. Balances use the euro `Money` format. Each group knows which member is "me", so the group screens say "You get back X" and "Your share X". Settle up is phrased from my side ("Ben pays you 42.30 €") with a "Mark as paid" button. A pure cross-group overview is available in core for the new screens in 02 and 03.

See `.scratch/glass-ui/spec.md`, in particular _Implementation Decisions_ and _Testing Decisions_. For token values and component sizes, see `docs/specs/glass-ui.md`.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Theme tokens: the glass colours (light + dark), `blur`, `radius.xl/2xl`, `fontSize.3xl/4xl` and `orbs`, generated into the committed theme CSS. The theme test covers stale CSS, palette parity, and `fg`/`fgMuted` ≥ 4.5:1 on `glass` composited over `canvas` in both palettes.
- [x] Recipes `glassCard`, `actionButton` and `navItem`, Uniwind-safe (no grid, hover or `dark:`), with recipe tests.
- [x] `Glass`, `Orbs`, `Money` and `ActionButton` in both apps' UI modules. Add `expo-blur` and Lucide icons. Glass is never nested. Orbs are hidden from screen readers.
- [x] Fallbacks: reduce transparency means solid `surface` + `border` and no orbs. Android is solid by default. Web uses an `@supports (backdrop-filter)` check with a `glassStrong` fill when it's missing.
- [x] `formatCentsParts(cents)` → `{ sign, int, dec }`, euro only, € after the amount, true minus. Unit tests cover positive, negative, zero and rounding.
- [x] Optional `meId` on Group, a `setMe` action, and `createGroup` accepting a "me". Removing that member clears it, and old saved data loads with it unset. Both apps let you pick "me" on group creation and in the People editor, and prompt when it's unset.
- [x] Settlement `kind` on Expense: it counts in balances and is excluded from total spent and categories. "Mark as paid" works on both apps, and the settlement shows in the expense list and can be deleted.
- [x] Cross-group overview selector and hook in core. It returns the EUR-only net with group count and owed/owes/settled status; per-group cards with `myBalanceCents` (null without "me"); recent activity with a caller-set limit; and to-settle transfers involving me. Tests build state through the reducer.
- [ ] Today's screens on both apps use `Glass` + `Orbs` + `Money`, and their copy uses "you". Check them in light and dark: Playwright screenshots on web, and the mobile screens in Expo Go.
- [x] Add the glass tokens and the `Glass` rule to the README "Styling" section.
- [x] `pnpm ready` is green.

## Comments

- 2026-11-27: Implemented on branch `glass-ui` (ticket commits 2af5c4d..97bebd3, merge 02a9d08; review fixes merge cb1d939). Not done: mobile Expo Go visual check (agent could not run a device).
