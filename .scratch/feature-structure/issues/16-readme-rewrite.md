# README rewrite

Type: task
Status: resolved
Blocked by: 12, 14, 15

## What to build

Rewrite `README.md` for the new layout and tooling, and write into it all the README-bound knowledge that ticket 08 takes out of comments. README is written once, here. Issue 17 only deletes the comments.

See `spec.md` → Docs, and the README list in `issues/08-comment-knowledge.md` (Answer).

- **Layout:** a tree showing `src/app/`, `src/features/<feature>/{components,hooks,utils,page}/`, `features/shared/`, the core public entries, and colocated tests.
- **How reuse works:**
  - shared core with thin renderers: only the `StorageAdapter` differs by platform
  - one theme source for both platforms
  - hash routing on web (real links, Back works); state navigation with no router on mobile
  - the boundary rules in plain words: a feature imports itself and `shared`; `app/` imports features through `index.ts`
- **Styling:**
  - glass rules: fallbacks, never nest, flat-fill pills
  - a new "Tokens and recipes" subsection (items in ticket 08)
  - artboard → page lines: `WebHome` → `HomePage`, `Group` → `GroupPage`
- **How React Native builds work → "Platform notes":** the list in ticket 08.
- **Vite+ in this repo:**
  - `pnpm lint:boundaries` and what it checks
  - swc is needed until TypeScript 7.1, and the `required` rules catch a silent parse failure
  - banned globals
  - comment policy: no comments, only bare lint/ts directives and `/// <reference>`; knowledge goes to README, `GLOSSARY.md` or an ADR
  - test commands (`pnpm test`, per-package `vp test`)
- **Ideas for after the MVP:** add a Groups tab, search and profile.

## Acceptance criteria

- [x] Every README item in ticket 08's Answer appears in README.
- [x] The layout tree matches the actual tree after issues 12, 14 and 15.
- [x] The commands named in README run as described.
- [x] `pnpm ready` is green.

## Comments

Cover the path aliases in the layout section: `#shared/…`, `#features/<name>`, `#test/…` via `package.json` `imports`; relative imports only inside one feature; why each pattern carries an extension (spec → Layout).

README rewritten. Layout tree checked against the tree after issues 12, 14 and 15; `pnpm test`, per-workspace `vp test` and a scoped `vp test src/features/home` run as described. The GLOSSARY.md and docs/adr/ links land with issue 17.
