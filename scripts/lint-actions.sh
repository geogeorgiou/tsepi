#!/usr/bin/env bash
# Lints GitHub Actions workflows with zizmor, including online audits.
# Usage: scripts/lint-actions.sh [files...]  (defaults to .github/)
set -euo pipefail

if ! command -v zizmor >/dev/null 2>&1; then
  echo "zizmor not found. Install it with: brew install zizmor" >&2
  exit 1
fi

# CI pins zizmor in .github/workflows/zizmor.yml: warn when the local binary drifts from it.
pinned="$(sed -n 's/^ *version: *\([0-9.]*\).*/\1/p' .github/workflows/zizmor.yml | head -n 1)"
local_version="$(zizmor --version | awk '{print $2}')"
if [ -n "$pinned" ] && [ "$local_version" != "$pinned" ]; then
  echo "warning: local zizmor $local_version differs from CI's $pinned (.github/workflows/zizmor.yml)." >&2
fi

if [ -z "${GH_TOKEN:-}" ]; then
  GH_TOKEN="$(gh auth token 2>/dev/null || true)"
fi
if [ -z "$GH_TOKEN" ]; then
  echo "zizmor online audits need a GitHub token: set GH_TOKEN or run 'gh auth login'." >&2
  exit 1
fi
export GH_TOKEN

if [ "$#" -eq 0 ]; then
  set -- .github
fi
exec zizmor "$@"
