# 04: Derive expense-form members instead of syncing them, and drop the old API

Status: ready-for-agent

**Blocked by:** 01, 02, 03

**What to build:** Remove the member-sync effect from `useExpenseForm` by working out the split and payer at render
from the current members. Then delete the temporary no-argument `useFairshare()` once no app uses it. See
`.scratch/zustand-store/spec.md`, sections _Expense form_ and _Testing Decisions_.

- [ ] `useExpenseForm` has no `useEffect`; `splitAmong` state is replaced by `excludedIds`; the payer falls back
      to the first member when the chosen one is gone
- [ ] Return shape unchanged; web and mobile `AddExpense` need no edits
- [ ] `useExpenseForm` tests: member added mid-draft is included; removed member is dropped; removing the chosen
      payer falls back to the first member; an exclusion survives another member being added
- [ ] The no-argument `useFairshare()` overload, the legacy `Ctx` type and `dispatch` are removed from
      `@fairshare/core/react`
- [ ] Grep for `useFairshare()` and `dispatch(` in `apps/` finds nothing (test seed helpers excepted)
- [ ] `pnpm ready` is green

## Comments
