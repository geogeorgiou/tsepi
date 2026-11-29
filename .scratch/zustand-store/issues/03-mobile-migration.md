# 03: Move the mobile app to selectors and named actions

Status: ready-for-agent

**Blocked by:** 01

**What to build:** Change every mobile call to `useFairshare()` / `dispatch(...)` to use selectors and named
actions. Saving through AsyncStorage now goes through `persist`. See `.scratch/zustand-store/spec.md`, section
_Apps_.

- [ ] `People`, `GroupPage`, `NewGroupForm`, `HomePage` and `SettleUpPage` call selectors and
      `useFairshareActions()` instead of `dispatch`
- [ ] Wherever the app used `ready`, it now uses `useHydrated()`
- [ ] `tab`, `open` and the Android back-button effect in `App.tsx` are untouched (UI state stays local)
- [ ] No mobile code calls the no-argument `useFairshare()` or names `dispatch`
- [ ] The async AsyncStorage adapter hydrates correctly. Check in Expo Go that pre-change data survives the update,
      or note that this wasn't possible
- [ ] `pnpm ready` is green

## Comments
