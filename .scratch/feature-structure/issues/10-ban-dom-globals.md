# Ban DOM globals in mobile and core

Type: task
Status: ready-for-agent
Blocked by:

## What to build

An oxlint `no-restricted-globals` override in the root `vite.config.ts` so that mobile and core can't use browser globals. It already passes on current code.

See `spec.md` → Banned globals (exact lists), `issues/05-lint-rule-lists.md`, and `research/02-oxlint-capabilities.md` §1 (verified config shape).

- `lint.overrides` entry for `apps/mobile/**` and `packages/core/**`: the mobile + core list, `checkGlobalObject: true`, and a `message` per entry.
- A second override for `packages/core/**` adds `navigator` and `__DEV__`.
- The `crypto` message carries the Hermes note: `crypto.randomUUID` isn't guaranteed on Hermes, and a simple id is enough for local data.
- No rule for web.

## Acceptance criteria

- [ ] Checked with a throwaway file and then removed: `window.foo` and `globalThis.document` in `packages/core/src` and `apps/mobile/src` are reported with the entry's message. The same file in `apps/web/src` is not.
- [ ] `navigator` is reported in core but not in mobile.
- [ ] A shadowing local (`const location = …`) and type-only use are not reported.
- [ ] `pnpm ready` is green.
