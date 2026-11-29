# 02: Move the web app to selectors and named actions

Status: ready-for-agent

**Blocked by:** 01

**What to build:** Change every web call to `useFairshare()` / `dispatch(...)` to use selectors and named actions,
so that web components re-render only for the state they use. See `.scratch/zustand-store/spec.md`, section
_Apps_.

- [ ] `App`: selects only what it needs; `if (!ready) return null` becomes `useHydrated()`; the missing-group
      redirect and scroll effects stay
- [ ] `OptionsMenu`, `People`, `GroupPage`, `NewGroupForm` and `TransferRow` call `useFairshareActions()` instead
      of `dispatch`
- [ ] No web code calls the no-argument `useFairshare()` or names `dispatch` (test seed helpers may still use
      `reducer`)
- [ ] Existing web tests pass with no change to what they assert
- [ ] App checked in the browser: create a group, add an expense, settle, delete, then reload and the data is kept
- [ ] `pnpm ready` is green

## Comments
