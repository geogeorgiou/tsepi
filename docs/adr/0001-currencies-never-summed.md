# 1. Currencies are never summed

Status: accepted

## Context

Each group has one currency. The home screen and web dashboard show one "Net across N groups" figure. Adding a
USD balance to a EUR balance would need exchange rates, which the app doesn't have and which change daily.

## Decision

The overview net (`summarizeOverview`) covers only EUR groups that have "me" set. Groups in other currencies and
groups without "me" still appear as group cards, with their own balance in their own currency, but don't count
toward the net or its group count.

## Consequences

- The net is always exact and never depends on a rate.
- Someone with only USD groups sees a net of zero across 0 groups. Supporting a home currency or conversion would
  replace this decision.
