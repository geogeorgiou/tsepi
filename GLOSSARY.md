# Glossary

Domain terms used in code, tests and UI copy. Money is always integer cents, never floats.

**Group**
People who share costs, with a name and one currency (EUR, USD or GBP). Every amount in a group is in that
currency. A group can opt in to tracking categories.

**Member**
A person in a group, by name. A member can be removed only while no expense references them, as payer or in a
split.

**"me"**
The member who is the person using this device (`meId`). It is picked on create or later in the group. Until then,
and on data saved before "me" existed, the group has no personal balance and stays out of the overview net.

**Expense**
Money one member paid that is split equally among at least two members of the group (`splitAmong`), so a group
needs two members before it can have one. `expenseSchema` enforces this in the form and the reducer. It counts toward
the group total, categories, paid and share. Expenses saved before the rule existed may split among one member and
still load.

**Settlement**
A recorded payback ("Mark as paid"): `from` paid `to` back outside the app. Stored as an expense with
`kind: "settlement"`, where `paidBy` is who paid and `splitAmong` is `[who received]` (ADR 0003). It moves
balances but isn't spending, so it is left out of totals, categories, paid and share. It is deleted like an expense.
An expense without `kind` is an ordinary expense, which covers all data saved before settlements existed.

**Paid**
What a member paid out of pocket for expenses.

**Share**
What a member consumed: the sum of their equal parts of the expenses they are split into. Leftover cents go to the
first members of the split, so shares always add up to the exact amount (ADR 0005).

**Net**
A member's balance in a group: paid − share, adjusted by settlements. Positive means the member is owed money
("gets back"); negative means they owe money.

**Transfer**
A suggested payment "X pays Y" that settles nets. `simplifyDebts` produces the list (ADR 0005); "Mark as paid" on
a transfer records a settlement for it.

**Balance word**
The word shown next to a signed balance so colour is never the only cue: "get back" / "owe" for me, "gets back" /
"owes" for anyone else, "settled" at zero. `balanceWord` returns the code (`getBack`, `owe`, `getsBack`, `owes`,
`settled`) and the apps translate it.

**Overview net**
My net summed across groups, shown as "Net across N groups". It covers only EUR groups that have "me" set, because
currencies are never added together (ADR 0001). Its status code is `owed`, `owes` or `settled`, shown as
"You're owed overall", "You owe overall" or "All settled".

**Category**
An optional label on an expense, used when the group tracks categories. Each group starts with the built-in
categories Food, Supermarket and Gas, saved as the ids `food`, `supermarket` and `gas` and translated on display.
Choosing "Other…" (`other`) reveals a free-text field, and a custom entry is remembered in the group's list as
typed; one that matches a built-in id in any casing is saved as that id. Expenses without a category are grouped as
"Misc" (`misc`) in the breakdown. In the expense list each category shows an emoji (`categoryEmoji`): 🍽️ Food,
🛒 Supermarket, ⛽ Gas, 🏷️ any custom category, 🧾 no category.

**Swatch**
A colour from the theme's rotating palette, used for avatars, group tiles and categories. Members get a stable
colour from their name (`swatchFor`). Categories get one by their position in the group's list (`swatchAt`), so
neighbours never clash and colours stay put when spending reorders the breakdown (ADR 0004).
