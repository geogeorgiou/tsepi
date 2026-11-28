# Web test setup and tests

Type: task
Status: ready-for-agent
Blocked by: 11

## What to build

Component and page tests for `apps/web`, written against today's files before the web move, so they act as the refactor's safety net. Issue 14 moves and renames them.

See `spec.md` → Tests, `issues/04-web-test-setup.md`, `issues/06-web-test-coverage.md` (file list and flows), and `research/04-web-test-setup.md`.

- Setup:
  - dev dependencies `@testing-library/react@16.3.3`, `@testing-library/dom@10.4.2`, `@testing-library/user-event@14.6.13`, `@testing-library/jest-dom@8.0.0` and `happy-dom@21.0.4` (then `vp fmt pnpm-workspace.yaml`)
  - `test: { environment: "happy-dom", setupFiles: ["./src/test/setup.ts"] }` in `apps/web/vite.config.ts`
  - `"test": "vp test"` script
- `src/test/setup.ts` imports `@testing-library/jest-dom/vitest` and registers `afterEach(cleanup)`.
- `src/test/renderWithFairshare.tsx` wraps in `FairshareProvider` with an in-memory `StorageAdapter`. It takes `seed: (dispatch) => void` that dispatches real actions, and returns state so tests can read the generated ids.
- Add a dependency-cruiser rule: non-test files ✗ `apps/web/src/test/`.
- Tests, at today's paths. Each one gets its final name in issue 14.
  - `src/Glass.test.tsx`, `src/Money.test.tsx`, `src/Chip.test.tsx`, importing from `./ui`. Behaviours as in ticket 06.
  - `src/routes.test.ts`: `href` round-trips through `useRoute` (encoded ids, `add`/`settle`, unknown hash → home); `navigate` updates `location.hash`.
  - `src/Dashboard.test.tsx` (future `HomePage`): seeded groups with status label, activity rows, transfer rows.
  - `src/NewGroupForm.test.tsx` (future `NewGroupPage`): create a group, which is added and calls `onCreated` with its id.
  - `src/GroupView.test.tsx` (future `GroupPage`):
    - add and remove a member, set "me"
    - add an expense: equal split, toggle members, custom category
    - split selections stay valid when members change, and new members join the split
    - delete a group with `confirm` stubbed true and false
    - turn category tracking on and off
  - `src/App.test.tsx`:
    - no groups → new-group form (the empty state)
    - hash routing home → new → group
    - `NavLink` `aria-current="page"` on the active item

## Acceptance criteria

- [ ] `vp run -r test` runs web tests alongside core and theme.
- [ ] Every flow listed above has a test, and all pass.
- [ ] No stubs besides `confirm` (and `scrollIntoView` only if happy-dom lacks it).
- [ ] Importing `src/test/` from a non-test file fails `lint:boundaries`. Check with a throwaway import.
- [ ] `pnpm ready` is green.
