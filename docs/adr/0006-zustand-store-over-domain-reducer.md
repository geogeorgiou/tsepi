# 6. Zustand vanilla store over the domain reducer, one per provider

Status: accepted

## Context

App state is a single `AppState`, changed only by the pure `reducer(state, action)` in `@fairshare/core`.
`FairshareProvider` holds it with `useReducer` and hands `{ state, ready, dispatch, createGroup }` to the apps
through React Context. Two effects in the provider load the state from a `StorageAdapter` and save it after each
change.

This works, but:

- Every context consumer re-renders on any change to any group, because the context value is the whole state.
- Components build action objects by hand (`dispatch({ type: "addExpense", groupId, expense })`) instead of
  calling named actions.
- Loading and saving are hand-rolled effects, with a `ready` flag kept alongside.

The reducer itself is well tested and is also used to seed web tests, so it should not be rewritten.

## Decision

- Add `zustand` to `@fairshare/core`. The reducer and the `Action` union remain the only domain logic. The store's
  named actions (`createGroup`, `addExpense`, `setMe`, …) each call `reducer` and nothing else. `createGroup`
  still makes the id and returns it.
- Build the store with the vanilla `createStore()`, **once per `FairshareProvider`**, not as a module-level
  singleton, and give it to components through context. Each app, and each test render, gets its own store, and
  `<FairshareProvider storage>` keeps its API.
- Load and save through Zustand's `persist` middleware, with `createJSONStorage` around the existing
  `StorageAdapter`. Only `AppState` is saved, never the actions. Saved data written before this change (a bare
  `AppState`) is read and migrated, with the same checks `deserialize` does now.
- The apps get selector hooks from `@fairshare/core/react`: `useFairshare(selector)`, `useFairshareActions()`
  (a stable object that never re-renders) and `useHydrated()` (replaces `ready`). `useGroup` and `useOverview`
  select only what they need. `dispatch` is no longer part of the app-facing API.
- The store holds persisted domain state only. UI and navigation state (mobile tab and open group, web route, form
  drafts) stay local to components.
- Effects that only copy store data into local state are replaced by deriving at render. The expense form's
  member-sync effect is the one case today. Effects that drive things outside React (URL redirect, scroll, focus,
  outside-click, Android back button) stay as effects.

## Consequences

- Components re-render only when the slice they select changes. Selectors must return stable values (select the
  group, then memoise the summary from it), or they will re-render on every change.
- The domain rules stay in one pure, framework-free function. Zustand is a thin binding that could be swapped out
  without touching the reducer or its tests.
- The saved format changes from a bare `AppState` to persist's `{ state, version }` envelope. The migration for the
  old format must stay until no installs can still have it.
- Two state tools now live side by side: Zustand for shared domain state, and React state for everything local. The
  rule for which goes where is the paragraph above.
