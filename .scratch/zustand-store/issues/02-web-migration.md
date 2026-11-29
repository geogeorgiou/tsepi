# 02: Move the web app to selectors and named actions

Status: resolved

**Blocked by:** 01

**What to build:** Change every web call to `useFairshare()` / `dispatch(...)` to use selectors and named actions,
so that web components re-render only for the state they use. See `.scratch/zustand-store/spec.md`, section
_Apps_.

- [x] `App`: selects only what it needs; `if (!ready) return null` becomes `useHydrated()`; the missing-group
      redirect and scroll effects stay
- [x] `OptionsMenu`, `People`, `GroupPage`, `NewGroupForm` and `TransferRow` call `useFairshareActions()` instead
      of `dispatch`
- [x] No web code calls the no-argument `useFairshare()` or names `dispatch` (test seed helpers may still use
      `reducer`)
- [x] Existing web tests pass with no change to what they assert
- [ ] App checked in the browser: create a group, add an expense, settle, delete, then reload and the data is kept
- [x] `pnpm ready` is green

## Comments

- 2026-11-29: `App` selects `groups.length === 0` and "route's group is missing" as two booleans, so it re-renders
  only when those flip (plus `useOverview` for the nav). `GroupPage` keeps a local `setMe` wrapper over
  `actions.setMe`. Web tests unchanged and green. Not done: the by-hand browser run (no browser here).
