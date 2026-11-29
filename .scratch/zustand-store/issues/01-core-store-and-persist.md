# 01: Core Zustand store, persist and hooks

Status: ready-for-agent

**Blocked by:** None (can start immediately)

**What to build:** A per-provider Zustand vanilla store in `@fairshare/core` over the existing `reducer`, with
`persist` in place of the provider's load/save effects, plus the new hooks. The apps keep working without changes
thanks to the old no-argument `useFairshare()`. See `.scratch/zustand-store/spec.md`, sections _Store_,
_React bindings_ and _Testing Decisions_, and `docs/adr/0006-zustand-store-over-domain-reducer.md`.

- [ ] `zustand` v5 added to the catalog and to `@fairshare/core` dependencies
- [ ] Vanilla store factory with one named action per `Action` (except `hydrate`), each one calling `reducer`;
      `createGroup` returns the new id
- [ ] `persist` with `createJSONStorage(StorageAdapter)`, `partialize` to `{ version, groups }`, migration of the
      old bare-`AppState` format, fallback to `initialState` on bad data, and `hydrate` run on load
- [ ] `FairshareProvider` creates the store once and has no `useReducer`/`useEffect` left
- [ ] `useFairshare(selector)`, `useFairshareActions()` and `useHydrated()` exported from `@fairshare/core/react`
- [ ] The no-argument `useFairshare()` still returns `{ state, ready, dispatch, createGroup }` (temporary, removed
      in 04)
- [ ] `useGroup` and `useOverview` are selector-based
- [ ] `useExpenseForm` calls `addExpense` from `useFairshareActions()` (its effect stays until 04)
- [ ] `renderWithFairshare` rewired so `saved()` reads the persist envelope; its API is unchanged
- [ ] Store tests from the spec added; existing reducer and web tests pass unchanged
- [ ] Existing saved data checked by hand: load the web app with a pre-change `fairshare:v1` value in
      localStorage, and the groups are still there
- [ ] `pnpm ready` is green

## Comments
