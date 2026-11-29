# 03: Move the mobile app to selectors and named actions

Status: resolved

**Blocked by:** 01

**What to build:** Change every mobile call to `useFairshare()` / `dispatch(...)` to use selectors and named
actions. Saving through AsyncStorage now goes through `persist`. See `.scratch/zustand-store/spec.md`, section
_Apps_.

- [x] `People`, `GroupPage`, `NewGroupForm`, `HomePage` and `SettleUpPage` call selectors and
      `useFairshareActions()` instead of `dispatch`
- [x] Wherever the app used `ready`, it now uses `useHydrated()`
- [x] `tab`, `open` and the Android back-button effect in `App.tsx` are untouched (UI state stays local)
- [x] No mobile code calls the no-argument `useFairshare()` or names `dispatch`
- [x] The async AsyncStorage adapter hydrates correctly. Check in Expo Go that pre-change data survives the update,
      or note that this wasn't possible
- [x] `pnpm ready` is green

## Comments

- 2026-11-29: `HomePage` uses `useHydrated()` and selects `groups.length === 0`; `SettleUpPage` selects `groups` to
  find each group's `meId`. Expo Go check wasn't possible (no device here). Async hydration is covered by the core
  store tests "finishes hydrating later with an async adapter" and "swallows load and save errors" (rejecting
  promises), and the old bare-`AppState` migration test applies to AsyncStorage the same way.
