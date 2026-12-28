#!/bin/sh
#
# Customer observability ingest: the API gateway forwards /observability/events
# and /observability/otlp/v1/{logs,traces,metrics} to the customer-analytics.*
# Logflare sources, stamped with project=default. Only service role and secret
# keys are accepted.
#
# Usage (from the docker/ directory of a stack started with docker-compose.logs.yml):
#   sh tests/test-observability-ingest.sh              # Uses http://localhost:8000
#   sh tests/test-observability-ingest.sh <base_url>   # Custom URL
#
# Needs a Logflare version that creates the customer-analytics sources and
# reads the lf-enrich-fields header.
#

set -eu

BASE_URL="${1:-http://localhost:8000}"

if [ ! -f .env ]; then
    echo "Error: run from the docker/ directory of the running stack."
    exit 1
fi

env_value() { grep "^$1=" .env | cut -d= -f2-; }
SERVICE_ROLE_KEY=$(env_value SERVICE_ROLE_KEY)
ANON_KEY=$(env_value ANON_KEY)
SUPABASE_SECRET_KEY=$(env_value SUPABASE_SECRET_KEY)
SUPABASE_PUBLISHABLE_KEY=$(env_value SUPABASE_PUBLISHABLE_KEY)
POSTGRES_PASSWORD=$(env_value POSTGRES_PASSWORD)

marker="observability-test-$(date +%s)"
now_ns="$(date +%s)000000000"
resource='{"attributes":[{"key":"service.name","value":{"stringValue":"observability-test"}}]}'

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

# post <path> <body> [apikey]: HTTP status of a JSON POST through the gateway
post() {
    if [ -n "${3:-}" ]; then
        curl -s -o /dev/null -w '%{http_code}' --max-time 30 -X POST "$BASE_URL$1" \
            -H 'Content-Type: application/json' -H "apikey: $3" -d "$2"
    else
        curl -s -o /dev/null -w '%{http_code}' --max-time 30 -X POST "$BASE_URL$1" \
            -H 'Content-Type: application/json' -d "$2"
    fi
}

psql_q() {
    docker exec -e PGPASSWORD="$POSTGRES_PASSWORD" supabase-db \
        psql -h 127.0.0.1 -U supabase_admin -d _supabase -tA -c "$1"
}

# stored_project <source name> [marker] [field]: a top-level field (default project) of the event carrying the marker, once stored
stored_project() {
    match="${2:-$marker}"
    field="${3:-project}"
    token=$(psql_q "select token from _analytics.sources where name = '$1'")
    [ -n "$token" ] || return 0
    table="_analytics.log_events_$(printf '%s' "$token" | tr '-' '_')"
    i=0
    while [ $i -lt 30 ]; do
        project=$(psql_q "select body->>'$field' from $table where body::text like '%$match%' limit 1" 2>/dev/null || true)
        if [ -n "$project" ]; then
            printf '%s' "$project"
            return 0
        fi
        i=$((i + 1))
        sleep 1
    done
}

trace_id="4bf92f3577b34da6a3ce929d0e0e4736"
event='{"event_message":"'"$marker"' event","severity_text":"INFO","trace_id":"'"$trace_id"'","span_id":"00f067aa0ba902b7","attributes":{"order_id":"1042"},"resource":{"service":{"name":"observability-test"}}}'
otlp_logs='{"resourceLogs":[{"resource":'"$resource"',"scopeLogs":[{"scope":{"name":"test"},"logRecords":[{"timeUnixNano":"'"$now_ns"'","severityText":"INFO","body":{"stringValue":"'"$marker"' log"}}]}]}]}'
otlp_traces='{"resourceSpans":[{"resource":'"$resource"',"scopeSpans":[{"scope":{"name":"test"},"spans":[{"traceId":"5b8efff798038103d269b633813fc60c","spanId":"eee19b7ec3c1b174","name":"'"$marker"' span","kind":2,"startTimeUnixNano":"'"$now_ns"'","endTimeUnixNano":"'"$now_ns"'"}]}]}]}'
otlp_metrics='{"resourceMetrics":[{"resource":'"$resource"',"scopeMetrics":[{"scope":{"name":"test"},"metrics":[{"name":"observability_test","gauge":{"dataPoints":[{"timeUnixNano":"'"$now_ns"'","asDouble":1.5,"attributes":[{"key":"marker","value":{"stringValue":"'"$marker"'"}}]}]}}]}]}]}'

echo "--- Ingest with the service role key ---"
check "JSON events" "200" "$(post /observability/events "$event" "$SERVICE_ROLE_KEY")"
check "OTLP logs" "200" "$(post /observability/otlp/v1/logs "$otlp_logs" "$SERVICE_ROLE_KEY")"
check "OTLP traces" "200" "$(post /observability/otlp/v1/traces "$otlp_traces" "$SERVICE_ROLE_KEY")"
check "OTLP metrics" "200" "$(post /observability/otlp/v1/metrics "$otlp_metrics" "$SERVICE_ROLE_KEY")"

if [ -n "$SUPABASE_SECRET_KEY" ]; then
    check "JSON events with the secret key" "200" "$(post /observability/events "$event" "$SUPABASE_SECRET_KEY")"
else
    echo "  SKIP: secret key (SUPABASE_SECRET_KEY not set)"
fi

echo "--- Rejected keys ---"
check "No key" "401" "$(post /observability/events "$event")"
check "Unknown key" "401" "$(post /observability/events "$event" "not-a-key")"
check "Anon key" "403" "$(post /observability/events "$event" "$ANON_KEY")"
if [ -n "$SUPABASE_PUBLISHABLE_KEY" ]; then
    check "Publishable key" "403" "$(post /observability/events "$event" "$SUPABASE_PUBLISHABLE_KEY")"
else
    echo "  SKIP: publishable key (SUPABASE_PUBLISHABLE_KEY not set)"
fi

echo "--- Stored with project=default ---"
if docker inspect supabase-db >/dev/null 2>&1; then
    check "customer-analytics.logs" "default" "$(stored_project customer-analytics.logs)"
    check "customer-analytics.traces" "default" "$(stored_project customer-analytics.traces)"
    check "customer-analytics.metrics" "default" "$(stored_project customer-analytics.metrics)"
    check "JSON log record keeps its trace_id" "$trace_id" "$(stored_project customer-analytics.logs "$marker event" trace_id)"

    echo "--- Callers cannot pick the source ---"
    redirect_marker="$marker-redirect"
    redirect_event='{"message":"'"$redirect_marker"'"}'
    post "/observability/events?x=1&source_name=postgres.logs" "$redirect_event" "$SERVICE_ROLE_KEY" >/dev/null
    post "/observability/otlp/v1/logs?x=1&source_name=postgres.logs" "$(printf '%s' "$otlp_logs" | sed "s/$marker log/$redirect_marker/")" "$SERVICE_ROLE_KEY" >/dev/null
    check "source_name query parameter is ignored" "" "$(stored_project postgres.logs "$redirect_marker")"
else
    echo "  SKIP: storage checks (database container not running)"
fi

echo ""
echo "=== Results: $pass passed, $fail failed ==="
[ "$fail" -eq 0 ]
