#!/bin/sh
#
# Check that a self-hosted Supabase install works, for example after an
# install or an update. One request or two per service, safe to run on a stack
# with real data: it creates one user and one bucket with a sh-check- name and
# removes them again. It never prints keys or passwords.
#
# Usage, from the directory with your .env:
#   sh tests/test-self-hosted.sh          # the URL comes from .env
#   sh tests/test-self-hosted.sh <url>    # check this URL instead
#
# Needs curl and jq. The container and pooler checks also need Docker.
# For a certificate from a private CA, set CURL_CA_BUNDLE to the CA's file.

if [ ! -f .env ]; then
    echo "Error: .env not found. Run this from the directory with your .env."
    exit 1
fi
for tool in curl jq; do
    if ! command -v "$tool" >/dev/null 2>&1; then
        echo "Error: $tool not found. Install it and run this again."
        exit 1
    fi
done

# A value from .env, without surrounding quotes, carriage returns or a comment
env_value() {
    sed -n "s/^$1=//p" .env | tail -n 1 | tr -d '\r' |
        sed -e 's/^"\([^"]*\)".*/\1/' -e t -e "s/^'\([^']*\)'.*/\1/" -e t \
            -e 's/[[:space:]]#.*//' -e 's/[[:space:]]*$//'
}

# As for Docker Compose, a COMPOSE_FILE in the environment wins over .env
compose_files="${COMPOSE_FILE:-$(env_value COMPOSE_FILE)}"
uses_override() {
    case ":$compose_files:" in *"docker-compose.$1.yml:"*) return 0 ;; esac
    return 1
}

random_hex() {
    hex=$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')
    [ "${#hex}" = 32 ] || return 1
    printf '%s' "$hex"
}

random=$(random_hex) || exit 1
name="sh-check-$random"
# The user gets an id chosen here, so it can be removed even when the answer to
# its creation never arrives.
user_id=$(echo "$random" | sed 's/^\(.\{8\}\)\(.\{4\}\).\(.\{3\}\).\(.\{3\}\)\(.\{12\}\)$/\1-\2-4\3-8\4-\5/')
user_email="$name@example.com"
user_password="Aa1!$(random_hex)" || exit 1
tmp=$(mktemp -d) || exit 1
# *_left: there may be something to remove. *_made: it was confirmed to exist.
user_left=0
user_made=0
bucket_left=0
bucket_made=0

pass=0
fail=0
skip=0

passed() {
    echo "  PASS: $1"
    pass=$((pass + 1))
}
# failed <check> <what happened> <what to look at next>
failed() {
    echo "  FAIL: $1 ($2). Next: $3"
    fail=$((fail + 1))
}
skipped() {
    echo "  SKIP: $1 ($2)"
    skip=$((skip + 1))
}
# expect <check> <wanted status> <status> <service for the logs>
expect() {
    if [ "$3" = "$2" ]; then
        passed "$1"
    else
        status="HTTP $3"
        [ "$3" = "000" ] && status="no answer"
        failed "$1" "$status, expected $2" "sh run.sh logs $4"
    fi
}

# Print the status of a request. The response body goes to $tmp/body.
request() {
    : >"$tmp/body"
    curl -s -o "$tmp/body" -w '%{http_code}' --connect-timeout 5 --max-time 30 "$@"
}
# A request with a key: the apikey header, and for a legacy key Authorization too
with_key() {
    key=$1
    shift
    [ "$legacy_only" = 0 ] || set -- -H "Authorization: Bearer $key" "$@"
    request -H "apikey: $key" "$@"
}
as_admin() { with_key "$secret_key" "$@"; }
as_client() { with_key "$client_key" "$@"; }
section() { printf '\n--- %s ---\n' "$1"; }

cleanup() {
    trap '' INT TERM HUP
    if [ "$user_left" = 1 ]; then
        status=$(as_admin -X DELETE "$url/auth/v1/admin/users/$user_id")
        [ "$status" = "200" ] || [ "$user_made" = 0 ] ||
            failed "Remove the user" "HTTP $status" "Remove $user_email in Studio"
    fi
    if [ "$bucket_left" = 1 ]; then
        for object in small.txt large.bin; do
            as_admin -X DELETE "$url/storage/v1/object/$name/$object" >/dev/null
        done
        status=$(as_admin -X DELETE "$url/storage/v1/bucket/$name")
        [ "$status" = "200" ] || [ "$bucket_made" = 0 ] ||
            failed "Remove the bucket" "HTTP $status" "Remove $name in Studio"
    fi
    rm -rf "$tmp"
}
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

# --- Keys and URL ------------------------------------------------------------

client_key=$(env_value SUPABASE_PUBLISHABLE_KEY)
secret_key=$(env_value SUPABASE_SECRET_KEY)
anon_key=$(env_value ANON_KEY)
service_role_key=$(env_value SERVICE_ROLE_KEY)
legacy_only=0
if [ -z "$client_key" ] || [ -z "$secret_key" ]; then
    legacy_only=1
    client_key=$anon_key
    secret_key=$service_role_key
fi

answers() {
    [ "$(curl -s -o /dev/null -w '%{http_code}' --connect-timeout 5 --max-time 10 "$1/")" != "000" ]
}

proxy=0
if uses_override caddy || uses_override nginx; then proxy=1; fi
gateway_port=$(env_value API_GW_HTTP_PORT)
[ -n "$gateway_port" ] || gateway_port=$(env_value KONG_HTTP_PORT)
local_url="http://localhost:${gateway_port:-8000}"

if [ -n "${1:-}" ]; then
    url=$1
    source="the argument"
elif [ "$proxy" = 1 ]; then
    url="https://$(env_value PROXY_DOMAIN)"
    source="PROXY_DOMAIN"
else
    url=$(env_value SUPABASE_PUBLIC_URL)
    source="SUPABASE_PUBLIC_URL"
    if [ -z "$url" ]; then
        url=$local_url
        source="the default, SUPABASE_PUBLIC_URL is not set"
    fi
fi
url=${url%/}

echo ""
version=$(sed -n 's/^ref=//p' .supabase-version 2>/dev/null | head -n 1)
[ -z "$version" ] || echo "Installed version: $version"
echo "Checking $url (from $source)"

if ! answers "$url"; then
    # With a proxy the gateway has no port on the host, so there is no other way in.
    if [ "$source" = "SUPABASE_PUBLIC_URL" ] && [ "$url" != "$local_url" ] && answers "$local_url"; then
        echo "WARNING: $url does not answer from this machine."
        echo "WARNING: Checking $local_url instead. The stack is checked, the public route is NOT."
        url=$local_url
    else
        echo "Error: nothing answers at $url. Next: docker compose ps"
        exit 1
    fi
fi
if [ "$legacy_only" = 1 ]; then
    echo "Note: .env has no sb_ API keys, so the legacy keys are used. To add the new keys:"
    echo "  sh utils/add-new-auth-keys.sh --update-env"
fi

section "Containers"
has_docker=0
services=""
pooler=supavisor
if uses_override pgbouncer; then pooler=pgbouncer; fi
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
    has_docker=1
    config=$(docker compose config --format json 2>/dev/null)
    # printf, not echo: the echo of sh changes a backslash in the JSON
    project=$(printf '%s\n' "$config" | jq -r '.name // empty')
    # One-shot services, such as a bucket setup job, are not expected to stay up
    services=$(printf '%s\n' "$config" |
        jq -r '.services | to_entries[] | select((.value.restart // "no") != "no") | .key')
    has_container() {
        [ -n "$(docker ps -aq --filter "label=com.docker.compose.project=$project" \
            --filter "label=com.docker.compose.service=$1")" ]
    }
    # A stack started with "docker compose -f" can run PgBouncer without
    # listing it in COMPOSE_FILE, so the containers decide
    if has_container pgbouncer && ! has_container supavisor; then
        pooler=pgbouncer
        services="$(echo "$services" | grep -vx -e supavisor -e pgbouncer) pgbouncer"
    fi
    healthy=$(docker ps --filter "label=com.docker.compose.project=$project" --filter status=running \
        --format '{{.Label "com.docker.compose.service"}} {{.Status}}' |
        grep -v -e unhealthy -e 'health: starting' | cut -d ' ' -f 1)
    if [ -z "$config" ] || [ -z "$services" ]; then
        failed "Containers" "the compose configuration can't be read" "sh run.sh config"
    else
        down=""
        for service in $services; do
            echo "$healthy" | grep -qx "$service" || down="$down $service"
        done
        if [ -z "$down" ]; then
            passed "Every service is up and healthy"
        else
            failed "Every service is up and healthy" "not so:$down" "sh run.sh logs$down"
        fi
    fi
else
    skipped "Every service is up and healthy" "no access to Docker"
fi

section "Studio"
expect "Dashboard opens with its password" 200 \
    "$(request -L -u "$(env_value DASHBOARD_USERNAME):$(env_value DASHBOARD_PASSWORD)" "$url/")" studio
expect "Dashboard is closed without a password" 401 "$(request "$url/")" api-gw

section "Auth"
user_left=1
status=$(as_admin -X POST "$url/auth/v1/admin/users" -H "Content-Type: application/json" \
    -d "{\"id\":\"$user_id\",\"email\":\"$user_email\",\"password\":\"$user_password\",\"email_confirm\":true}")
expect "Create a user" 200 "$status" auth
if [ "$status" != "200" ]; then
    case $status in 4??) user_left=0 ;; esac
    skipped "Sign in, get the user, delete the user" "there is no user"
else
    user_made=1
    if [ "$(env_value ENABLE_EMAIL_SIGNUP)" = "false" ]; then
        skipped "Sign in and get the user" "email sign-in is turned off"
    else
        status=$(as_client -X POST "$url/auth/v1/token?grant_type=password" \
            -H "Content-Type: application/json" \
            -d "{\"email\":\"$user_email\",\"password\":\"$user_password\"}")
        token=$(jq -r '.access_token // empty' "$tmp/body" 2>/dev/null)
        if [ "$status" = "200" ] && [ -z "$token" ]; then
            failed "Sign in" "HTTP 200, but no access token" "sh run.sh logs auth"
        else
            expect "Sign in" 200 "$status" auth
        fi
        if [ -z "$token" ]; then
            skipped "Get the user" "there is no access token"
        else
            status=$(request "$url/auth/v1/user" -H "apikey: $client_key" -H "Authorization: Bearer $token")
            if [ "$status" = "200" ] &&
                ! jq -e --arg id "$user_id" '.id == $id' "$tmp/body" >/dev/null 2>&1; then
                failed "Get the user" "HTTP 200, but not the user that signed in" "sh run.sh logs auth"
            else
                expect "Get the user" 200 "$status" auth
            fi
        fi
    fi
    status=$(as_admin -X DELETE "$url/auth/v1/admin/users/$user_id")
    expect "Delete the user" 200 "$status" auth
    [ "$status" != "200" ] || user_left=0
fi

section "REST"
expect "Read the API description" 200 "$(as_admin "$url/rest/v1/")" rest
# Apps query tables on another route than the API description. Which tables a
# stack has is not known here, so this asks for one that is not there, and the
# answer has to be PostgREST's own, for that name. PostgREST before version 13
# passes on the database's code for it.
status=$(as_client "$url/rest/v1/$name?select=*")
if [ "$status" = "404" ] && jq -e --arg name "$name" \
    '(.code == "PGRST205" or .code == "42P01") and (.message | contains($name))' \
    "$tmp/body" >/dev/null 2>&1; then
    passed "Ask for a table that is not there"
else
    failed "Ask for a table that is not there" "HTTP $status, or not PostgREST's answer" \
        "sh run.sh logs api-gw rest"
fi
expect "A request without a key is refused" 401 "$(request "$url/rest/v1/")" api-gw

section "Storage"
bucket_left=1
status=$(as_admin -X POST "$url/storage/v1/bucket" -H "Content-Type: application/json" \
    -d "{\"id\":\"$name\",\"name\":\"$name\",\"public\":false}")
expect "Create a bucket" 200 "$status" storage
if [ "$status" != "200" ]; then
    case $status in 4??) bucket_left=0 ;; esac
    skipped "Upload and download" "there is no bucket"
else
    bucket_made=1
    echo "sh-check $name" >"$tmp/small.txt"
    expect "Upload a file" 200 "$(as_admin -X POST "$url/storage/v1/object/$name/small.txt" \
        -H "Content-Type: text/plain" --data-binary "@$tmp/small.txt")" storage
    status=$(as_admin "$url/storage/v1/object/authenticated/$name/small.txt")
    if [ "$status" = "200" ] && cmp -s "$tmp/small.txt" "$tmp/body"; then
        passed "Download the same file"
    else
        failed "Download the same file" "HTTP $status, or other content" "sh run.sh logs storage"
    fi
    # Over 6 MB: a proxy in front of the stack can have a smaller body limit
    dd if=/dev/urandom of="$tmp/large.bin" bs=1048576 count=7 2>/dev/null
    expect "Upload a 7 MB file" 200 "$(as_admin -X POST "$url/storage/v1/object/$name/large.bin" \
        -H "Content-Type: application/octet-stream" --data-binary "@$tmp/large.bin")" storage
fi

section "Edge Functions"
if [ ! -f volumes/functions/hello/index.ts ]; then
    skipped "Call the hello function" "it was removed"
else
    status=$(as_client -X POST "$url/functions/v1/hello" -H "Content-Type: application/json" -d '{}')
    if [ "$legacy_only" = 1 ] && [ "$status" = "401" ]; then
        skipped "Call the hello function" "it needs an sb_ key"
    else
        expect "Call the hello function" 200 "$status" functions
    fi
fi

section "Realtime"
expect "Ping" 200 "$(as_client "$url/realtime/v1/api/ping")" realtime
# An accepted WebSocket stays open, so curl runs into its time limit
status=$(curl -s -o /dev/null -w '%{http_code}' --http1.1 --connect-timeout 5 --max-time 3 \
    -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" \
    -H "Sec-WebSocket-Key: c2gtY2hlY2stc29ja2V0MQ==" \
    "$url/realtime/v1/websocket?apikey=$client_key&vsn=1.0.0")
expect "Open a WebSocket" 101 "$status" realtime

section "Database pooler"
if [ "$has_docker" = 0 ]; then
    skipped "Query through the pooler" "no access to Docker"
else
    if [ "$pooler" = "pgbouncer" ]; then
        pooler_port=6432
        pooler_user=postgres
    else
        pooler_port=6543
        pooler_user="postgres.$(env_value POOLER_TENANT_ID)"
    fi
    # psql from the database container, over the network to the pooler. The
    # password is passed in the environment, not on a command line.
    database=$(env_value POSTGRES_DB)
    result=$(PGPASSWORD=$(env_value POSTGRES_PASSWORD) docker compose exec -T -e PGPASSWORD db \
        psql "host=$pooler port=$pooler_port user=$pooler_user dbname=${database:-postgres} sslmode=disable connect_timeout=10" \
        -tAc "select 'pooler_ok'" 2>/dev/null | tr -d '[:space:]')
    if [ "$result" = "pooler_ok" ]; then
        passed "Query through the pooler"
    else
        failed "Query through the pooler" "no result" "sh run.sh logs $pooler db"
    fi
fi

# Only when analytics is part of the config
if uses_override logs || echo "$services" | grep -qx analytics; then
    section "Logs"
    status=$(request -G -u "$(env_value DASHBOARD_USERNAME):$(env_value DASHBOARD_PASSWORD)" \
        "$url/api/platform/projects/default/analytics/endpoints/logs.all" \
        --data-urlencode "sql=select id from edge_logs limit 1")
    if [ "$status" = "200" ] && jq -e '.error == null and (.result | type) == "array"' "$tmp/body" >/dev/null 2>&1; then
        passed "Query the logs"
    else
        failed "Query the logs" "HTTP $status, or an error in the answer" "sh run.sh logs analytics studio"
    fi
fi

# Apps may still use the legacy keys next to the new ones
if [ "$legacy_only" = 0 ] && [ -n "$anon_key" ] && [ -n "$service_role_key" ]; then
    section "Legacy API keys"
    expect "Request with the anon key" 200 "$(request "$url/auth/v1/settings" \
        -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key")" auth
    expect "Request with the service_role key" 200 "$(request "$url/rest/v1/" \
        -H "apikey: $service_role_key" -H "Authorization: Bearer $service_role_key")" rest
fi

cleanup
trap - EXIT
echo ""
echo "=== Results: $pass passed, $fail failed, $skip skipped ==="
echo ""
[ "$fail" -eq 0 ]
