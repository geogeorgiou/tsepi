# Implementation slicing and rule switch-on order

Type: grilling
Status: resolved
Blocked by: 05

## Question

How is the work cut into implementation issues: one move per package (core, web, mobile) vs one per feature, and where do tooling issues sit (dependency-cruiser + `lint:boundaries`, oxlint globals, comment-ban plugin, oxfmt ignore, web test setup, README)? In what order do lint rules switch on relative to the move, given rules enabled first fail on current code (e.g. move first then enable, or enable with a temporary allowlist that each move issue shrinks)? Each issue must leave `pnpm ready` green.

## Answer

One move issue per package (core → web → mobile); tooling split into small issues; each rule switches on in the issue where it first passes, no temporary allowlist. Every issue leaves `pnpm ready` green. The spec and issue files (`issues/09`–`17`, `Type: task`, `Status: ready-for-agent`, same folder) are written together once the map frontier is empty; the numbers below are their order.

| #   | Issue                                                                                                                                                                                                                                                                                     | Blocked by   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | oxfmt `ignorePatterns` + lint ignore for `apps/mobile/src/uniwind-types.d.ts`; staged hook `--no-error-on-unmatched-pattern`                                                                                                                                                              | —            |
| 2   | oxlint banned globals via root `lint.overrides` (lists from ticket 05)                                                                                                                                                                                                                    | —            |
| 3   | dependency-cruiser: root `@swc/core` (exact), `.dependency-cruiser.cjs` with all module bans + feature/app isolation rules, `lint:boundaries` in `pnpm ready`; `required` rules at today's paths (`main.tsx` → `./App`, `mobile/index.ts` → `./src/App`, `core/src/index.ts` → `./types`) | —            |
| 4   | core move: `src/features/…` per ticket 01, tests colocated, `categoryInitials` + status labels with tests, web/mobile callers switched to them, core `required` rule repointed                                                                                                            | 3            |
| 5   | web test setup (ticket 04) + ticket 06 tests written against today's files (`Dashboard`, `GroupView`, `NewGroupForm`, `ui.tsx`, `routes.ts`, `App`); `src/test/` helpers + test-only zone rule                                                                                            | 3            |
| 6   | web move: tests move/rename with their files, `reveal.test.ts` added (reveal private until now), web `required` rule repointed                                                                                                                                                            | 4, 5         |
| 7   | mobile move, mobile `required` rule repointed                                                                                                                                                                                                                                             | 4            |
| 8   | README rewrite: layout tree, how reuse works, `lint:boundaries`, test commands, swc note                                                                                                                                                                                                  | 4, 6, 7      |
| 9   | comment-ban JS plugin; strip comments and relocate their knowledge per map ticket 08 (CSS by hand); `eslint-disable` → `oxlint-disable-next-line`                                                                                                                                         | 8, ticket 08 |

- Why this order: globals and module bans already pass on current code; feature isolation is vacuous until `features/` exists; `required` rules start at existing paths and each move repoints its own; the comment ban goes last so comment stripping does not collide with file moves and so its knowledge destinations (ticket 08) are settled.
- Tests before the web move act as the refactor's safety net.

## Comments

### Grilling round 1 (accepted)

Q1 one move per package, core issue also switches callers to new core exports; Q2 rules on when they first pass, required rules repointed per move, comment ban last, no allowlist; Q3 web tests before the web move, reveal.test with the move; Q4 nine-issue sequence and blockers; Q5 issues continue at 09 in `issues/`, `Type: task`.

### Grilling round 2 (accepted)

Q6 `src/test/` zone rule lands with the web test issue; Q7 spec and issue files written once the map is complete.
