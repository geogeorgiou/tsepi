# 3. Settlements are stored as expenses with `kind: "settlement"`

Status: accepted

## Context

"Mark as paid" records that one member paid another back outside the app. The record has to move both balances,
show up in the group's list and activity, and be deletable to undo a mistake. Saved data has a single `version: 1`
shape with no migrations.

## Decision

A settlement is an `Expense` with `kind: "settlement"`: `paidBy` is who paid and `splitAmong` is `[who received]`.
`summarizeGroup` applies it to nets but leaves it out of totals, categories, paid and share. An expense with no
`kind` is an ordinary expense.

## Consequences

- Existing saved data needs no migration: every expense saved before settlements existed has no `kind` and reads as
  an ordinary expense.
- Listing, ordering and deleting reuse the expense code paths.
- Every place that sums spending must exclude settlements, so new summaries have to check `kind`.
