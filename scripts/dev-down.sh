#!/usr/bin/env bash

# ============================================================================
# SCRIPTS/DEV-DOWN.SH - Stop Full Local Stack
# ============================================================================
#
# WHAT IS THIS?
# - Stops the local platform stack started by dev-up.sh.
# - Removes the running containers while preserving named volumes by default.
#
# HOW IS IT USED?
# - Run from the infra repo root: ./scripts/dev-down.sh
# - Use when you are done with local development or want to restart cleanly.
#
# WHY KEEP A SCRIPT FOR THIS?
# - Matches dev-up.sh so the team has a symmetric interface.
# - Keeps compose command differences hidden from developers.
# - Gives us one place to add extra shutdown behavior later if needed.
#
# ============================================================================

set -euo pipefail

# Resolve the repo root from the script path for consistent behavior.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

# Prefer Docker Compose plugin, with fallback to legacy binary.
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  docker compose down
elif command -v docker-compose >/dev/null 2>&1; then
  docker-compose down
else
  cat <<'MSG'
Docker Compose is unavailable.

Install Docker Desktop first (macOS):
  brew install --cask docker
MSG
  exit 1
fi
