#!/usr/bin/env bash

# ============================================================================
# SCRIPTS/DEV-UP.SH - Start Full Local Stack
# ============================================================================
#
# WHAT IS THIS?
# - Developer-friendly wrapper around the infra docker-compose stack.
# - Starts postgres, api, web, and pgAdmin together.
# - Rebuilds containers so Dockerfile or dependency changes are picked up.
#
# HOW IS IT USED?
# - Run from the infra repo root: ./scripts/dev-up.sh
# - Typically used after copying .env.example to .env.
# - This is the preferred entrypoint for local full-stack development.
#
# WHY USE A SCRIPT INSTEAD OF RAW DOCKER COMMANDS?
# - Gives the team one stable command to remember.
# - Lets us validate expected repo layout before compose runs.
# - Makes it easier to evolve local startup behavior later without requiring
#   every developer to relearn the command sequence.
#
# ============================================================================

set -euo pipefail

# Resolve the repo root from the script location so the command works even if a
# developer runs it from a different current directory.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

# The infra compose file expects the api and web repos to exist as siblings.
# Fail early with a clear message if that workspace layout is missing.
if [[ ! -d ../stellari-api ]] || [[ ! -d ../stellari-web ]]; then
  echo "Expected sibling repos ../stellari-api and ../stellari-web next to stellari-infra."
  exit 1
fi

# Explicitly handle machines without Docker so the error is actionable.
if ! command -v docker >/dev/null 2>&1 && ! command -v docker-compose >/dev/null 2>&1; then
  cat <<'EOF'
Docker is not installed.

Install Docker Desktop first (macOS):
  brew install --cask docker

Then open Docker Desktop once and retry:
  ./scripts/dev-up.sh
EOF
  exit 1
fi

# Prefer the modern Docker Compose plugin when available, but keep a fallback to
# the legacy docker-compose binary for machines that still use it.
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  docker compose up -d --build
elif command -v docker-compose >/dev/null 2>&1; then
  docker-compose up -d --build
else
  cat <<'EOF'
Docker is installed but Compose is unavailable.

If you use Docker Desktop, ensure it is running and supports `docker compose`.
If you use legacy Compose, ensure `docker-compose` is installed and on PATH.
EOF
  exit 1
fi

# Print the expected local URLs so developers do not need to inspect the compose
# file to know where each service is exposed.
cat <<EOF
Local Stellari stack is starting.

API:      http://localhost:${API_PORT:-3000}
Web:      http://localhost:${WEB_PORT:-5173}
pgAdmin:  http://localhost:${PGADMIN_PORT:-5050}
EOF