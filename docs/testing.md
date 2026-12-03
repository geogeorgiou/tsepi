# Testing

## Runners

| Package                  | Runner                    | Render library                         |
| ------------------------ | ------------------------- | -------------------------------------- |
| `packages/*`, `apps/web` | Vitest (via `vite-plus`)  | `@testing-library/react` + happy-dom   |
| `apps/mobile`            | Jest (`jest-expo` preset) | `@testing-library/react-native` (RNTL) |

Mobile uses Jest because `react-native` ships Flow source and the native-module mocks (Reanimated, Skia,
Expo) target Jest. `pnpm test` runs every package's own `test` script, so both runners sit behind one command.

## What gets unit tested

- **Domain logic** lives in `@tsepi/core` and is tested there. Never re-test it through the UI. If a logic
  case can only be reached through a component, move the logic into core.
- **`*Form.tsx`**: a non-page component that writes domain data (groups, members, expenses, settlements),
  through `useTsepiActions` or a core `use*Form` hook. **Every `*Form.tsx` has a sibling `*.test.tsx`**,
  enforced by `scripts/check-component-tests.js` in `pnpm ready`.
- **`*Page.tsx`**: a screen. Composition only: layout, navigation, sheet/modal state. Store writes are
  delegated to a `*Form` (plain pass-through callbacks are fine). Pages are **not** unit tested; they are
  covered by e2e.
- **Everything else** is presentational (props in, callbacks out) and has no required test. Add one only when
  it carries real branching.
- Preferences (e.g. language pickers) are not domain writes and do not use the `Form` suffix.

## How to write a Form test

- Render through the app's `#test/renderWithTsepi` helper. It seeds the store via reducer actions, uses an
  in-memory storage adapter, and returns `user` and `saved()` (the persisted state). On mobile it is async
  (`await renderWithTsepi(...)`), because RNTL v14 renders asynchronously.
- Forms that take a `group` prop render inside `<WithGroup>{(group) => ...}</WithGroup>`, so they see store
  updates like they do in the app. `seedLisbon()` seeds the standard Ana/Ben/Cleo group with id `g`.
- Assert on behaviour the user sees and on what was saved, not on internals.
- Query by role and accessible label (`getByRole`, `getByLabelText`, `getByText`). If a query cannot find an
  element, fix the component's accessibility props. `testID` is a last resort. On mobile, `Field` passes its
  label to the `Input` or `Dropdown` inside it.
- Mobile: decorative native modules (Skia, blur, confetti, lucide icons) are stubbed globally in
  `apps/mobile/jest.setup.ts`, along with the official Reanimated and AsyncStorage mocks. Tests never mock
  them themselves.

## e2e

User journeys across pages live in `apps/mobile/e2e/` and `apps/web/e2e/` (Maestro and Playwright are the
expected tools; chosen when that work starts). The existing web page tests (`*Page.test.tsx`, `App.test.tsx`)
stay frozen until web e2e exists, then move there. Do not add new page unit tests.
