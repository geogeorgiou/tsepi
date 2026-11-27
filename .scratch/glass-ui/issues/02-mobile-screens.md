# 02: Mobile Frosted Forest screens

**What to build:** The mobile app looks like canvas artboards `Main` and `Group`.

- **Home:** the hero net across your EUR groups with its status pill, the Add / Settle / New group actions (Add and Settle open a group picker when there's more than one group), the group carousel, and the latest 3 activity items.
- **Tab bar:** a floating glass tab bar with white icons and a green active pill. Content scrolls under it with about 112 px of bottom padding.
- **Group screen:** the restyled screen with a top bar, hero with "You get back" / "Your share" pills, the member balance cards row, the "Where it went" bar (only when categories are on), the expense list (long-press delete stays), and a floating Settle up / Add expense bar.
- **Sheets and Settle up:** add-expense and People move into bottom sheets, and Settle up is a glass list.

Navigation stays state-based; no router.

See `.scratch/glass-ui/spec.md` and the screen sections of `docs/specs/glass-ui.md`. Build on the primitives and the overview from 01.

**Blocked by:** 01

**Status:** resolved

- [x] The Home screen matches artboard `Main` and renders from the core overview. A group without "me" shows the prompt instead of a balance.
- [x] The group picker appears for Add and Settle when there's more than one group, and is skipped for exactly one.
- [x] Floating `TabBar`: 64 px tall, 52×44 items, accessible labels. Items without a destination are omitted. Search and Invite are hidden.
- [x] The Group screen matches artboard `Group`. Member cards scroll sideways when there are more than 3. The category section is hidden when tracking is off.
- [x] Add-expense and People open in bottom sheets from the floating bar and the options menu.
- [x] The Settle up glass list is phrased from my side, with Mark as paid.
- [x] Every control is ≥ 44×44, and icon-only buttons have an `accessibilityLabel`.
- [ ] Checked in light and dark in Expo Go (iOS and Android) against the canvas.
- [x] `pnpm ready` is green.

## Comments

- 2026-11-27: Implemented on branch `glass-ui` (commits ee9ba41..39b6c84, merge a03f31f; review fixes merge cb1d939). Not done: Expo Go visual check on iOS/Android; Uniwind compilation of new arbitrary classes unverified. Deviations recorded in `docs/specs/glass-ui.md` → Deviations.
