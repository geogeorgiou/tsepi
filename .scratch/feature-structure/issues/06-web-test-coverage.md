# Web test coverage

Type: grilling
Status: resolved
Blocked by:

## Question

Under the settled layout (see Feature inventory and file placement) and the Web component test setup, which web files get tests: which `shared/components`, which `home`/`group` components and pages, plus `shared/utils/routes.ts` and `group/utils/reveal.ts`? How deep does each go (render + key interactions vs full flows through `FairshareProvider`), and what counts as done for this effort (file list, or a coverage threshold enforced in `pnpm ready`)? Do the new core files (`categoryInitials`, status labels, hooks) get tests too?

## Answer

Done means a fixed file list (below), recorded in the spec. No coverage threshold, no `@vitest/coverage-v8`.

```
apps/web/src/
  test/setup.ts                        jest-dom + afterEach(cleanup) (ticket 04)
  test/renderWithFairshare.tsx         FairshareProvider + in-memory StorageAdapter;
                                       seed: (dispatch) => void via real actions; returns state (for generated ids)
  app/App.test.tsx                     hash routing home → new → group; NavLink aria-current="page"
  features/shared/components/Glass.test.tsx   nested Glass renders plain box
  features/shared/components/Money.test.tsx   plain vs hero, hero aria-label, signed
  features/shared/components/Chip.test.tsx    button + aria-pressed when clickable, span otherwise, ✓ when selected
  features/shared/utils/routes.test.ts        href round-trip via useRoute (encoded ids, add/settle, unknown → home), navigate
  features/group/utils/reveal.test.ts         add → first input focused, settle → settle-up-heading, unknown id no-op
  features/home/page/HomePage.test.tsx        empty state; seeded groups + status label; activity and transfer rows
  features/home/page/NewGroupPage.test.tsx    create group → added and navigated to it
  features/group/page/GroupPage.test.tsx      add/remove member, set me, add expense (split toggles, custom category),
                                              delete group (confirm stubbed true/false), category tracking toggle
packages/core/src/features/
  group/utils/categoryInitials.test.ts
  overview/utils/summarizeOverview.test.ts    + status labels
```

- Untested by design: other shared components (`Button`, `ActionButton`, `Field`, `Input`, `Select`, `Avatar`, `Tile`, `IconCircle`, `PillButton`, `CategoryBar`, `IconButton`), feature components (covered via page flows), `SideNav`, `BrandMark`, `Orbs`, `main.tsx`, `useColorScheme`.
- Core hooks (`useFairshare`, `useOverview`, `useGroup`, `useExpenseForm`) are covered only through web page tests; core tests stay Node-only, no Testing Library in core.
- `src/test/` is its own boundary zone: only `*.test.ts(x)` may import it (dependency-cruiser: non-test files ✗ `src/test/`).
- `reveal.test` stubs `scrollIntoView` only if happy-dom lacks it.

## Comments

### Grilling round 1 (accepted)

Q1 file list over threshold; Q2 shared tests only for Glass, Money, Chip; Q3 page-level flows through FairshareProvider, no feature-component test files; Q4 routes + reveal unit tests; Q5 pure core additions tested, core hooks via web only; Q6 one App routing test.

### Grilling round 2 (accepted)

Q7 helper in `src/test/` as test-only zone; Q8 seed via real dispatched actions.
