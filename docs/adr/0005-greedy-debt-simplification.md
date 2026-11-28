# 5. Greedy debt simplification, with leftover cents to the first members

Status: accepted

## Context

Settle up turns everyone's net into a short list of "X pays Y" transfers. Finding the true minimum number of
transfers is NP-hard in general. Equal splits rarely divide evenly into cents (€10 / 3), and shares must add up to
the exact amount or nets drift by a cent.

## Decision

- `simplifyDebts` is greedy: debtors and creditors are each sorted once, largest first. The first debtor pays the
  first creditor as much as they can, and whoever is settled steps aside for the next one in their list, until
  everyone is settled. It produces at most n − 1 transfers for n members.
- `splitEqually` gives each member the floor of the equal part and hands the leftover cents out one by one to the
  first members in the split's order.

## Consequences

- Transfers are deterministic and fast, and usually minimal for the small groups this app serves. Rare cases may
  show one more transfer than the optimum.
- Shares always sum to the exact expense amount. The same members, in the same order, always absorb the extra cent.
