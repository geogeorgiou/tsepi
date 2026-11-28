# Ban DOM globals in mobile and core

Type: task
Status: resolved
Blocked by:

## What to build

An oxlint `no-restricted-globals` override in the root `vite.config.ts` so that mobile and core can't use browser globals. It already passes on current code.

See `spec.md` → Banned globals (exact lists), `issues/05-lint-rule-lists.md`, and `research/02-oxlint-capabilities.md` §1 (verified config shape).

- `lint.overrides` entry for `apps/mobile/**` and `packages/core/**`: the mobile + core list, `checkGlobalObject: true`, and a `message` per entry.
- A second override for `packages/core/**` adds `navigator` and `__DEV__`.
- The `crypto` message carries the Hermes note: `crypto.randomUUID` isn't guaranteed on Hermes, and a simple id is enough for local data.
- No rule for web.

## Acceptance criteria

- [x] Checked with a throwaway file and then removed: `window.foo` and `globalThis.document` in `packages/core/src` and `apps/mobile/src` are reported with the entry's message. The same file in `apps/web/src` is not.
- [x] `navigator` is reported in core but not in mobile.
- [x] A shadowing local (`const location = …`) and type-only use are not reported.
- [x] `pnpm ready` is green.

## Comments

### Implementation (2026-11-28)

- oxlint overrides replace a rule's options instead of merging them. So instead of an additive second override, there is one override for `apps/mobile/**` and one for `packages/core/**` that repeats the full list plus `navigator` and `__DEV__`. The behaviour matches the spec.
- `typeof window` in a type position is still reported, because oxlint treats type queries as value references. Annotations such as `HTMLElement` are not reported, and neither is a shadowing `const location`.
