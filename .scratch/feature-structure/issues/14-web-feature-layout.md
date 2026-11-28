# Web feature layout

Type: task
Status: ready-for-human
Blocked by: 12, 13

## What to build

Move `apps/web/src` into `src/app/` and `src/features/{shared,home,group}` per the web half of the file table in `issues/01-feature-inventory.md` (Answer). Behaviour stays identical, and the tests from issue 13 must stay green throughout.

See `spec.md` → Layout.

- Split `ui.tsx` into one file per component and delete it, with no barrel:
  - primitives → `features/shared/components/`
  - `useColorScheme` → `features/shared/hooks/`
  - `SideNav`, `NavLink`, `BrandMark`, `Orbs` → `app/components/`
  - file-private helpers stay with their component (`pill`/`pillIntent` with `PillButton`, `InsideGlass` with `Glass`, `tabular` with `Money`)
- `routes.ts` → `features/shared/utils/routes.ts`. `App.tsx` → `app/App.tsx`. `main.tsx` and `styles.css` stay.
- Home:
  - `Dashboard` → `home/page/HomePage.tsx`
  - `NewGroupForm` → `home/components/NewGroupForm.tsx`, plus a `home/page/NewGroupPage.tsx` page shell that navigates on create
  - `GroupCard`, `ActivityRow`, `TransferRow` → `home/components/`
  - `home/index.ts` exports `HomePage` and `NewGroupPage`
- Group:
  - `GroupView` → `group/page/GroupPage.tsx`
  - `Card`, `ExpenseRow`, `OptionsMenu`, `People`, `AddExpense` → `group/components/`
  - `reveal` with `ADD_ID`/`SETTLE_ID` → `group/utils/reveal.ts`
  - `group/index.ts` exports `GroupPage`
- Move each test from issue 13 beside its file under its final name: `HomePage.test.tsx`, `NewGroupPage.test.tsx` (create → navigated to the group), `GroupPage.test.tsx`, `routes.test.ts`, `app/App.test.tsx`, and the shared component tests.
- Add `group/utils/reveal.test.ts`:
  - add → its first input is focused
  - settle → `settle-up-heading` is focused
  - unknown id → nothing happens
- Repoint the web `required` rule to `apps/web/src/app/App.tsx`.
- Leave comments as they are. Issue 17 strips them.

## Acceptance criteria

- [x] Web's file tree matches ticket 01, and the test files match the list in ticket 06.
- [x] `ui.tsx`, `Dashboard.tsx`, `GroupView.tsx` and root `NewGroupForm.tsx` are gone.
- [x] All web tests pass, including `reveal.test.ts`.
- [x] `pnpm lint:boundaries` is green with web isolation and the `app/` rules in force.
- [ ] `pnpm ready` is green. A manual check of the dashboard, the new group page and a group page in the dev server matches the current app.

## Comments

All code criteria met and `pnpm ready` is green. Left for a human: the manual dev-server check of the dashboard, new group page and a group page.
