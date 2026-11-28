# Mobile feature layout

Type: task
Status: ready-for-human
Blocked by: 12

## What to build

Move `apps/mobile/src` into `src/app/` and `src/features/{shared,home,group,activity,settle-up}` per the mobile half of the file table in `issues/01-feature-inventory.md` (Answer). Behaviour stays identical. Mobile has no component tests (out of scope), so a manual run on a simulator is the check.

See `spec.md` → Layout.

- `App.tsx` (with its AsyncStorage adapter) → `app/App.tsx`. `TabBar` (with `TabItem`) and `Orbs` → `app/components/`.
- `ui.tsx` primitives → `features/shared/components/`, which also takes `TabPage`, `ActivityRow` and `TransferRow` from `rows.tsx`.
- Hooks `useScheme`, `usePalette`, `useReduceTransparency` and `useFloatingBar` → `shared/hooks/`.
- `rowClass` → `shared/utils/rowClass.ts`. `GroupIntent` → `shared/types.ts`.
- Home: `HomeScreen` → `home/page/HomePage.tsx`, and its new-group form → `home/components/NewGroupForm.tsx`.
- Group: `GroupScreen` → `group/page/GroupPage.tsx`, with `group/components/{People,AddExpense}.tsx`.
- `OverviewTabs` splits into `activity/page/ActivityPage.tsx` and `settle-up/page/SettleUpPage.tsx`.
- Every feature has an `index.ts` that exports its page. `index.ts`, `css.d.ts`, `global.css` and `uniwind-types.d.ts` stay where they are.
- Repoint the mobile `required` rule to `apps/mobile/src/app/App.tsx`.
- Leave comments as they are. Issue 17 strips them.

## Acceptance criteria

- [x] Mobile's file tree matches ticket 01. `ui.tsx`, `rows.tsx`, `OverviewTabs.tsx` and the root screen files are gone.
- [x] `pnpm lint:boundaries` is green with mobile isolation and the `app/` rules in force.
- [ ] The app starts in the iOS simulator. The Home, Activity and Settle up tabs work, and so do a group's add-expense and People sheets.
- [x] `pnpm ready` is green.

## Comments

Path aliases landed with issues 12–14 (spec → Layout). Give mobile an `imports` map in `apps/mobile/package.json` like web's: `#shared/components/*` → `./src/features/shared/components/*.tsx`, `#shared/hooks/*` and `#shared/utils/*` → `*.ts`, `#shared/types` → `./src/features/shared/types.ts`, `#features/*` → `./src/features/*/index.ts`. The `no-restricted-imports` rule already applies to mobile, so `../../` imports won't lint. Metro 0.87 resolves subpath imports, and the mobile export already bundles core's `#shared/…` imports.

Code criteria met: tree matches ticket 01, `imports` map added, `required` rule repointed, `pnpm ready` green (iOS and Android bundles export). Left for a human: the iOS simulator run of the Home, Activity and Settle up tabs and a group's add-expense and People sheets.
