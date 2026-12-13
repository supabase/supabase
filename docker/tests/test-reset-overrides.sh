#!/bin/sh
#
# Hermetic test for how reset.sh tears down the compose project.
#
# reset.sh runs "docker compose down -v", which only removes the named volumes
# declared in the compose files it is given. Override files enabled in .env
# (COMPOSE_FILE) must be part of a teardown, otherwise their volumes (e.g.
# rustfs-data, minio-data, caddy_data) are left behind. reset.sh leaves
# reading COMPOSE_FILE to Docker Compose by running one "down" without -f.
#
# Uses a stub "docker" that records its arguments, so no Docker daemon is
# needed.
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

assert_no_line() {
    if grep -Fxq -- "$2" "$1"; then bad "$3 (unexpected line '$2' in $1)"; else ok "$3"; fi
}

# Stub docker: record the arguments of each call. With DOCKER_STUB_FAIL_DEFAULT
# set, a "compose down" without -f fails, like Compose does when COMPOSE_FILE
# lists a file that no longer exists.
mkdir -p "$WORK/bin"
cat > "$WORK/bin/docker" <<'STUB'
#!/bin/sh
echo "COMPOSE_FILE=${COMPOSE_FILE:-} args=$*" >> "$DOCKER_STUB_LOG"
if [ -n "${DOCKER_STUB_FAIL_DEFAULT:-}" ] && [ "$*" = "compose down -v --remove-orphans" ]; then
    exit 1
fi
STUB
chmod +x "$WORK/bin/docker"

# Run reset.sh -y in a new deployment directory. $2 controls the .env file.
run_reset() {
    DEP="$WORK/$1"
    mkdir -p "$DEP/dev"
    cp "$RESET_SH" "$DEP/reset.sh"
    : > "$DEP/docker-compose.yml"
    : > "$DEP/dev/docker-compose.dev.yml"
    : > "$DEP/.env.example"
    if [ "$2" = "with-env" ]; then
        echo "COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml" > "$DEP/.env"
    fi
    DOCKER_STUB_LOG="$WORK/$1.log"
    export DOCKER_STUB_LOG
    RESET_STATUS=0
    (cd "$DEP" && env -u COMPOSE_FILE PATH="$WORK/bin:$PATH" sh ./reset.sh -y > "$WORK/$1.out" 2>&1) \
        || RESET_STATUS=$?
}

DEFAULT_DOWN="COMPOSE_FILE= args=compose down -v --remove-orphans"
FIXED_DOWN="COMPOSE_FILE= args=compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans"

echo ""
echo "=== reset.sh tears down the project configured in .env ==="
run_reset configured with-env
assert_line "$DOCKER_STUB_LOG" "$DEFAULT_DOWN" \
    "one down lets Compose resolve COMPOSE_FILE from .env"
assert_line "$DOCKER_STUB_LOG" "$FIXED_DOWN" \
    "base and dev files are still torn down"
if [ "$(head -n1 "$DOCKER_STUB_LOG")" = "$DEFAULT_DOWN" ]; then
    ok "configured project is torn down first"
else
    bad "configured project is torn down first"
fi

echo ""
echo "=== reset.sh continues when the configured project cannot be loaded ==="
DOCKER_STUB_FAIL_DEFAULT=1
export DOCKER_STUB_FAIL_DEFAULT
run_reset broken with-env
unset DOCKER_STUB_FAIL_DEFAULT
if [ "$RESET_STATUS" -eq 0 ]; then ok "reset.sh exits 0"; else bad "reset.sh exits 0 (got $RESET_STATUS)"; fi
assert_line "$DOCKER_STUB_LOG" "$FIXED_DOWN" "base and dev files are still torn down"
if grep -q "^Cleanup complete" "$WORK/broken.out"; then
    ok "cleanup runs to the end"
else
    bad "cleanup runs to the end"
fi

echo ""
echo "=== reset.sh without .env is unchanged ==="
run_reset noenv without-env
assert_no_line "$DOCKER_STUB_LOG" "$DEFAULT_DOWN" "no down against a missing .env"
assert_line "$DOCKER_STUB_LOG" \
    "COMPOSE_FILE= args=compose --env-file .env.example -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans" \
    "falls back to .env.example"

echo ""
echo "=== Result: $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ]
