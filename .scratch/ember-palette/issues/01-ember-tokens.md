# 01: Ember palette in tokens and app shells

Status: ready-for-agent

**Blocked by:** None (can start immediately)

**What to build:** Swap the forest-green palette for Ember on web and mobile, in light and dark. Today's screens pick it up through the tokens with no layout changes. See `.scratch/ember-palette/spec.md`, sections _Palette_, _Hard-coded colours outside the tokens_, _Wording that says "green"_ and _Testing Decisions → Theme_. Match canvas row B · Ember: https://claude.ai/artifact/AYb1GN7Y4ozu4aRXC3mKEm

- [ ] `tokens.ts`: light and dark palette values, orb colours and opacities, swatch list, exactly as in the spec
- [ ] `theme.css` regenerated and committed
- [ ] `index.html` theme colours, `favicon.svg`, and the `app.json` splash and adaptive-icon colours updated
- [ ] The grep for old hex values in `apps/` and `packages/` comes back empty
- [ ] Theme test: nav-pill test renamed; new "no green hue" test for palettes and swatches
- [ ] `docs/specs/glass-ui.md` and the README updated where they name green or the old values
- [ ] Playwright screenshots of web Home and Group in light and dark look like `WebEmber` / `GroupEmber`; mobile checked in Expo Go, or noted as not possible
- [ ] `pnpm ready` is green

## Comments
