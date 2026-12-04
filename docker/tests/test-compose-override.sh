#!/bin/sh
#
# Hermetic test for the default compose file list and run.sh's COMPOSE_FILE
# management.
#
# Docker Compose loads docker-compose.override.yml by default. The shipped
# .env.example must not set COMPOSE_FILE, otherwise that file is silently
# ignored. When run.sh config add writes COMPOSE_FILE, it must keep an
# existing docker-compose.override.yml in the list.
#
# Usage:
#   sh tests/test-compose-override.sh      # run from the docker/ directory
#
set -eu

SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
DOCKER_DIR=$(dirname "$SCRIPT_DIR")
RUN_SH="$DOCKER_DIR/run.sh"
ENV_EXAMPLE="$DOCKER_DIR/.env.example"

[ -f "$RUN_SH" ] || { echo "ERROR: $RUN_SH not found"; exit 1; }
[ -f "$ENV_EXAMPLE" ] || { echo "ERROR: $ENV_EXAMPLE not found"; exit 1; }

WORK=$(mktemp -d)
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT INT TERM

PASS=0
FAIL=0
ok()  { PASS=$((PASS + 1)); printf "  ok   - %s\n" "$1"; }
bad() { FAIL=$((FAIL + 1)); printf "  FAIL - %s\n" "$1"; }

assert_contains() {
    if grep -Fq -- "$2" "$1"; then ok "$3"; else bad "$3 (missing '$2' in $1)"; fi
}

assert_line() {
    if grep -Fxq -- "$2" "$1"; then ok "$3"; else bad "$3 (missing exact line '$2' in $1)"; fi
}

echo ""
echo "=== .env.example does not override Docker Compose's default file list ==="
if grep -q '^COMPOSE_FILE=' "$ENV_EXAMPLE"; then
    bad ".env.example sets COMPOSE_FILE, which disables docker-compose.override.yml"
else
    ok ".env.example leaves COMPOSE_FILE unset"
fi

echo ""
echo "=== run.sh keeps docker-compose.override.yml when COMPOSE_FILE is written ==="

DEP="$WORK/deployment"
mkdir -p "$DEP"
cp "$RUN_SH" "$DEP/run.sh"
cat > "$DEP/docker-compose.yml" <<'YAML'
services:
  base:
    image: busybox
YAML
cat > "$DEP/docker-compose.override.yml" <<'YAML'
services:
  override:
    image: busybox
YAML
cat > "$DEP/docker-compose.logs.yml" <<'YAML'
services:
  logs:
    image: busybox
YAML
: > "$DEP/.env"

cd "$DEP"
sh ./run.sh config > "$WORK/config-default.log"
assert_contains "$WORK/config-default.log" "COMPOSE_FILE=docker-compose.yml:docker-compose.override.yml" \
    "config shows the effective default list"

sh ./run.sh config add logs > "$WORK/config-add.log"
assert_contains "$WORK/config-add.log" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.override.yml:docker-compose.logs.yml" \
    "config add keeps the override"
assert_line .env \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.override.yml:docker-compose.logs.yml" \
    ".env includes the override and the new file"

sh ./run.sh config remove logs > "$WORK/config-remove.log"
assert_line .env "COMPOSE_FILE=docker-compose.yml:docker-compose.override.yml" \
    "config remove leaves the override"

echo ""
echo "=== run.sh does not invent an override file ==="

rm -f docker-compose.override.yml
: > .env
sh ./run.sh config add logs > "$WORK/config-no-override.log"
assert_line .env "COMPOSE_FILE=docker-compose.yml:docker-compose.logs.yml" \
    "config add without an override writes only real files"

echo ""
echo "=== Docker Compose still loads the override when COMPOSE_FILE is unset ==="
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    COMPOSE_CHECK="$WORK/compose"
    mkdir -p "$COMPOSE_CHECK"
    cp "$DEP/docker-compose.yml" "$COMPOSE_CHECK/"
    cp "$ENV_EXAMPLE" "$COMPOSE_CHECK/.env"
    cat > "$COMPOSE_CHECK/docker-compose.override.yml" <<'YAML'
services:
  override:
    image: busybox
YAML
    (
        cd "$COMPOSE_CHECK"
        unset COMPOSE_FILE
        docker compose config --services 2>/dev/null
    ) > "$WORK/compose-services.log"
    if grep -qx override "$WORK/compose-services.log"; then
        ok "docker compose config includes the override"
    else
        bad "docker compose config ignores docker-compose.override.yml"
    fi
else
    echo "  SKIP: docker compose not available"
fi

echo ""
echo "=== Result: $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ]
