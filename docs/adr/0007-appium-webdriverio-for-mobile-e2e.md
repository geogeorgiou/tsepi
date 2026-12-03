# 7. Appium + WebdriverIO for mobile e2e, Playwright for web

Status: accepted

## Context

Pages are not unit tested; user journeys across pages are covered by e2e (`docs/testing.md`). The web app is
Vite + React; the mobile app is Expo SDK 58 / React Native 0.88 with prebuilt native dirs, and all state is
local (browser storage, AsyncStorage). e2e has to run in CI on free tiers. The research behind this decision is in
`.scratch/e2e/research/`.

## Decision

- **Web** uses Playwright. It runs the built app, starts each test with empty storage, can seed the saved state
  key, and its role/label locators match our selector rules.
- **Mobile** uses Appium + WebdriverIO, with the XCUITest driver on iOS and UiAutomator2 on Android, run against a
  built `.app`/`.apk` (not Expo Go). Tests are TypeScript, like the rest of the repo, and the app needs no
  test-only native changes.
- The two are **independent suites** in `apps/web/e2e/` and `apps/mobile/e2e/`. They share no code; both follow
  one journey catalogue.

## Considered options

- **Maestro** for mobile. It is the path Expo documents and has the least setup and built-in settling waits. We
  rejected it to keep tests in TypeScript, with types and shared helpers, instead of YAML. Its web target (beta,
  Chromium only, `en-US` locale) is no substitute for Playwright.
- **Detox.** Its Expo config plugin was removed (last for SDK 53), setup is manual native edits, and RN 0.88 is
  outside its supported range.
- **Appium + WebdriverIO for web too**, for one suite. Rejected: it would replace Playwright, which is the stronger
  web tool, and the two UIs differ enough that journeys would not share steps anyway.
- **e2e.com (agent-device)**: TS, Testing Library-style selectors, web and mobile in one runner. Too young
  (pre-1.0, unstable API) to gate on.

## Consequences

- WebdriverIO's `~` accessibility-id selector reads `testID` on iOS but `accessibilityLabel` on Android, so one
  selector can mean different props per platform. The selector policy has to account for this.
- Appium needs more setup (server, drivers, version pinning) and more explicit waits than Maestro; expect to
  spend effort on flakiness.
- No tool seeds AsyncStorage by itself, so mobile journeys that start from saved data need an app-side hook.
- Revisit the mobile choice if e2e.com reaches 1.0.
