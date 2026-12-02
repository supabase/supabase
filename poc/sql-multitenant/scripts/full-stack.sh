#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
cd "$PROJECT_DIR"

PROJECT_NAME=supabase-multitenant-dev
ENV_FILE="$PROJECT_DIR/.env.dev"

compose() {
  docker compose \
    --project-name "$PROJECT_NAME" \
    --env-file "$ENV_FILE" \
    --file compose.yaml \
    --file compose.full.yaml \
    "$@"
}

require_env() {
  if [ ! -f "$ENV_FILE" ]; then
    echo "Missing .env.dev. Run: python3 scripts/init_full_env.py" >&2
    exit 1
  fi
}

check_prerequisites() {
  command -v docker >/dev/null 2>&1 || { echo "Docker is required." >&2; exit 1; }
  command -v python3 >/dev/null 2>&1 || { echo "Python 3 is required." >&2; exit 1; }
  command -v node >/dev/null 2>&1 || { echo "Node.js is required for the service tests." >&2; exit 1; }
  command -v npm >/dev/null 2>&1 || { echo "npm is required for the service tests." >&2; exit 1; }
  docker compose version >/dev/null
  docker info >/dev/null 2>&1 || { echo "The Docker daemon is not reachable." >&2; exit 1; }
  python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' || {
    echo "Python 3.10 or newer is required." >&2
    exit 1
  }
  node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)' || {
    echo "Node.js 20 or newer is required." >&2
    exit 1
  }
  python3 - <<'PY'
import socket
for hostname in ("poc-a.localhost", "poc-b.localhost"):
    addresses = {item[4][0] for item in socket.getaddrinfo(hostname, None)}
    if not addresses or any(not address.startswith(("127.", "::1")) for address in addresses):
        raise SystemExit(f"{hostname} must resolve only to loopback addresses; got {addresses}")
print("PASS: Docker, Compose, Python, Node.js, npm, and local hostnames are available")
PY
}

case "${1:-help}" in
  env)
    python3 scripts/init_full_env.py
    ;;
  check)
    check_prerequisites
    ;;
  deps)
    command -v npm >/dev/null 2>&1 || { echo "npm is required." >&2; exit 1; }
    npm ci
    ;;
  config)
    require_env
    compose config --quiet
    echo "PASS: full stack Compose configuration is valid"
    ;;
  up)
    require_env
    check_prerequisites
    compose config --quiet
    compose up -d --wait metadata-db control-db postgres-a postgres-b supavisor realtime rustfs imgproxy
    POC_STACK=full python3 scripts/ensure_bucket.py
    POC_STACK=full python3 scripts/render_envoy.py
    compose up -d --wait auth-a auth-b rest-a rest-b storage meta-a meta-b functions-a functions-b studio-a studio-b api-gw test-client
    POC_STACK=full python3 scripts/register_tenants.py --repeat
    POC_STACK=full python3 scripts/register_storage_tenants.py --repeat
    POC_STACK=full python3 scripts/register_realtime_tenants.py --repeat
    POC_STACK=full python3 scripts/prepare_test_fixtures.py
    POC_STACK=full python3 scripts/ensure_storage_access.py
    echo "PASS: Project A and B services are running"
    echo "Project A API: http://poc-a.localhost:18000"
    echo "Project B API: http://poc-b.localhost:18000"
    echo "Studio A:      http://127.0.0.1:18010"
    echo "Studio B:      http://127.0.0.1:18020"
    ;;
  verify)
    require_env
    check_prerequisites
    compose config --quiet
    POC_STACK=full python3 scripts/register_tenants.py --repeat
    POC_STACK=full python3 scripts/register_storage_tenants.py --repeat
    POC_STACK=full python3 scripts/register_realtime_tenants.py --repeat
    POC_STACK=full python3 scripts/prepare_test_fixtures.py
    POC_STACK=full python3 scripts/ensure_storage_access.py
    POC_STACK=full python3 scripts/verify.py
    node scripts/verify_services.mjs --phase all
    compose restart --timeout 30 postgres-a postgres-b
    compose up -d --wait postgres-a postgres-b
    node scripts/verify_services.mjs --phase persistence
    echo "PASS: SQL, Auth, REST/RLS, GraphQL, pgvector, Storage/RustFS, Realtime, Edge Functions, and persistence checks passed"
    ;;
  ps)
    require_env
    compose ps
    ;;
  logs)
    require_env
    shift
    compose logs --tail=120 "$@"
    ;;
  stop)
    require_env
    compose stop
    ;;
  down)
    require_env
    compose down --remove-orphans
    echo "Stopped and removed only the $PROJECT_NAME containers and network; named volumes were retained."
    ;;
  help|--help|-h)
    cat <<'HELP'
Usage: scripts/full-stack.sh <command>

  env      Generate a private .env.dev without overwriting an existing file
  check    Check Docker, Python, Node.js, npm, and local hostnames
  deps     Install the pinned JavaScript verification dependency
  config   Validate the Compose configuration
  up       Start the isolated stack and register its Supavisor, Storage, and Realtime tenants
  verify   Run real A/B service, isolation, SQL, restart, and persistence checks
  ps       Show only this stack's containers
  logs     Show logs, optionally filtered by service name
  stop     Stop this stack while keeping its containers and volumes
  down     Remove this stack's containers and network, retaining all named volumes

The SQL-only PoC continues to use `docker compose up` and its separate `.env` file.
HELP
    ;;
  *)
    echo "Unknown command: $1" >&2
    exit 2
    ;;
esac
