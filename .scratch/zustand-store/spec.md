# Zustand store over the domain reducer

Status: ready-for-agent

Decision record: `docs/adr/0006-zustand-store-over-domain-reducer.md`.

## Problem Statement

All app state reaches components through one React Context in `FairshareProvider`, so every consumer re-renders on
any change. Components build `dispatch({ type, ... })` objects by hand. Loading and saving are two hand-written
effects plus a `ready` flag. The expense form copies group members into local state and patches the copy with an
effect whenever the members change.

## Solution

Put a Zustand vanilla store, created per provider, on top of the existing `reducer`. Components select only the
state they need and call named actions. `persist` replaces the load/save effects, and the expense form works out
its member-dependent fields at render instead of syncing them.

## User Stories

1. As a developer, I want components to subscribe to only the state they use, so that editing one group doesn't
   re-render screens about another.
2. As a developer, I want named actions (`addExpense(groupId, expense)`), so that call sites are short, typed and
   easy to search.
3. As a user upgrading, I want my existing groups to still be there after the update, so that the storage change is
   invisible to me.
4. As a user adding an expense, I want a member added or removed while I'm filling in the form to be reflected
   straight away (new members included in the split, removed ones dropped, payer reset if they were removed), as it
   is today.
5. As a developer writing tests, I want `renderWithFairshare` to work as it does today, so that page tests don't
   need rewriting.

## Implementation Decisions

### Store (`packages/core`)

- `zustand` (v5) is added to `@fairshare/core` dependencies via the pnpm catalog.
- `reducer`, `Action`, `initialState`, `createId` and `deserialize` keep their current behaviour and tests.
- A vanilla store factory (e.g. `createFairshareStore(storage)`) goes in the core entry point. Its state is
  `AppState` plus named actions, one per `Action` except `hydrate`. Each action is
  `set((s) => reducer(s, { type, ... }))`. `createGroup(name, memberNames, currency?, me?)` makes the id with
  `createId()` and returns it.
- `persist` wraps the store:
  - `storage`: `createJSONStorage` around the given `StorageAdapter`. The adapter already owns its key
    (`fairshare:v1` on both apps), so persist's `name` is passed along but ignored by today's adapters.
  - `partialize`: save only `{ version, groups }`.
  - Old format: saved data is a bare `AppState` with no `state` key. Read it as `{ state: raw, version: 0 }` and
    migrate. Anything that fails the checks `deserialize` does falls back to `initialState`.
  - `merge`/`onRehydrateStorage`: run the result through the reducer's `hydrate` action, so missing default
    categories are still added on load.
  - Load and save errors are swallowed, as they are today.

### React bindings (`packages/core/src/react.ts`)

- `FairshareProvider({ storage, children })` creates the store once (a `useState` initialiser) and puts it in
  context.
- `useFairshare(selector)` = `useStore(store, selector)`. Ticket 01 also keeps the **no-argument** form, which
  returns the old `{ state, ready, dispatch, createGroup }`, so the apps keep compiling while they move over.
  Ticket 04 removes it.
- `useFairshareActions()` returns the actions object, which keeps the same identity across renders.
- `useHydrated()` returns true once `persist` has finished loading (`hasHydrated` / `onFinishHydration`).
- `useGroup(id)` selects `groups.find(g => g.id === id)` and memoises `summarizeGroup` on that group.
  `useOverview` selects `groups` and memoises `summarizeOverview`.

### Apps

- Every `useFairshare()` / `dispatch(...)` call site moves to selectors and named actions. Web: `App`,
  `OptionsMenu`, `People`, `GroupPage`, `NewGroupForm`, `TransferRow`. Mobile: `People`, `GroupPage`,
  `NewGroupForm`, `HomePage`, `SettleUpPage`.
- Web `App`'s `if (!ready) return null` becomes `useHydrated()`. Its missing-group redirect effect stays.
- Out of scope, unchanged: the scroll, reveal, outside-click, Android back-button and reduce-transparency effects,
  and all UI/navigation state.

### Expense form (`useExpenseForm`)

- Delete the `membersKey` effect.
- Replace `splitAmong` state with `excludedIds` state. The split is `memberIds.filter(id => !excluded.has(id))`.
  `toggleSplitMember` adds or removes from `excludedIds`. Submitting resets it to empty.
- `paidBy` state keeps the user's pick. The payer in use is the pick if it's still a member, otherwise
  `memberIds[0] ?? ""`.
- The hook's return shape stays the same (`fields.splitAmong`, `fields.paidBy`, `set.*`), so web and mobile
  `AddExpense` don't change.
- Submitting calls `addExpense` from `useFairshareActions()`.

## Testing Decisions

- Existing reducer tests (`store.test.ts`) stay as they are.
- New core tests for the store:
  - named actions give the same state as the reducer
  - `createGroup` returns the id it made
  - persist round-trip through an in-memory `StorageAdapter`
  - old bare-`AppState` saved data loads with default categories added
  - broken or wrong-version data falls back to `initialState`
  - a sync adapter and an async adapter both finish hydrating
- New core tests for `useExpenseForm`:
  - a member added mid-draft is included in the split
  - a removed member drops out
  - removing the chosen payer falls back to the first member
  - excluding someone survives another member being added
- `renderWithFairshare` keeps its public API (`seed`, `state`, `saved()`). Only its insides change. `saved()` must
  read the persist envelope.
- `pnpm ready` is green after every ticket.

## Out of Scope

- Moving UI or navigation state into the store.
- Changing the domain rules in the reducer.
- Undo/redo, devtools, or syncing between tabs.
