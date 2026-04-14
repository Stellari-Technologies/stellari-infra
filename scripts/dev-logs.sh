#!/usr/bin/env bash

# ============================================================================
# SCRIPTS/DEV-LOGS.SH - Stream Local Stack Logs
# ============================================================================
#
# WHAT IS THIS?
# - Convenience wrapper for following container logs in the local platform stack.
# - Can stream all services or a specific one passed as an argument.
#
# HOW IS IT USED?
# - ./scripts/dev-logs.sh         -> follow logs for every service
# - ./scripts/dev-logs.sh api     -> follow backend logs only
# - ./scripts/dev-logs.sh web     -> follow frontend logs only
#
# WHY KEEP THIS IN A SCRIPT?
# - Keeps the exact compose command out of developers' heads.
# - Gives the repo one stable operational command regardless of Docker CLI form.
# - Leaves room for future filtering or formatting improvements in one place.
#
# ============================================================================

set -euo pipefail

# Resolve the repo root from the script path for consistent behavior.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

# Pass through any service name arguments directly to compose.
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  docker compose logs -f "$@"
elif command -v docker-compose >/dev/null 2>&1; then
  docker-compose logs -f "$@"
else
  cat <<'MSG'
Docker Compose is unavailable.

Install Docker Desktop first (macOS):
  brew install --cask docker
MSG
  exit 1
fi
