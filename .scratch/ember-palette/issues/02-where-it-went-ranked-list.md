# 02: "Where it went" as a ranked list

Status: ready-for-agent

**Blocked by:** None. It can run alongside 01, but merge 01 first so the screenshots use Ember.

**What to build:** On the group page of both apps, replace the segmented category bar and its two-column legend with a ranked list. Each row, biggest category first, shows the category tile, name, percentage, amount, and a thin bar relative to the biggest category. See `.scratch/ember-palette/spec.md`, section _"Where it went": ranked list_, and _Testing Decisions → Core / Web_. Match artboard `WhereRanked` and the "Where it went" card in `GroupEmber`: https://claude.ai/artifact/AYb1GN7Y4ozu4aRXC3mKEm

- [ ] Core: pure `rankCategories(summary)` → `{ category, totalCents, percent, barRatio }[]` (plus a `<1%` flag), exported, with unit tests
- [ ] Web `GroupPage`: ranked list in the existing glass card, `<ul aria-label="Spending by category">`, bars `aria-hidden`; old bar and legend removed (`CategoryBar` itself stays for the dashboard cards)
- [ ] Mobile `GroupPage`: the same rows with flex only; each row is one accessible element with a spoken label; bars hidden from accessibility
- [ ] Rows reuse `CategoryTile` exactly as `ExpenseRow` does; text uses text tokens; only the bar fill uses the swatch
- [ ] Section still hidden with categories off or no categories
- [ ] `GroupPage.test.tsx` covers order, row content and the list label
- [ ] Visual check against `GroupEmber` in light and dark (Playwright on web, Expo Go on mobile, or noted as not possible)
- [ ] `pnpm ready` is green

## Comments
