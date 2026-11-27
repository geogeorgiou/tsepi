# 03: Web Frosted Forest dashboard and group page

**What to build:** The web app looks like canvas artboard `WebHome`.

- **Side navigation:** a glass side nav with the same icons and active pill as mobile. It stacks above the content below about 840 px.
- **Dashboard:** a hero panel with the 72 px net balance and labelled action pills (Add expense filled primary), a responsive grid of group cards each with a category bar, and the Recent activity and To settle panels (every transfer involving me across groups).
- **Group page:** the mobile Group layout in a centred 720 px column, or two columns on wide screens.

See `.scratch/glass-ui/spec.md` and the Web sections of `docs/specs/glass-ui.md`. Build on the primitives and the overview from 01.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The `SideNav` shell follows the flex-wrap layout from the design doc, with a 1360 px max width and stacking below about 840 px.
- [ ] The dashboard hero, group grid and the Recent activity / To settle panels render from the core overview and match `WebHome`.
- [ ] To settle supports Mark as paid for transfers involving me.
- [ ] The group page restyle covers the hero, member cards, category bar, expense list, add expense, People and Settle up.
- [ ] Icon-only buttons have an `aria-label`, and every control is ≥ 44×44.
- [ ] Playwright screenshots (playwright-core with the local Chrome) of the dashboard and group page in light and dark, at mobile and desktop widths, checked against the canvas.
- [ ] `pnpm ready` is green.
