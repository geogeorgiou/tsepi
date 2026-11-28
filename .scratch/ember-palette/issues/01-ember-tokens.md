# 01: Ember palette in tokens and app shells

Status: ready-for-agent

**Blocked by:** None (can start immediately)

**What to build:** Swap the forest-green palette for Ember on web and mobile, in light and dark. Today's screens pick it up through the tokens with no layout changes. See `.scratch/ember-palette/spec.md`, sections _Palette_, _Hard-coded colours outside the tokens_, _Wording that says "green"_ and _Testing Decisions → Theme_. Match canvas row B · Ember: https://claude.ai/artifact/AYb1GN7Y4ozu4aRXC3mKEm

- [x] `tokens.ts`: light and dark palette values, orb colours and opacities, swatch list, exactly as in the spec
- [x] `theme.css` regenerated and committed
- [x] `index.html` theme colours, `favicon.svg`, and the `app.json` splash and adaptive-icon colours updated
- [x] The grep for old hex values in `apps/` and `packages/` comes back empty
- [x] Theme test: nav-pill test renamed; new "no green hue" test for palettes and swatches
- [x] `docs/specs/glass-ui.md` and the README updated where they name green or the old values
- [x] Playwright screenshots of web Home and Group in light and dark look like `WebEmber` / `GroupEmber`; mobile checked in Expo Go, or noted as not possible
- [x] `pnpm ready` is green

## Comments

- 2026-11-29: Implemented on branch `ember-01`. Token values, orbs and swatches per spec; `theme.css` regenerated; index.html, favicon (metadata dropped) and app.json updated; old-hex grep empty. Added "no green" theme test, renamed nav-pill test. glass-ui.md updated (also its `glassStrong` row); README Styling names no colours, so unchanged. Web screenshots (Home/Group, light/dark) checked by eye against the Ember artboards. Not done: mobile Expo Go check (agent could not run a device).
