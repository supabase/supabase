#!/bin/sh
#
# Hermetic test for the compose file list reset.sh tears down.
#
# reset.sh runs "docker compose down -v", which only removes the named volumes
# declared in the compose files it is given. Override files enabled in .env
# (COMPOSE_FILE) must be part of that list, otherwise their volumes (e.g.
# rustfs-data, minio-data, caddy_data) are left behind.
#
# Uses a stub "docker" that records its COMPOSE_FILE and arguments, so no
# Docker daemon is needed.
#
# Usage:
#   sh tests/test-reset-overrides.sh      # run from the docker/ directory
#
set -eu

SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
DOCKER_DIR=$(dirname "$SCRIPT_DIR")
RESET_SH="$DOCKER_DIR/reset.sh"

[ -f "$RESET_SH" ] || { echo "ERROR: $RESET_SH not found"; exit 1; }

WORK=$(mktemp -d)
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT INT TERM

PASS=0
FAIL=0
ok()  { PASS=$((PASS + 1)); printf "  ok   - %s\n" "$1"; }
bad() { FAIL=$((FAIL + 1)); printf "  FAIL - %s\n" "$1"; }

assert_line() {
    if grep -Fxq -- "$2" "$1"; then ok "$3"; else bad "$3 (missing exact line '$2' in $1)"; fi
}

# Stub docker: record the compose file list and the arguments of each call.
mkdir -p "$WORK/bin"
cat > "$WORK/bin/docker" <<'STUB'
#!/bin/sh
{
    echo "COMPOSE_FILE=${COMPOSE_FILE:-}"
    echo "args=$*"
} >> "$DOCKER_STUB_LOG"
STUB
chmod +x "$WORK/bin/docker"

# Create a deployment directory with reset.sh and the given .env content.
new_deployment() {
    DEP="$WORK/$1"
    mkdir -p "$DEP/dev"
    cp "$RESET_SH" "$DEP/reset.sh"
    : > "$DEP/docker-compose.yml"
    : > "$DEP/docker-compose.rustfs.yml"
    : > "$DEP/docker-compose.caddy.yml"
    : > "$DEP/dev/docker-compose.dev.yml"
    : > "$DEP/.env.example"
    printf '%s\n' "$2" > "$DEP/.env"
    DOCKER_STUB_LOG="$WORK/$1.log"
    export DOCKER_STUB_LOG
    (cd "$DEP" && PATH="$WORK/bin:$PATH" sh ./reset.sh -y > "$WORK/$1.out" 2>&1)
}

echo ""
echo "=== reset.sh tears down the override files enabled in .env ==="
new_deployment overrides "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:docker-compose.caddy.yml"
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:docker-compose.caddy.yml:./dev/docker-compose.dev.yml" \
    "enabled overrides are included"
assert_line "$DOCKER_STUB_LOG" "args=compose down -v --remove-orphans" \
    "volumes and orphans are removed"

echo ""
echo "=== reset.sh keeps working without overrides ==="
new_deployment default "COMPOSE_FILE=docker-compose.yml"
assert_line "$DOCKER_STUB_LOG" "COMPOSE_FILE=docker-compose.yml:./dev/docker-compose.dev.yml" \
    "base and dev files only"

new_deployment unset "POSTGRES_PASSWORD=example"
assert_line "$DOCKER_STUB_LOG" "COMPOSE_FILE=docker-compose.yml:./dev/docker-compose.dev.yml" \
    "COMPOSE_FILE not set in .env"

echo ""
echo "=== reset.sh reads COMPOSE_FILE the way Compose does ==="
new_deployment comment "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml # object storage"
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:./dev/docker-compose.dev.yml" \
    "inline comment is ignored"

new_deployment quoted 'COMPOSE_FILE="docker-compose.yml:docker-compose.rustfs.yml" # object storage'
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:./dev/docker-compose.dev.yml" \
    "quoted value with a comment"

new_deployment space 'COMPOSE_FILE= "docker-compose.yml:docker-compose.rustfs.yml"'
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:./dev/docker-compose.dev.yml" \
    "whitespace before a quoted value"

new_deployment delimiter "COMPOSE_FILE = docker-compose.yml:docker-compose.rustfs.yml"
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:./dev/docker-compose.dev.yml" \
    "whitespace around the delimiter"

echo ""
echo "=== reset.sh skips override files that no longer exist ==="
new_deployment missing "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:docker-compose.gone.yml"
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml:./dev/docker-compose.dev.yml" \
    "missing override is skipped"

echo ""
echo "=== Result: $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ]
