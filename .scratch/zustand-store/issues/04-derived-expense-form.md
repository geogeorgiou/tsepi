# 04: Derive expense-form members instead of syncing them, and drop the old API

Status: resolved

**Blocked by:** 01, 02, 03

**What to build:** Remove the member-sync effect from `useExpenseForm` by working out the split and payer at render
from the current members. Then delete the temporary no-argument `useFairshare()` once no app uses it. See
`.scratch/zustand-store/spec.md`, sections _Expense form_ and _Testing Decisions_.

- [x] `useExpenseForm` has no `useEffect`; `splitAmong` state is replaced by `excludedIds`; the payer falls back
      to the first member when the chosen one is gone
- [x] Return shape unchanged; web and mobile `AddExpense` need no edits
- [x] `useExpenseForm` tests: member added mid-draft is included; removed member is dropped; removing the chosen
      payer falls back to the first member; an exclusion survives another member being added
- [x] The no-argument `useFairshare()` overload, the legacy `Ctx` type and `dispatch` are removed from
      `@fairshare/core/react`
- [x] Grep for `useFairshare()` and `dispatch(` in `apps/` finds nothing (test seed helpers excepted)
- [x] `pnpm ready` is green

## Comments

- 2026-11-29: `useExpenseForm` keeps `pickedPayer` and `excludedIds` (a `Set`) as state and derives `paidBy` and
  `splitAmong` at render. Hook tests live in `useExpenseForm.test.tsx`; core's `vite.config.ts` now has a `node`
  project for `*.test.ts` and a `happy-dom` project for `*.test.tsx`, so `@testing-library/react`, `react-dom` and
  `happy-dom` are core devDependencies. depcruise `core-only-react` is scoped to `packages/core/src/` so the config
  file may import `vite-plus`. README notes the state setup and the two test projects. `dispatch(` in `apps/` now
  only appears in web test seed helpers.
