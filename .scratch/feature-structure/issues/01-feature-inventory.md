# Feature inventory and file placement

Type: grilling
Status: resolved
Blocked by:

## Question

Which features exist (candidates: `groups`, `expenses`, `balances`/settle-up, `activity`, `categories`, `shared`), and where does every current file and export in `packages/core/src`, `apps/web/src` and `apps/mobile/src` land? Includes: where the app shell lives (web router `routes.ts`/`App.tsx`/`SideNav`, mobile `App.tsx`/`TabBar`), which app logic is platform-neutral and moves to core, and what each feature's `index.ts` exposes to the app root.

## Answer

Screen-shaped features (web `home`, `group`; mobile adds `activity`, `settle-up`), shell in `src/app/`, everything generic in `shared`. Rounds 1–2 in Comments hold the reasoning; round 3 confirmed this placement and merged `me.test` + `settlement.test` into `store.test.ts` (describe blocks verbatim). Every colocated test imports from its neighbour file, not `../src/index`.

```
packages/core/src/
  index.ts                      re-exports non-React (shared, overview, group)
  react.ts                      was react.tsx; re-export only (package.json exports updated)
  features/
    shared/
      types.ts                  <- types.ts
      utils/money.ts            <- money.ts            + money.test.ts       <- tests/money.test
      utils/balanceWord.ts      <- balance.ts          + balanceWord.test.ts <- tests/balance.test
      utils/split.ts            <- split.ts            + split.test.ts       <- tests/split.test
      utils/store.ts            <- store.ts            + store.test.ts       <- tests/me.test + tests/settlement.test
      utils/context.ts          <- react.tsx Ctx + FairshareContext
      components/FairshareProvider.tsx  <- react.tsx FairshareProvider, StorageAdapter
      hooks/useFairshare.ts     <- react.tsx useFairshare
    overview/
      utils/summarizeOverview.ts <- overview.ts (+ status labels) + summarizeOverview.test.ts <- tests/overview.test
      hooks/useOverview.ts      <- react.tsx useOverview
    group/
      utils/categoryInitials.ts <- web GroupView categoryInitials
      hooks/useGroup.ts, useExpenseForm.ts <- react.tsx
  (tests/ deleted)

apps/web/src/
  main.tsx, styles.css          stay (Vite entry, localStorage adapter)
  app/App.tsx                   <- App.tsx
  app/components/{SideNav,NavLink,BrandMark,Orbs}.tsx <- ui.tsx
  features/
    shared/utils/routes.ts      <- routes.ts
    shared/hooks/useColorScheme.ts <- ui.tsx
    shared/components/{Glass,Money,ActionButton,Button,Field,Input,Select,Chip,Avatar,
                       Tile,IconCircle,PillButton,CategoryBar,IconButton}.tsx <- ui.tsx
    home/index.ts               exports HomePage, NewGroupPage
    home/page/HomePage.tsx      <- Dashboard.tsx
    home/page/NewGroupPage.tsx  <- NewGroupForm.tsx page shell
    home/components/{NewGroupForm,GroupCard,ActivityRow,TransferRow}.tsx
    group/index.ts              exports GroupPage
    group/page/GroupPage.tsx    <- GroupView.tsx
    group/components/{Card,ExpenseRow,OptionsMenu,People,AddExpense}.tsx
    group/utils/reveal.ts       reveal + ADD_ID/SETTLE_ID

apps/mobile/
  index.ts                      stays
  src/css.d.ts, global.css, uniwind-types.d.ts  stay
  src/app/App.tsx               <- App.tsx (AsyncStorage adapter)
  src/app/components/{TabBar,Orbs}.tsx <- ui.tsx (TabItem with TabBar)
  src/features/
    shared/types.ts             GroupIntent
    shared/hooks/{useScheme,usePalette,useReduceTransparency,useFloatingBar}.ts <- ui.tsx
    shared/components/{Glass,Card,Money,ActionButton,H1,H2,Muted,Button,Field,Input,Chip,
                       Dropdown,Avatar,IconButton,Sheet,TabPage,ActivityRow,TransferRow}.tsx
    shared/utils/rowClass.ts    <- rows.tsx rowClass
    home/page/HomePage.tsx      <- HomeScreen.tsx
    home/components/NewGroupForm.tsx
    group/page/GroupPage.tsx    <- GroupScreen.tsx
    group/components/{People,AddExpense}.tsx
    activity/page/ActivityPage.tsx   <- OverviewTabs ActivityScreen
    settle-up/page/SettleUpPage.tsx  <- OverviewTabs SettleScreen
    each feature: index.ts exporting its page
```

## Comments

### Grilling round 1 (accepted)

- Features are screen-shaped, not domain-shaped: `page/` lives in a feature and features import only themselves + `shared`, so a page can only compose its own feature. Web: `home`, `group`. Mobile: `home`, `group`, `activity`, `settle-up` (last two mobile-only tabs). Mobile `ActivityRow`/`TransferRow` go to `shared/components/`.
- App shell lives in `src/app/` (outside `features/`): web `App.tsx` + `components/{SideNav,NavLink,BrandMark}.tsx`; mobile `App.tsx` (with the AsyncStorage adapter) + `components/TabBar.tsx`. `app/` may import any feature's `index.ts` and `shared`; no feature imports `app/`. Entries stay put: web `src/main.tsx` (localStorage adapter), mobile `index.ts`. Web `routes.ts` → `features/shared/utils/routes.ts`; mobile `GroupIntent` → `shared`. Adds an `app` zone to boundary rules.
- A feature's `index.ts` exports only what `app/` mounts: its page component(s) and their prop types. `shared` has no `index.ts`; imported by deep path. dependency-cruiser enforces `app/` → feature only via `index.ts`.
- Core: `shared` = `types`, `money`, `balanceWord`, `store` (reducer, `createId`, categories, `deserialize`), `split` (`splitEqually`, `simplifyDebts`, `summarizeGroup`, `categorySwatchIndex`), and the provider half of `react.tsx` (`FairshareProvider`, `useFairshare`, `StorageAdapter`). `overview` = `summarizeOverview` + `useOverview`. `group` = `useGroup` + `useExpenseForm`. `src/index.ts` and the react entry stay as public entries re-exporting features. Tests follow code (`overview.test` → `overview/`, rest → `shared/`). Feature isolation is per package; apps see core as a flat API.
- Moves to core: `categoryInitials` (web `GroupView`) and the overview status labels ("You're owed overall" / "You owe overall" / "All settled", duplicated in `Dashboard` and `HomeScreen`). Stay in apps: className maps (`STATUS.className`/`pill`, `tone`, `amountTone`, `TONE`), web `reveal`, sheet titles. Swapping web `tone`/`amountTone` for theme `balanceTone` is out of scope (styling dedupe).

### Grilling round 2 (accepted)

- New group lives in `home` on both platforms: `home/components/NewGroupForm.tsx`; web adds a second page `home/page/NewGroupPage.tsx` for `#/new`; web `home/index.ts` exports both pages.
- Pages are named `<Feature>Page.tsx`: `HomePage`, `GroupPage`, `ActivityPage`, `SettleUpPage`, web `NewGroupPage`.
- Every generic `ui.tsx` primitive goes to `shared/components` (hooks to `shared/hooks`) regardless of consumer count; shell-only pieces go to `app/components` (web `SideNav`, `NavLink`, `BrandMark`, `Orbs`; mobile `TabBar` + `TabItem`, `Orbs`). File-private helpers stay with their component (`pill`/`pillIntent`/`PillIntent` with `PillButton`, `InsideGlass` with `Glass`, `tabular` with `Money`).
- Feature-local helpers each get a file: web `group/components/{Card,ExpenseRow,OptionsMenu,People,AddExpense}.tsx`, `group/utils/reveal.ts` (+ `ADD_ID`/`SETTLE_ID`); web `home/components/{GroupCard,ActivityRow,TransferRow}.tsx`; mobile `group/components/{People,AddExpense}.tsx`, `home/components/NewGroupForm.tsx`; mobile `TabPage` → `shared/components/TabPage.tsx`. Small constants stay in the one file using them; move to `utils/` only when two files in the feature need them.
- Core: `shared/types.ts` at feature root (new convention: `types.ts` allowed at a feature root); feature types live beside their code. `shared/utils/{money,balanceWord,store,split,context}.ts`, `shared/components/FairshareProvider.tsx`, `shared/hooks/useFairshare.ts`; `overview/utils/summarizeOverview.ts` (+ status labels), `overview/hooks/useOverview.ts`; `group/utils/categoryInitials.ts`, `group/hooks/{useGroup,useExpenseForm}.ts`. `src/index.ts` re-exports non-React code; `src/react.tsx` → `src/react.ts` re-export only, `package.json` exports updated.
