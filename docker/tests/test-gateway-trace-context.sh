#!/bin/sh
#
# The API gateway logs the caller's W3C traceparent, and Vector stores its
# trace and span ids on the edge log, so gateway logs can be joined to the
# caller's traces.
#
# Usage (from the docker/ directory of a stack started with docker-compose.logs.yml):
#   sh tests/test-gateway-trace-context.sh              # Uses http://localhost:8000
#   sh tests/test-gateway-trace-context.sh <base_url>   # Custom URL
#

set -eu

BASE_URL="${1:-http://localhost:8000}"

if [ ! -f .env ]; then
    echo "Error: run from the docker/ directory of the running stack."
    exit 1
fi

env_value() { grep "^$1=" .env | cut -d= -f2-; }
ANON_KEY=$(env_value ANON_KEY)
POSTGRES_PASSWORD=$(env_value POSTGRES_PASSWORD)

marker="trace-test-$(date +%s)"
trace_id=$(od -An -tx1 -N16 /dev/urandom | tr -d ' \n')
span_id=$(od -An -tx1 -N8 /dev/urandom | tr -d ' \n')

pass=0
fail=0

check() {
    if [ "$3" = "$2" ]; then
        echo "  PASS: $1"
        pass=$((pass + 1))
    else
        echo "  FAIL: $1 (expected '$2', got '$3')"
        fail=$((fail + 1))
    fi
}

psql_q() {
    docker exec -e PGPASSWORD="$POSTGRES_PASSWORD" supabase-db \
        psql -h 127.0.0.1 -U supabase_admin -d _supabase -tA -c "$1"
}

# edge_trace <query string>: "<trace_id>/<span_id>" of the gateway log for the request, once stored
edge_trace() {
    token=$(psql_q "select token from _analytics.sources where name = 'cloudflare.logs.prod'")
    [ -n "$token" ] || return 0
    table="_analytics.log_events_$(printf '%s' "$token" | tr '-' '_')"
    i=0
    while [ $i -lt 30 ]; do
        found=$(psql_q "select coalesce(body->>'trace_id', '') || '/' || coalesce(body->>'span_id', '') from $table where body->>'event_message' like '%$1%' limit 1" 2>/dev/null || true)
        if [ -n "$found" ]; then
            printf '%s' "$found"
            return 0
        fi
        i=$((i + 1))
        sleep 1
    done
}

curl -s -o /dev/null --max-time 30 -H "apikey: $ANON_KEY" \
    -H "traceparent: 00-$trace_id-$span_id-01" "$BASE_URL/rest/v1/?$marker=traced"
curl -s -o /dev/null --max-time 30 -H "apikey: $ANON_KEY" "$BASE_URL/rest/v1/?$marker=untraced"

echo "--- Gateway logs carry the caller's trace context ---"
check "Request with traceparent" "$trace_id/$span_id" "$(edge_trace "$marker=traced")"
check "Request without traceparent" "/" "$(edge_trace "$marker=untraced")"

echo ""
echo "=== Results: $pass passed, $fail failed ==="
[ "$fail" -eq 0 ]
