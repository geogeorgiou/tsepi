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
  updates like they do in the app. Seeds come from `@tsepi/core/fixtures`, shared with e2e: `seedLisbon()`
  is the standard Ana/Ben/Cleo group with id `g` and me = Ana (`seedLisbon({ me: null })` leaves me unset);
  `seedLisbonOwing` adds a dinner Ben paid, so Ana owes Ben.
- Assert on behaviour the user sees and on what was saved, not on internals.
- Query by role and accessible label (`getByRole`, `getByLabelText`, `getByText`). If a query cannot find an
  element, fix the component's accessibility props. `testID` is a last resort. On mobile, `Field` passes its
  label to the `Input` or `Dropdown` inside it.
- Mobile: decorative native modules (Skia, blur, confetti, lucide icons) are stubbed globally in
  `apps/mobile/jest.setup.ts`, along with the official Reanimated, AsyncStorage and safe-area-context mocks. Tests never mock
  them themselves.

## e2e

User journeys across pages live in `apps/web/e2e/` (Playwright) and `apps/mobile/e2e/` (Appium +
WebdriverIO): two independent suites that follow the journey catalogue in `.scratch/e2e/spec.md` and name
files after its ids (`j2-add-expense.spec.ts`).

- **Pages have no unit tests**, on either app. A page case survives only as a journey, a Form or core test,
  or a component test where there is real branching.
- **Starting state** comes from the named fixtures in `@tsepi/core/fixtures` (`empty`, `lisbon`,
  `lisbon-owing`). Web seeds them through Playwright `storageState`. Mobile opens
  `tsepi://e2e/seed?fixture=<name>`, which replaces all stored state. That link only exists in builds made
  with `EXPO_PUBLIC_E2E=1` (the `e2e` profile in `apps/mobile/eas.json`); the mobile `build` script fails if
  it ever reaches a normal bundle.
- **Selectors** are label-first: `getByRole` / `getByLabel` / `getByText` on web; on mobile, the
  `byLabel` / `byText` / `byButton` helpers in `apps/mobile/e2e/support/selectors.ts`, never a raw `~`
  selector. `byLabel` is the accessible name (Android adds the value to it, as in `Currency, EUR`);
  `byText` is visible text (iOS merges a button's texts into one label, so it matches one segment of it).
- **Copy** in a journey is imported from the `@tsepi/i18n` English dictionary (`@tsepi/i18n/en`), never
  retyped. Fixture data (names, amounts) stays literal.
- Assert on what is on screen only; never read storage.
- Run web with `pnpm e2e:web` (builds, serves the production build, runs Chromium). Run mobile with
  `pnpm e2e:android` (emulator running) or `pnpm e2e:ios` (boots the simulator, `E2E_IOS_DEVICE`
  defaults to `iPhone 17`): each builds with `eas build --local --profile e2e`, or uses the binary in
  `E2E_APP` and skips the build. Screen recordings on iOS need `ffmpeg`. None of these is part of
  `pnpm ready`. CI runs only web, as the `e2e-web` job (Chromium is cached per Playwright version); the
  `e2e-android` and `e2e-ios` jobs stay in `.github/workflows/ci.yml` behind `if: false` until EAS is set up,
  so mobile journeys run locally for now.
