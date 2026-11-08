#!/usr/bin/env bash
#
# Starts the IExchange backend (Hono on Workers, :8787) and the frontend
# (Next.js, :3000) together, and stops both on Ctrl+C.
#
# Usage: ./dev.sh

set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

API_PORT=8787
WEB_PORT=3000

blue=$'\033[1;34m'
green=$'\033[1;32m'
red=$'\033[1;31m'
reset=$'\033[0m'

log() { printf '%s[dev]%s %s\n' "$blue" "$reset" "$*"; }
ok() { printf '%s[dev]%s %s\n' "$green" "$reset" "$*"; }
fail() {
  printf '%s[dev]%s %s\n' "$red" "$reset" "$*" >&2
}

API_PID=""
WEB_PID=""

port_pids() {
  lsof -ti "tcp:$1" -sTCP:LISTEN 2>/dev/null || true
}

require_port_free() {
  local port=$1 name=$2 pids
  pids="$(port_pids "$port")"
  if [ -n "$pids" ]; then
    fail "Port $port ($name) is already in use by PID(s): $(echo "$pids" | tr '\n' ' ')"
    fail "Stop it first: lsof -ti tcp:$port | xargs kill"
    exit 1
  fi
}

cleanup() {
  local code=$?
  trap - EXIT INT TERM

  log "Shutting down..."

  for pid in "$API_PID" "$WEB_PID"; do
    [ -n "$pid" ] && kill "$pid" 2>/dev/null || true
  done

  for port in "$API_PORT" "$WEB_PORT"; do
    local pids
    pids="$(port_pids "$port")"
    [ -n "$pids" ] && kill $pids 2>/dev/null || true
  done

  wait 2>/dev/null || true
  exit "$code"
}

trap cleanup EXIT INT TERM

command -v node >/dev/null 2>&1 || {
  fail "node is required (>= 20). Install it first."
  exit 1
}
command -v pnpm >/dev/null 2>&1 || {
  fail "pnpm is required (>= 9). Install it with: npm i -g pnpm"
  exit 1
}

if [ ! -d node_modules ]; then
  log "Installing dependencies..."
  pnpm install
fi

if [ ! -f apps/api/.dev.vars ]; then
  log "Creating apps/api/.dev.vars with a random JWT_SECRET"
  secret="$(node -e "process.stdout.write(require('crypto').randomBytes(48).toString('base64'))")"
  {
    echo "ENVIRONMENT=development"
    echo "WEB_ORIGIN=http://localhost:$WEB_PORT"
    echo "JWT_SECRET=$secret"
    echo "MEDIA_URL=http://127.0.0.1:$API_PORT/media"
  } >apps/api/.dev.vars
  ok "Wrote apps/api/.dev.vars (gitignored)"
fi

if ! grep -q '^MEDIA_URL=' apps/api/.dev.vars; then
  echo "MEDIA_URL=http://127.0.0.1:$API_PORT/media" >>apps/api/.dev.vars
  ok "Added local MEDIA_URL to apps/api/.dev.vars"
fi

require_port_free "$API_PORT" "api"
require_port_free "$WEB_PORT" "web"

log "Preparing local D1 (migrate + seed)..."
pnpm --filter @iexchange/api db:migrate:local
pnpm --filter @iexchange/api db:seed:local

stream() {
  awk -v prefix="[$1]" '{ print prefix, $0; fflush() }'
}

log "Starting API on http://127.0.0.1:$API_PORT ..."
pnpm --filter @iexchange/api dev > >(stream api) 2>&1 &
API_PID=$!

api_ready=0
for _ in $(seq 1 60); do
  if curl -fsS -o /dev/null "http://127.0.0.1:$API_PORT/health" 2>/dev/null; then
    api_ready=1
    break
  fi
  sleep 1
done

if [ "$api_ready" -ne 1 ]; then
  fail "API did not become ready on :$API_PORT within 60s."
  exit 1
fi
ok "API ready at http://127.0.0.1:$API_PORT"

log "Starting web on http://localhost:$WEB_PORT ..."
pnpm --filter @iexchange/web dev > >(stream web) 2>&1 &
WEB_PID=$!

web_ready=0
for _ in $(seq 1 90); do
  if curl -fsS -o /dev/null "http://localhost:$WEB_PORT" 2>/dev/null; then
    web_ready=1
    break
  fi
  sleep 1
done

if [ "$web_ready" -ne 1 ]; then
  fail "Web did not become ready on :$WEB_PORT within 90s."
  exit 1
fi
ok "Web ready at http://localhost:$WEB_PORT"

printf '\n'
ok "IExchange is running:"
printf '     web  http://localhost:%s\n' "$WEB_PORT"
printf '     api  http://127.0.0.1:%s/health\n' "$API_PORT"
printf '     demo dealer  http://localhost:%s/dealers/sp-road-gadgets\n' "$WEB_PORT"
printf '\n'
log "Press Ctrl+C to stop both."
printf '\n'

wait
