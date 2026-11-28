# 02: "Where it went" as a ranked list

Status: ready-for-agent

**Blocked by:** None. It can run alongside 01, but merge 01 first so the screenshots use Ember.

**What to build:** On the group page of both apps, replace the segmented category bar and its two-column legend with a ranked list. Each row, biggest category first, shows the category tile, name, percentage, amount, and a thin bar relative to the biggest category. See `.scratch/ember-palette/spec.md`, section _"Where it went": ranked list_, and _Testing Decisions → Core / Web_. Match artboard `WhereRanked` and the "Where it went" card in `GroupEmber`: https://claude.ai/artifact/AYb1GN7Y4ozu4aRXC3mKEm

- [x] Core: pure `rankCategories(summary)` → `{ category, totalCents, percent, barRatio }[]` (plus a `<1%` flag), exported, with unit tests
- [x] Web `GroupPage`: ranked list in the existing glass card, `<ul aria-label="Spending by category">`, bars `aria-hidden`; old bar and legend removed (`CategoryBar` itself stays for the dashboard cards)
- [x] Mobile `GroupPage`: the same rows with flex only; each row is one accessible element with a spoken label; bars hidden from accessibility
- [x] Rows reuse `CategoryTile` exactly as `ExpenseRow` does; text uses text tokens; only the bar fill uses the swatch
- [x] Section still hidden with categories off or no categories
- [x] `GroupPage.test.tsx` covers order, row content and the list label
- [x] Visual check against `GroupEmber` in light and dark (Playwright on web, Expo Go on mobile, or noted as not possible)
- [x] `pnpm ready` is green

## Comments

- Built: `rankCategories(summary)` in core (`shared/utils/rankCategories.ts`, exported from `@fairshare/core`), returning `{ category, totalCents, percent, barRatio, tiny }`. Both group pages render the ranked list from it. Web uses `<ul aria-label="Spending by category">` with `aria-hidden` bars. On mobile each row is one `accessible` element labelled e.g. "Food, 71 percent, 502.40 €" ("less than 1 percent" for tiny shares), with the bar hidden from accessibility.
- Visual: Playwright screenshots of the web group page (desktop and phone width, light and dark) were checked against `WhereRanked`/`GroupEmber`. They were taken before 01 landed on `ember-palette`, so the colours are still Frosted Forest; the layout matches. Mobile was not checked in Expo Go (no device available to the agent). The mobile row's `bg-fg/8` track and the `text-[15px]` sizes are unverified on device but pass the Expo export build.
- Review fixes: moved `rankCategories` (+ test) to `features/group/utils/` beside `categoryEmoji`, since only the group feature uses it. `rankCategories` now drops zero-total categories, and both apps use its result for the rows and the "N categories" caption (web used to count `summary.byCategory` unfiltered; mobile filtered itself). New `shareText` ("41%" / "<1%") and `spokenShare` ("41 percent" / "less than 1 percent") in `group/utils/categoryShare.ts` replace the inline `tiny` checks in both apps and the mobile accessibility label. Font sizes: the shared scale (`packages/theme`) has no 15px or 13px size (it goes `xs` 12, `sm` 14, `md` 16), so the rows keep the spec's `text-[15px]` / `text-[13px]`; `gap-[7px]` also stays, as the spec sets it. The web ranked-row test now checks the name, percentage and amount in each row with `within(row).getByText(...)` instead of the raw `textContent`, which included the aria-hidden tile emoji.
- Visual: post-merge Ember screenshots were retaken in `/Users/geogeorgiou/.claude/jobs/d8ec364b/tmp/shots-02/`.
