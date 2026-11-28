# Comment ban and knowledge relocation

Type: task
Status: resolved
Blocked by: 16

## What to build

Move the rest of the comment knowledge (glossary, ADRs, names, tests), strip every comment, and turn on the `fairshare/no-comments` oxlint rule. Behaviour stays identical.

See `spec.md` → Comment ban, `issues/05-lint-rule-lists.md` (allowed and banned directives), `issues/08-comment-knowledge.md` (Answer: destinations), and `research/02-oxlint-capabilities.md` §2 (plugin template).

- **`GLOSSARY.md` (root):** group, member, "me", expense, settlement, paid, share, net, transfer, balance word, overview net, category, swatch.
- **`docs/adr/`:**
  - `0001` currencies never summed (overview net covers only EUR groups with "me" set)
  - `0002` money format deliberately not locale-aware (U+2212 minus, fixed separators)
  - `0003` settlements stored as `kind: "settlement"` expenses
  - `0004` swatch colour by list position, with category migrations append-only
  - `0005` greedy debt simplification, with leftover cents to the first members
- **Names:** a mobile sheet-content state kept apart from `open` (e.g. `sheetContent`, in group and home pages), and a mobile Android-back handler named after what it does.
- **Tests:**
  - `money.test` cases for the separator rules (both present → last is decimal; commas only → "12,50" is decimal, "1,234" is thousands)
  - a `store.test` case: `deserialize` falls back to empty state on unreadable data
  - test fixture and scenario comments become `describe`/`it` or constant names
  - the theme contrast test states its reason in its name
- **Plugin:** a local JS plugin with rule `fairshare/no-comments`, registered in root `lint.jsPlugins` and set to `error`. The allowlist is bare-only: `oxlint-disable`, `oxlint-disable-next-line`, `oxlint-disable-line`, `oxlint-enable`, `@ts-expect-error`, `/// <reference .../>`. Everything else is reported, including `eslint-*`, `@ts-ignore`, `@ts-nocheck` and JSDoc. The plugin file itself carries no comments.
- **Strip comments:**
  - all JS/TS, configs and tests
  - core `react` `eslint-disable-next-line` → `oxlint-disable-next-line`
  - CSS comments in `styles.css` and `global.css` by hand
  - keep the generated `theme.css` header and the `css.ts` string literal

## Acceptance criteria

- [x] `GLOSSARY.md` and ADRs `0001`–`0005` exist with the content above.
- [x] Every non-README destination in ticket 08's Answer is done.
- [x] `vp check` reports no `fairshare/no-comments` violations. A throwaway `// note` in any workspace fails `vp check`, while `// oxlint-disable-next-line …` and `// @ts-expect-error` pass.
- [x] `rg -n '//|/\*' --type ts --type js apps packages` finds only the allowed directives, string or regex literals, and URLs.
- [x] `pnpm ready` is green.

## Comments

Done. Plugin at `lint/fairshare-plugin.ts`. Probes: `// note` failed `vp check` in core, theme, web and mobile; `// oxlint-disable-next-line …`, `/* oxlint-disable … */`, `/* oxlint-enable … */`, `// @ts-expect-error` and `/// <reference lib=… />` passed; `-- reason` suffixes, `eslint-*`, `@ts-ignore`, `@ts-expect-error because` and JSDoc were reported. The parse tests moved from `split.test` to `money.test`, beside `parseAmountToCents`. The GroupPage split-selection test already existed from issue 13.
