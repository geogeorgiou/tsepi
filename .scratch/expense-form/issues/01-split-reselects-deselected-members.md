# Changing members re-selects people left out of the split

Type: bug
Status: resolved
Blocked by:

## What happens

In the add-expense form, untick someone under "Split equally between", then add or remove any member of the group. Everyone you unticked is ticked again. The expense then splits among people the user had deliberately left out, unless they notice and untick them again.

The bug is in shared core, so web and mobile both have it.

Repro (web, any group with Ana, Ben, Cleo):

1. In Add expense, tap "✓ Ben" so Ben is no longer in the split.
2. In People, add "Dan" (or remove a member nobody's expense refers to).
3. The split chips read "✓ You, ✓ Ben, ✓ Cleo, ✓ Dan". Expected: "✓ You, Ben, ✓ Cleo, ✓ Dan".

## Cause

`packages/core/src/features/group/hooks/useExpenseForm.ts`, in the effect that keeps selections valid when members change:

```ts
const kept = s.filter((id) => memberIds.includes(id));
const added = memberIds.filter((id) => !s.includes(id));
return [...kept, ...added]; // new members join the split by default
```

`added` is meant to be "members who are new to the group", but it is computed as "members not in the split". A member you unticked is also "not in the split", so every membership change brings them back. The fix needs the previous member list (a ref, say) to tell new members apart from unticked ones.

## What to build

- Only members who weren't in the group before join the split when members change.
- Removed members still drop out of the split, and `paidBy` still falls back to the first member when the payer is removed.
- After a successful submit, the split still resets to everyone (current behaviour, keep it).

## Acceptance criteria

- [x] A test in `apps/web/src/features/group/page/GroupPage.test.tsx` runs the repro above (untick Ben → add Dan → Ben stays unticked, Dan ticked) and then removes a member and checks that Ben is still unticked. Core hooks are tested through web pages only (spec `feature-structure` → Tests).
- [x] The existing "keeps the split valid when members change, and new members join it" test still passes.
- [x] `pnpm ready` passes.

## Comments

Found while writing the web page tests for `feature-structure` issue 13. That work kept behaviour identical by design, so the test there avoids this case rather than locking it in.

- 2026-11-29: Fixed by `zustand-store` ticket 04: `useExpenseForm` no longer has the member-sync effect. It keeps
  the unticked members in `excludedIds` and derives the split at render, so no ref to the old member list was
  needed. Added "keeps someone unticked from the split when members are added or removed" to
  `GroupPage.test.tsx`. The `zustand-store` spec also asked for core `useExpenseForm.test.tsx` hook tests, which
  break this ticket's "core hooks are tested through web pages only" rule; they were kept on purpose.
