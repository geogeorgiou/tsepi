# 01: Core Zustand store, persist and hooks

Status: resolved

**Blocked by:** None (can start immediately)

**What to build:** A per-provider Zustand vanilla store in `@fairshare/core` over the existing `reducer`, with
`persist` in place of the provider's load/save effects, plus the new hooks. The apps keep working without changes
thanks to the old no-argument `useFairshare()`. See `.scratch/zustand-store/spec.md`, sections _Store_,
_React bindings_ and _Testing Decisions_, and `docs/adr/0006-zustand-store-over-domain-reducer.md`.

- [x] `zustand` v5 added to the catalog and to `@fairshare/core` dependencies
- [x] Vanilla store factory with one named action per `Action` (except `hydrate`), each one calling `reducer`;
      `createGroup` returns the new id
- [x] `persist` with `createJSONStorage(StorageAdapter)`, `partialize` to `{ version, groups }`, migration of the
      old bare-`AppState` format, fallback to `initialState` on bad data, and `hydrate` run on load
- [x] `FairshareProvider` creates the store once and has no `useReducer`/`useEffect` left
- [x] `useFairshare(selector)`, `useFairshareActions()` and `useHydrated()` exported from `@fairshare/core/react`
- [x] The no-argument `useFairshare()` still returns `{ state, ready, dispatch, createGroup }` (temporary, removed
      in 04)
- [x] `useGroup` and `useOverview` are selector-based
- [x] `useExpenseForm` calls `addExpense` from `useFairshareActions()` (its effect stays until 04)
- [x] `renderWithFairshare` rewired so `saved()` reads the persist envelope; its API is unchanged
- [x] Store tests from the spec added; existing reducer and web tests pass unchanged
- [ ] Existing saved data checked by hand: load the web app with a pre-change `fairshare:v1` value in
      localStorage, and the groups are still there
- [x] `pnpm ready` is green

## Comments

- 2026-11-29: Store in `features/shared/utils/fairshareStore.ts`; actions live under `state.actions` so
  `useFairshareActions()` is one stable object and `partialize` drops them. The adapter wrapper swallows load/save
  errors and turns bad JSON into "no data" itself, because a throwing `getItem` leaves persist's `hasHydrated` false
  forever. Old bare `AppState` is wrapped as `{ state, version: 0 }` and migrated; `merge` checks it with
  `isAppState` (shared with `deserialize`) and runs `hydrate`. Sync adapters still hydrate synchronously, so web
  never renders an empty first frame. depcruise `core-only-react` now allows `zustand`. Not done: the by-hand browser
  check of pre-change localStorage (no browser here); the "loads old bare-AppState data" store test covers that path.
