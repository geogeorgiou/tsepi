# 4. Category swatches come from list position, and category migrations only append

Status: accepted

## Context

Categories need colours that are distinct from their neighbours and that don't jump around. Hashing the name can
give two adjacent categories the same colour. Ordering by spending reorders the breakdown whenever an expense is
added.

## Decision

A category's colour is `swatchAt(categorySwatchIndex(group, category))`: its position in the group's `categories`
list. A category not in the list takes the next slot. When a default category is added to groups saved before it
existed, it is **appended** on load, never inserted, and custom categories are appended too.

## Consequences

- Neighbouring categories never share a colour, and colours stay put when spending changes the breakdown order.
- Reordering, inserting into or removing from a group's category list would recolour existing categories, so any
  future migration must keep existing positions.
- Members keep using `swatchFor(name)`, a stable colour from the name, because they have no fixed order to follow.
