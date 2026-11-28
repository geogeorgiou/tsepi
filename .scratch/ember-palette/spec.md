# Ember palette and ranked "Where it went"

Status: ready-for-agent

Design canvas: https://claude.ai/artifact/AYb1GN7Y4ozu4aRXC3mKEm. The artboards to match are row **B · Ember** (`MainEmber`, `GroupEmber`, `WebEmber`) and **Where it went · 1 Ranked list** (`WhereRanked`). Each Ember artboard has a `scheme` tweak (dark / light). This spec holds every value the implementer needs. Use the canvas to check the look.

Builds on `.scratch/glass-ui/spec.md` and `docs/specs/glass-ui.md`. The glass recipe, sizes, layouts, fallbacks and the `Money` format do not change.

## Problem Statement

The Frosted Forest restyle works, but its colours don't. Everything carries the same forest green: buttons, the brand mark, links, the active nav pill, the first orb, the "you're owed" balances, and the first member/category swatch. The screens look flat and low-contrast against the glass, and green as "owed" next to orange-red as "owes" is the pair colour-blind users find hardest to tell apart.

The group screen's "Where it went" card doesn't fit what it shows either. The thin segmented bar gives a shape with no numbers. The two-column legend makes you match colours back to the bar, the amounts are squeezed beside the names, there are no percentages, and the legend doesn't read as "biggest first".

## Solution

1. **Ember palette, no green anywhere.** Tangerine `primary` on a deep navy canvas in dark mode, burnt orange on a cool off-white in light mode. Cobalt and magenta are the supporting orb colours. "Owed" becomes sky blue, "owes" becomes pink-red. The two green-ish swatches are replaced. Only token values change, plus a few hard-coded colours outside the tokens.
2. **"Where it went" becomes a ranked list.** One row per category, biggest first: category tile, name, percentage of the group total, amount, and a thin bar whose length is relative to the biggest category. It matches the expense rows below it, so the group screen reads as one family, and it stays readable at any number of categories.

## User Stories

1. As a Fairshare user, I want the app's colours to have more contrast and character than the current green, so that the glass screens feel vivid and crafted.
2. As a user in dark mode, I want a deep navy background with tangerine actions and cobalt/magenta glow, so that the glass panels stand out.
3. As a user in light mode, I want the same Ember identity in a light palette, so that the app is comfortable in daylight and still recognisably the same.
4. As a colour-blind user, I want "owed" and "owes" to use blue and pink-red rather than green and orange-red, so that I can tell them apart. They keep their sign and word, so colour is never the only cue.
5. As a user, I want the active tab and side-nav item marked with an orange pill, so that navigation matches the new brand colour.
6. As a user, I want member avatars and category colours that stay distinct from each other and from the background, so that I can tell people and categories apart.
7. As a user installing the web app or the mobile app, I want the browser theme colour, favicon, splash and app icon background to match the new palette, so that the app looks consistent outside its own screens.
8. As a user in a group with categories on, I want "Where it went" to list categories from biggest to smallest, so that I see at once where most of the money went.
9. As a user, I want each category row to show its share as a percentage and as an amount, so that I get both the proportion and the money.
10. As a user, I want a thin bar under each category sized against the biggest one, so that I can compare categories at a glance without reading numbers.
11. As a user, I want the category rows to use the same tile as my expense rows, so that I recognise a category in both places.
12. As a screen-reader user, I want each category read as one item ("Food, 41 percent, 512.40 €"), with the bars hidden, so that the list makes sense without the visuals.
13. As a user in a group with categories off, or with no expenses yet, I want the section hidden as it is today, so that the screen stays focused.

## Implementation Decisions

### Palette: `packages/theme/src/tokens.ts`

Replace the values only. Keys, types and the rest of the file stay as they are. Every pair checked by `tests/theme-css.test.ts` passes with these values (computed with the test's own formulas; the lowest is `primarySoft`/`primary` in light at 4.72:1).

| Token          | Light                       | Dark                        |
| -------------- | --------------------------- | --------------------------- |
| `canvas`       | `#F2F5FA`                   | `#0B1222`                   |
| `surface`      | `#FFFFFF`                   | `#141C2E`                   |
| `surfaceAlt`   | `#E8EDF5`                   | `#1D2639`                   |
| `border`       | `#D6DDE8`                   | `#2E3A52`                   |
| `fg`           | `#111A2E`                   | `#EAF0FA`                   |
| `fgMuted`      | `#556079`                   | `#9DA8BE`                   |
| `primary`      | `#C2410C`                   | `#FF8A4C`                   |
| `onPrimary`    | `#FFFFFF`                   | `#2A1003`                   |
| `primarySoft`  | `#FFF2EB`                   | `#3A1F12`                   |
| `accent`       | `#2F6BFF`                   | `#5B8CFF`                   |
| `positive`     | `#1A5DC0`                   | `#8CC8FF`                   |
| `negative`     | `#BE1854`                   | `#FF8FA8`                   |
| `danger`       | `#B42318`                   | `#FF7A6E`                   |
| `onSwatch`     | `#FFFFFF`                   | `#FFFFFF`                   |
| `glass`        | `rgba(255, 255, 255, 0.55)` | `rgba(255, 255, 255, 0.07)` |
| `glassStrong`  | `rgba(255, 255, 255, 0.72)` | `rgba(16, 24, 44, 0.55)`    |
| `glassBorder`  | `rgba(255, 255, 255, 0.9)`  | `rgba(255, 255, 255, 0.14)` |
| `glassDivider` | `#DCE2EC`                   | `rgba(255, 255, 255, 0.1)`  |
| `positiveSoft` | `rgba(26, 93, 192, 0.1)`    | `rgba(140, 200, 255, 0.16)` |
| `navActive`    | `rgba(194, 65, 12, 0.14)`   | `rgba(255, 138, 76, 0.34)`  |
| `scrim`        | `rgba(0, 0, 0, 0.35)`       | `rgba(0, 0, 0, 0.55)`       |

Reference contrast on glass composited over canvas: light `fg` 16.6, `fgMuted` 6.0, `positive` 6.0, `negative` 5.8, `primary` 5.0. Dark `fg` 13.8, `fgMuted` 6.6, `positive` 8.9, `negative` 7.3, `primary` 6.7.

**Orbs.** Keep each orb's `size`, `x`, `y` and `blur`. Change `color` and `opacity`:

| Orb | Dark           | Light          |
| --- | -------------- | -------------- |
| 1st | `#FF7A3D`, 0.5 | `#FFB088`, 0.6 |
| 2nd | `#2F6BFF`, 0.5 | `#8DB0FF`, 0.6 |
| 3rd | `#C026D3`, 0.5 | `#F0ABFC`, 0.6 |

**Swatches.** Replace with this order. Slots 0–3 stay in the positions categories already map to (Food indigo, Supermarket amber, Gas blue, the 4th category pink), so the canvas matches the app:

```ts
export const swatches = [
  "#5A5FC8",
  "#9C6414",
  "#3E6FB0",
  "#B5527A",
  "#8A5A00",
  "#7A5CB8",
  "#B4483A",
] as const;
```

All seven keep white text at ≥ 4.7:1 (the existing swatch test). In this order every neighbouring pair also passes the dataviz palette checks (colour-blind separation and normal-vision distance) on both Ember glass surfaces. If you change the order, re-check it.

**Regenerate** `packages/theme/theme.css` with `pnpm --filter @fairshare/theme gen` and commit it. The stale-CSS test fails otherwise.

### Hard-coded colours outside the tokens

| File                          | Change                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `apps/web/index.html`         | `theme-color` light `#2E6B4F` → `#C2410C`, dark `#141917` → `#0B1222`                                        |
| `apps/web/public/favicon.svg` | rect fill `#2E6B4F` → `#C2410C` (keep the white ⅓). Drop the embedded `<metadata>` block                     |
| `apps/mobile/app.json`        | splash `backgroundColor` `#F6F3EC` → `#F2F5FA`; Android `adaptiveIcon.backgroundColor` `#2E6B4F` → `#C2410C` |

Then grep `apps/` and `packages/` (excluding `node_modules`, `dist`, `theme.css`, `tokens.ts`) for `#[0-9A-Fa-f]{6}` and for the old values `2E6B4F`, `6CC197`, `6CD39A`, `3A7A5C`, `327A7A`, `141917`, `F6F3EC`. Nothing should remain.

### Wording that says "green"

- `packages/theme/tests/theme-css.test.ts`: rename the test "active nav item gets the green pill…" to "…gets the primary pill…".
- `docs/specs/glass-ui.md` _Visual rules_: the orbs are "`primary`, cobalt and magenta" (not "`primary`, `accent` and swatch blue `#3E6FB0`"), and the active item is "an orange (`navActive`) pill". In _Token changes_, update the `glassDivider`, `positiveSoft` and `navActive` rows to the values above, and add one line at the top: "Palette updated to Ember, see `.scratch/ember-palette/spec.md`".
- README _Styling_: if it names a colour, use the token name, not "green".

### "Where it went": ranked list

Both apps, in the group page's existing "Where it went" block (web `apps/web/src/features/group/page/GroupPage.tsx`, mobile `apps/mobile/src/features/group/page/GroupPage.tsx`). It stays inside the same glass card and shows under the same conditions as today: categories on and at least one category.

- **Header:** unchanged. "Where it went" (`h2` on web, `H2` on mobile) with "N categories" / "1 category" as a caption.
- **Order:** `summary.byCategory` is already sorted by `totalCents` descending (`summarizeGroup` in core). Render it in that order. Don't re-sort in the apps.
- **Row** (one per category, 10 px vertical padding, a `glassDivider` hairline between rows, none above the first):
  - Left: `CategoryTile` for that category, exactly as `ExpenseRow` uses it (same component, same size).
  - Right, a column with a 7 px gap:
    - Top line, space-between: the name at 15 px / 600 `text-fg`, followed by `· 41%` at 13 px / 500 `text-fg-muted`. Then the amount through `Money` at 15 px / 700 `text-fg`.
    - Bar: 6 px tall, fully rounded. The track is `fg` at 8% (`bg-fg/8`, the same idea as `CategoryBar`'s empty state). The fill width is `totalCents / maxTotalCents` (the biggest category = 100%), coloured with `categorySwatch(category)` as an inline style, like today.
- **Percentage:** `Math.round(totalCents / summary.totalCents * 100)`. Show `<1%` when it rounds to 0 but isn't 0. The percentages are allowed to add up to 99 or 101. Don't adjust them.
- **Text colours:** names, percentages and amounts use text tokens only, never the swatch colour. The swatch appears only on the bar.
- **Remove** the segmented bar and the two-column legend from both group pages. Web `CategoryBar` stays: the dashboard's group cards still use it.
- **Shared logic:** add a small pure helper in core next to `summarizeGroup`, for example `rankCategories(summary)`, that returns `{ category, totalCents, percent, barRatio }[]`, so both apps get the same maths. Export it from the core entry points the apps already import from.
- **Accessibility:**
  - Web: a `<ul aria-label="Spending by category">`. Each `<li>` is read in order as name, percentage, amount. The bar is `aria-hidden="true"`.
  - Mobile: each row is one accessible element (`accessible`, with `accessibilityLabel` "Food, 41 percent, 512.40 €"). The bar has `importantForAccessibility="no"` / `accessibilityElementsHidden`.
- **Uniwind:** the mobile row uses flex only (no grid, no hover), as the recipes rule requires.
- **Not in scope:** tapping a category to filter the expense list. Leave it out. It's a candidate follow-up.

## Testing Decisions

- **Theme:** the existing tests (stale CSS, palette parity, WCAG pairs, glass contrast, swatch white text) must pass unchanged apart from the renamed nav-pill test. Add one test: no `palettes` value and no `swatches` entry has a green hue. Convert each hex value (and each `rgba` with its colour part) to HSL and assert its hue is outside 75°–165° whenever saturation is above 15%. That guards the brief "no green".
- **Core:** unit tests for `rankCategories`: keeps the input order; `barRatio` is 1 for the first and proportional for the rest; percentages round; `<1%` case (expose it as `percent: 0` plus a `tiny: true` flag, or similar); empty input gives `[]`; a `totalCents` of 0 doesn't divide by zero.
- **Web:** update `GroupPage.test.tsx`. The "Where it went" heading tests stay. Add: rows render in descending order with name, percentage and `Money` amount; the list has the label "Spending by category"; the section is absent with categories off (existing test).
- **Visual:** Playwright screenshots of the web dashboard and group page in light and dark, compared by eye with `WebEmber` and `GroupEmber` on the canvas. Mobile: check the Home and Group screens in Expo Go if a device is available. Otherwise say so in the ticket comments, as 01 of glass-ui did.
- `pnpm ready` is green.

## Out of Scope

- Layout, spacing, type, the glass recipe and the fallbacks: unchanged.
- The Nebula and Citrus Plum explorations on the canvas: reference only, not built.
- Tap-to-filter on categories, and any new data in "Where it went" (per-person category shares).
- Dashboard group cards keep their thin `CategoryBar`, with the new swatch colours.
