# Core feature layout

Type: task
Status: ready-for-agent
Blocked by: 11

## What to build

Move `packages/core/src` into `src/features/{shared,overview,group}` per the core half of the file table in `issues/01-feature-inventory.md` (Answer). Colocate the tests and add the two new core exports. Behaviour stays identical. Apps keep importing the flat `@fairshare/core` and `@fairshare/core/react`.

See `spec.md` → Layout and Tests.

- `src/index.ts` re-exports the non-React code from the features. `src/react.tsx` becomes `src/react.ts` (re-export only), and the `package.json` `exports` entry for `./react` is updated.
- Split `react.tsx`:
  - `shared/utils/context.ts`
  - `shared/components/FairshareProvider.tsx` (with `StorageAdapter`)
  - `shared/hooks/useFairshare.ts`
  - `overview/hooks/useOverview.ts`
  - `group/hooks/{useGroup,useExpenseForm}.ts`
- Tests move from `tests/` to colocated files that import their neighbour, and `tests/` is deleted:
  - `money` → `shared/utils/money.test.ts`
  - `balance` → `shared/utils/balanceWord.test.ts`
  - `split` → `shared/utils/split.test.ts`
  - `me` + `settlement` → `shared/utils/store.test.ts`, describe blocks verbatim
  - `overview` → `overview/utils/summarizeOverview.test.ts`
- New: `group/utils/categoryInitials.ts`, moved from web `GroupView`, with `categoryInitials.test.ts`. Overview status labels ("You're owed overall" / "You owe overall" / "All settled") go in `summarizeOverview.ts`, with tests in `summarizeOverview.test.ts`.
- Switch the callers: web `GroupView` uses core `categoryInitials`. Web `Dashboard` and mobile `HomeScreen` use the core status labels, and className maps stay in the apps.
- Repoint the core `required` rule to `packages/core/src/features/shared/types.ts`.
- Leave comments as they are. Issue 17 strips them.

## Acceptance criteria

- [ ] Core's file tree matches ticket 01. `packages/core/tests/` is gone.
- [ ] Every existing core test still passes from its colocated file, with no test removed.
- [ ] `categoryInitials` and the status labels have tests, and no app still holds its own copy.
- [ ] `pnpm lint:boundaries` is green with core feature isolation now in force.
- [ ] `pnpm ready` is green, and both apps run unchanged.
