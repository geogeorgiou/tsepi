# Where existing comment knowledge goes

Type: grilling
Status: resolved
Blocked by:

## Question

About 30 JS/TS files (core, web, mobile, theme incl. `tokens.ts` with ~35 comments, `metro.config.js`, `index.ts`, `css.d.ts`, tests) plus `styles.css`/`global.css` carry comments that the ban removes. For each kind (doc comments on core types and functions, design notes in theme tokens, config explanations like the Metro/pnpm note, JSX section labels like "Top bar"/"Hero", the Hermes `crypto` note now carried by a lint message), does the knowledge go to a README section, to clearer names in code, or nowhere? Which README sections receive it, and is any of it an ADR?

## Answer

Inventory (excluding `uniwind-types.d.ts`): 198 comments in 43 files — core docs 42, theme notes 43, app component docs 50, JSX section labels 20, inline why 17, config 10, tests 8, platform gotchas 4 (+4 inside mobile `ui.tsx` docs), roadmap 2, one `eslint-disable` (→ `oxlint-disable-next-line`, ticket 05). About half restate code.

**Rule**: a comment gets a destination only if it carries knowledge the code cannot show (a reason, an outside fact, a contract, a source). Everything else is deleted.

**Deleted, nowhere**: all restating comments; 20 JSX section labels and `---------- X ----------` dividers (no extra component extraction); colour-role and hue one-liners in `tokens.ts`, inline-style notes in `recipes.ts`; pixel-size notes (tab bar, floating bar, SideNav, nav item); a11y/behaviour notes visible in code on both platforms (mobile has no component tests; ticket 06 list unchanged, no `CategoryBar` test); duplicated web/mobile twin docs; `main.tsx` private-mode note; StatusBar "auto", web `App` fallback/scroll-to-top, "same hook as web form", "remember custom categories".

**README** (implementation issue 8 writes all of it, once):

- Styling: glass rules (fallbacks, never nest, `pill` uses flat fill because glass never nests); new "Tokens and recipes" subsection: `tokens.ts` single source generating committed `theme.css` (a test fails if stale), text contrast checked against glass composited over canvas, swatches ≥4.5:1 with white text, T-shirt font-size names so class merging recognises them, `swatchAt` by position so neighbours never clash, orb geometry for a ~390px phone scaled up on web, recipe rules (RN-safe classes only, explicit `flex`, slots because RN can't style text through a container); artboard → page lines (`WebHome` → `HomePage`, `Group` → `GroupPage`).
- How React Native builds work → "Platform notes": iOS one Sheet per screen (no second Modal while one dismisses); Android has no Reduce transparency and blur is costly → solid glass by default; RN has no CSS blur → SVG orb gradients; RN has no `<select>`; third-party components need `withUniwind`; Uniwind must be the outermost Metro wrapper; Expo SDK 52+ auto-detects the pnpm workspace; Uniwind defines `light` only on mobile, `styles.css` defines it for web.
- How reuse works / Layout: shared core with thin renderers (only storage differs), one theme source for both platforms, hash routing on web (real links, Back works), state navigation with no router on mobile.
- Ideas for after the MVP: Groups tab, search, profile.

**Implementation issue 9**:

- `GLOSSARY.md` (root): group, member, "me", expense, settlement, paid, share, net, transfer, balance word, overview net, category, swatch.
- `docs/adr/0001`–`0005`: currencies never summed (overview net EUR groups with "me" only); money format deliberately not locale-aware (U+2212 minus, fixed separators); settlements stored as `kind: "settlement"` expenses; swatch colour by list position, category migrations append only; greedy debt simplification, leftover cents to first members.
- Names: mobile sheet state kept apart from `open` as e.g. `sheetContent` (GroupScreen, HomeScreen); mobile Android-back handler named for what it does.
- Tests: `money.test` cases for separator rules; `store.test` `deserialize` fallback for unreadable storage; `GroupPage` assertions that split selections stay valid when members change and new members join the split; test fixture/scenario comments become `describe`/`it` or constant names; theme contrast test's reason in its test name.
- Strip all comments (CSS by hand), enable the rule.

**Kept**: Hermes `crypto` note only in the lint message (ticket 05); generated "do not edit" header (`css.ts` string literal, `theme.css` output) exempt from CSS hand-removal. Integer cents and optional "me"/legacy data live in the glossary and tests, not ADRs.

## Comments

### Grilling round 1 (accepted)

Q1 restating comments deleted; Q2 section labels dropped, no extraction; Q3 terms → `GLOSSARY.md`, invariants → test names; Q4 config notes → README sections, gotchas → lint message where a rule exists; Q5 contracts → tests, cross-cutting glass rules → README Styling.

### Grilling round 2 (accepted, after inventory)

Q6 theme rules → README Styling "Tokens and recipes"; Q7 "Platform notes" list in README; Q8 five ADRs, rest to README/glossary; Q9 inline why → names, tests, README roadmap or deleted; Q10 test comments → names; Q11 generated header kept.

### Grilling round 3 (accepted)

Q12 mobile and web contract notes deleted, ticket 06 unchanged; Q13 size notes deleted, artboard lines in README; Q14 README knowledge in issue 8, rest in issue 9; Q15 13 glossary terms.
