#!/usr/bin/env bash
# Pause or resume the time-pass production service via Railway GraphQL.
# Usage:
#   export RAILWAY_TOKEN='<project access token>'
#   ./scripts/railway-pause.sh pause
#   ./scripts/railway-pause.sh resume
set -euo pipefail

SERVICE_ID="${RAILWAY_SERVICE_ID:-31e31ac8-70cf-4ff6-a2af-05d700177db1}"
ENV_ID="${RAILWAY_ENVIRONMENT_ID:-2f55b84e-d0f5-4de2-a17a-a917118ab266}"
API="${RAILWAY_API:-https://backboard.railway.com/graphql/v2}"

if [[ -z "${RAILWAY_TOKEN:-}" ]]; then
  echo "Set RAILWAY_TOKEN (Railway project access token)." >&2
  exit 1
fi

mode="${1:-}"
sleep_flag="false"
case "$mode" in
  pause) sleep_flag="true" ;;
  resume) sleep_flag="false" ;;
  *)
    echo "Usage: $0 pause|resume" >&2
    exit 1
    ;;
esac

curl -sS -X POST "$API" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RAILWAY_TOKEN" \
  -d "{\"query\":\"mutation { serviceInstanceUpdate(serviceId: \\\"$SERVICE_ID\\\", environmentId: \\\"$ENV_ID\\\", input: { sleepApplication: $sleep_flag }) }\"}"

echo