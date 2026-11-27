# Frosted Glass UI restyle

Status: resolved

Source design doc: `docs/specs/glass-ui.md` (token values, component sizes, screen layouts). Design canvas: https://claude.ai/artifact/WwZDD4LKaJiycWsQDkvZHV (artboards `Main`, `Group`, `WebHome`, Daylight Glass for light). This spec records the decisions; the design doc and the canvas hold the exact pixel values.

## Problem Statement

Fairshare's two apps look generic: a cream canvas, forest green, identical rounded cards and the system font. They read as "AI generated" rather than as a product with its own identity. They also don't answer the first question a user opens the app with: across all my groups, do I owe money or am I owed? Today you only see a balance after opening a group, and even then the app doesn't know which member is you. So it can't say "you get back 42 €" or "Ben pays you"; it only lists named members.

## Solution

Restyle web and mobile in the **Frosted Forest** direction: translucent frosted-glass panels with a white hairline border, over two or three soft blurred circles ("orbs") of the brand colours. Numbers are big and heavy, line icons are thick, and navigation icons are white with a green pill for the active item.

The mobile home screen and the web dashboard become a single overview: your net balance across your groups, a pill saying whether you're owed, owe, or are all settled, quick actions, a carousel or grid of your groups with your balance in each, recent activity, and, on web, a "To settle" list of every transfer involving you. The group screen gets the same look: total spent, what you get back, your share, member balance cards, the category bar, the expense list, and a Settle up flow where you can mark a transfer as paid.

Each group remembers which member is you. Glass falls back to solid surfaces when the OS asks for reduced transparency, on Android by default, and on browsers without `backdrop-filter`.

## User Stories

1. As a Fairshare user, I want both apps to have a distinctive frosted-glass look, so that the app feels like a crafted product and not a template.
2. As a Fairshare user, I want web and mobile to share the same colours, glass and type scale, so that switching devices feels like the same app.
3. As a user with dark mode on, I want the glass surfaces, orbs and text to use the dark palette automatically, so that the app follows my system setting.
4. As a user with light mode on, I want the same glass design in the light palette, so that the app is comfortable in daylight.
5. As a user, I want to tell Fairshare which member of a group is me, so that balances can be phrased as "you get back" and "you owe".
6. As a user creating a new group, I want to pick which member is me as part of creation, so that the group is personalised from the start.
7. As a user with groups created before this update, I want to be prompted to choose who I am in each group, so that old groups join the overview without re-entering data.
8. As a user, I want to change who I am in a group from the People sheet, so that I can fix a wrong choice.
9. As a user who hasn't picked themselves in a group, I want that group shown without a personal balance and left out of the overall net, so that the totals are never guessed.
10. As a user opening the mobile app, I want my net balance across my EUR groups shown large at the top, so that I see my overall position at a glance.
11. As a user, I want the hero to say how many groups the net covers ("Net across 3 groups"), so that I know what the number includes.
12. As a user who is owed overall, I want a green "You're owed overall" pill, so that I know my position without reading the sign.
13. As a user who owes overall, I want a "You owe overall" pill in the negative colour, so that I know I need to pay someone.
14. As a user whose balances are all zero, I want an "All settled" pill in the muted colour, so that I know there's nothing to do.
15. As a user with groups in USD or GBP, I want those groups left out of the overall net but still showing their own balance on their card, so that currencies are never added together.
16. As a user, I want the hero balance shown as a big integer, smaller muted decimals and a smaller currency symbol, so that the main number stands out.
17. As a user, I want every amount written the same way, with the € sign after the number ("62.40 €"), so that money reads consistently everywhere.
18. As a user, I want negative amounts written with a true minus sign and positive balances with a plus sign, so that direction is clear even without colour.
19. As a colour-blind user, I want every balance paired with a sign and a word ("gets back", "owes"), so that I never rely on colour alone.
20. As a user, I want round quick actions for Add expense, Settle up and New group on the home screen, so that common tasks are one tap away.
21. As a user with several groups, I want Add and Settle to ask which group first, so that the action goes to the right group.
22. As a user with exactly one group, I want Add and Settle to go straight to that group, so that I skip a pointless picker.
23. As a user, I want a horizontal carousel of my groups, each card showing a colour tile with initials, the name, "N people · total" and my balance in it, so that I can compare groups and open one.
24. As a user, I want to see my latest three expenses or settlements across all groups on the home screen, so that I can spot recent changes.
25. As a mobile user, I want a floating glass tab bar with white icons and a green pill for the active tab, so that navigation is clear and out of the way.
26. As a mobile user, I want content to scroll under the tab bar with enough bottom padding, so that the last item is never hidden behind it.
27. As a user opening a group on mobile, I want a top bar with a back button, stacked member avatars and an options button, so that I can navigate and manage the group.
28. As a user in a group, I want a hero showing the group name, number of expenses and total spent, with pills for "You get back X" and "Your share X", so that I see my position in this group.
29. As a user in a group, I want each member's balance in a row of glass cards that scrolls sideways past three members, so that I see who owes whom.
30. As a user in a group with categories on, I want a single segmented "Where it went" bar with a two-column legend, so that I see spending by category.
31. As a user in a group with categories off, I want the category section hidden, so that the screen stays focused.
32. As a user in a group, I want the expenses listed in one glass card, so that the list is easy to scan.
33. As a mobile user, I want to keep long-press-to-delete on an expense, so that the gesture I already know still works.
34. As a mobile user, I want a floating bottom bar with "Settle up" and a primary "Add expense", so that the main group actions are always in reach.
35. As a mobile user, I want the add-expense form in a bottom sheet, so that adding doesn't push the group content off screen.
36. As a mobile user, I want the People editor in a bottom sheet opened from the options menu, so that member management is out of the way until I need it.
37. As a user, I want a Settle up view listing the suggested transfers in a glass list, phrased from my side ("Ben pays you 42.30 €", "You pay Ana 10.00 €"), so that I know exactly what to do.
38. As a user who has received or made a payment, I want to tap "Mark as paid" on a transfer, so that the group's balances update to reflect it.
39. As a user, I want a recorded settlement to appear in activity and the expense list as a settlement, not counted in total spent or categories, so that the group's spending stays accurate.
40. As a user, I want a settlement I recorded by mistake to be deletable like an expense, so that I can undo it.
41. As a web user, I want a glass side navigation with the same icons and active pill as mobile, so that the two apps feel consistent.
42. As a web user on a narrow window, I want the side navigation to stack above the content below about 840 px, so that the layout stays usable.
43. As a web user, I want a large hero panel with my net balance and labelled action pills, with Add expense filled in the primary colour, so that the main action is obvious.
44. As a web user, I want my groups in a responsive grid of cards, each with a category bar, so that I can see all groups at once.
45. As a web user, I want Recent activity and To settle panels side by side on wide screens and stacked on narrow ones, so that I see what happened and what I owe.
46. As a web user, I want To settle to list every transfer involving me across my groups, so that I can settle everything from one place.
47. As a web user opening a group, I want the mobile group layout in a centred column, or two columns on wide screens, so that the group page matches the dashboard.
48. As a user with "Reduce transparency" on, I want glass to render as solid surfaces with a border and no orbs, so that text stays readable and the app respects my setting.
49. As an Android user, I want solid surfaces by default, so that the app stays smooth on low-end devices.
50. As a user on a browser without `backdrop-filter`, I want a near-opaque glass fill, so that panels are still readable.
51. As a user, I want all text on glass to meet 4.5:1 contrast against the actual composited background, so that it's readable in both palettes.
52. As a touch or keyboard user, I want every control to be at least 44×44 and icon-only buttons to have accessible labels, so that the app is usable with assistive technology.
53. As a screen reader user, I want the decorative orbs hidden from assistive technology, so that they don't clutter navigation.
54. As a developer, I want all glass colours, blur radii, new radii, hero font sizes and orb layouts defined once in the theme tokens, so that both apps draw from one source of truth.
55. As a developer, I want the generated theme CSS to stay committed and checked by the stale-file test, so that tokens and CSS never drift.
56. As a developer, I want the cross-group overview and money parts computed in core, so that both apps render the same numbers without duplicating logic.

## Implementation Decisions

**Identity of "me" (additive core change)**

- `Group` gains an optional `meId` (a member id). It is not set on existing data. `deserialize` leaves it undefined, and nothing else in the storage format changes.
- New reducer action `setMe { groupId, memberId }`. `createGroup` accepts an optional "me" (by index or name among `memberNames`) and sets `meId`.
- Removing the member who is `meId` clears `meId`.
- A group without `meId` has no personal balance. It is excluded from the overall net and the To settle list, and the UI prompts to pick "who are you" on its card or in its group screen.

**Settlements (additive core change)**

- "Mark as paid" records a settlement as an `Expense` with a new optional flag `kind: "settlement"`, `paidBy = from` and `splitAmong = [to]`. `summarizeGroup` includes it in member balances (so the transfer nets out) and excludes it from `totalCents` and `byCategory`.
- Expenses without `kind` behave exactly as today, so existing data and tests are unaffected.
- Deleting a settlement uses the existing `deleteExpense`.
- This is the one deliberate change to summary logic. It is additive and keyed off a field that old data never has.

**Cross-group overview (new core module, the main test seam)**

- A pure function, `summarizeOverview(state)` or similar, returns everything the home and dashboard screens render, so both apps stay thin renderers:
  - `net`: the overall net in cents across **EUR groups only** that have `meId`, plus `groupCount` (the N in "Net across N groups") and `status: "owed" | "owes" | "settled"`.
  - `groups`: one entry per group, with id, name, currency, member count, total spent, initials, swatch index and `myBalanceCents` (or `null` when `meId` is unset). Non-EUR groups appear here with their own-currency balance.
  - `activity`: the latest N expenses and settlements across all groups, newest first, each with group name, currency, kind, description, amount and who paid. Limit 3 on mobile; the caller passes the limit.
  - `toSettle`: every `summary.settlements` transfer where `me` is `from` or `to`, across groups with `meId`. Each carries the group id, currency, direction (`"you-pay" | "pays-you"`), counterparty name and amount.
- A thin React hook in `@fairshare/core/react` memoises it from `useFairshare().state`.
- Group-level "You get back X" / "Your share X" come from the existing `summarizeGroup` member stats for `meId`. No new per-group selector.

**Money parts**

- Euro only: no locale handling. A small `formatCentsParts(cents)` beside `formatCents` returns `{ sign, int, dec }`. `sign` is `"+" | "−" | ""` and uses the true minus sign U+2212; the decimal separator is `.`. The `€` symbol always goes after the amount, separated by a space (`62.40 €`, `−38.50 €`).
- The hero "integer / muted decimals / half-size symbol" styling is applied by each app's `Money` component from these parts.
- `formatCents` is unchanged.

**Theme tokens**

- The palette gains `glass`, `glassStrong`, `glassBorder`, `glassDivider`, `positiveSoft` and `navActive`, in both light and dark, with the values from the design doc.
- Non-colour additions:
  - `blur { md 20, lg 24, xl 28 }`: emitted as `--blur-*` theme variables for web and read as numbers on mobile for `BlurView` intensity.
  - `radius.xl 24` and `radius.2xl 32`.
  - `fontSize.3xl 56` and `fontSize.4xl 72`.
  - `orbs`: a per-scheme array of `{ color, size, x, y, blur }`.
- The CSS generator gets the matching changes. The generated CSS stays committed and is never hand-edited.
- Shared recipes gain `glassCard`, `actionButton` and `navItem`. They use Uniwind-safe classes only: no grid, no hover, no `dark:`. Web-only classes (`backdrop-blur`, grid) are added at the call site.

**Platform primitives**

- Each app's UI module gets `Glass` (props `radius`, `strong`, `children`; clips to its radius), `Orbs`, `Money` and `ActionButton`. Mobile also gets `TabBar`; web gets `SideNav`.
- Web `Glass` uses `backdrop-filter`. Mobile `Glass` uses `expo-blur` `BlurView` inside a bordered `View`. Glass is never nested inside glass.
- Icons come from Lucide (`lucide-react` / `lucide-react-native`), with stroke 2.4 for navigation and 2.6 for actions.
- Fallbacks:
  - With the OS "reduce transparency" setting on, `Glass` renders `surface` + `border` with no blur, and `Orbs` render nothing.
  - Android defaults to the solid fallback.
  - On web, an `@supports (backdrop-filter)` check switches to the `glassStrong` fill when blur isn't supported.

**Resolved open questions (defaults taken)**

- Light and dark ship together.
- Settle up uses the Frosted Forest glass list. Member Wallet cards are out.
- Keep the system font; Inter is not bundled. All money uses tabular numerals.
- Android uses solid glass by default; real blur waits for profiling.
- Search and Invite are hidden until they exist. The home actions are Add, Settle and New group. Tab bar items whose destination doesn't exist yet are omitted.
- Mobile keeps state-based navigation (no Expo Router). The tab bar and sheets are driven by app state.

## Testing Decisions

- A good test exercises a module only through its public interface, with realistic inputs (a built-up `AppState` via the reducer), and asserts on outputs a screen would render. It must not depend on internal helpers or intermediate shapes, so the implementation can be refactored freely.
- **Seam 1, core (Vitest via `vp test`)**:
  - The cross-group overview: the net across EUR groups only; groups without `meId` excluded and reported with a `null` balance; owed / owes / settled status; activity ordering and limit; To settle direction and counterparty.
  - Settlements: "mark as paid" zeroes the pair's balances and doesn't change total spent or categories; deleting it restores them.
  - `meId`: set on create, changed by `setMe`, cleared when that member is removed, absent on old serialized data.
  - `formatCentsParts`: positive, negative (true minus), zero, rounding.
  - Prior art: the existing split/reducer tests in the core package, which build state through the reducer and assert on `summarizeGroup`.
- **Seam 2, theme (existing theme CSS test)**:
  - The stale-file check covers the new variables.
  - Light and dark key parity covers the new colours.
  - New contrast cases composite translucent `glass` over `canvas` (alpha blend computed in the test) and require `fg` and `fgMuted` ≥ 4.5:1 in both palettes.
  - Recipe tests check that `glassCard` / `navItem` variants merge correctly.
  - Prior art: the existing contrast and recipe tests in the theme package.
- **No UI test seam.** Screens are checked visually against the canvas in light and dark: web through Playwright screenshots (playwright-core with the local Chrome), mobile in Expo Go. Every phase must pass `pnpm ready`.

## Out of Scope

- Currency conversion, or any net that mixes currencies.
- Search, Invite, user accounts, sync or sharing.
- Member Wallet settle-up cards (direction C).
- Bundling the Inter font.
- Real blur on Android (revisit after profiling on a low-end device).
- Expo Router or any router on mobile.
- Moving web to `react-native-web`.
- Animated orbs.
- Changes to splitting, debt simplification or storage beyond the additive `meId` and settlement `kind` fields.

## Further Notes

- These decisions go against the source doc's non-goals in two places, and both are additive: an optional `meId` on `Group` and a settlement `kind` on `Expense` that `summarizeGroup` excludes from totals. Without them the screens can't say "you" or offer "Mark as paid". Old data loads unchanged.
- "Net across N groups" counts EUR groups with `meId` set. If a user has no such groups, the hero shows "All settled" with 0 and a hint to pick who you are.
- Suggested ticket order, from the design doc's phases:
  1. Theme tokens.
  2. Core primitives: `meId`, settlement kind, overview, `formatCentsParts`.
  3. Platform primitives.
  4. Mobile screens and web screens, in parallel.
  5. Polish and the README "Styling" update.

## Comments

- 2026-11-27: Implemented on branch `glass-ui` (tip cb1d939). Code review decision: USD and GBP put the symbol before the amount (`$12.00`, `−£5.00`); € stays after. All agreed deviations are listed in `docs/specs/glass-ui.md` → Deviations.
