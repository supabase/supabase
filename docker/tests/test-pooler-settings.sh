#!/bin/sh
#
# Supavisor keeps its settings in the database, so volumes/pooler/pooler.exs has
# to apply the values from .env each time the pooler starts. Saves outdated
# settings, restarts the pooler, and checks that the values from .env are back
# and that other pooler users are kept. Restores the original settings on exit.
#
# Usage (from the docker/ directory of a running local stack):
#   sh tests/test-pooler-settings.sh
#
# Skipped when PgBouncer replaces Supavisor.
#

set -eu

if [ ! -f .env ] || [ ! -d volumes/pooler ]; then
    echo "Error: run from the docker/ directory of the running stack."
    exit 1
fi

# Assigned first, so that a failed lookup stops the test.
running_services=$(docker compose ps --services --status running)
if echo "$running_services" | grep -qx pgbouncer; then
    echo "SKIP: PgBouncer replaces Supavisor in this setup."
    exit 0
fi

container_id=$(docker compose ps -q supavisor)
if [ -z "$container_id" ]; then
    echo "Error: the supavisor service is not running."
    exit 1
fi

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

# Read the live settings: .env may have changed since the container started.
pooler_env() {
    docker exec "$container_id" printenv "$1"
}
tenant_id=$(pooler_env POOLER_TENANT_ID)
db_host=$(pooler_env POSTGRES_HOST)
db_port=$(pooler_env POSTGRES_PORT)
db_name=$(pooler_env POSTGRES_DB)
pool_size=$(pooler_env POOLER_DEFAULT_POOL_SIZE)
max_clients=$(pooler_env POOLER_MAX_CLIENT_CONN)

test_user="settings_test_$$"

# The SQL comes from stdin, since psql doesn't replace variables in -c.
psql_exec() {
    docker exec -i supabase-db psql -U supabase_admin -d _supabase -v ON_ERROR_STOP=1 -qtA -F ' ' \
        -v tenant="$tenant_id" -v test_user="$test_user"
}

# The pool size is saved twice: for the tenant and for its manager user.
saved_settings() {
    psql_exec <<'EOF'
select t.db_host, t.db_port, t.db_database, t.default_max_clients, t.default_pool_size, u.pool_size
from _supavisor.tenants t
join _supavisor.users u on u.tenant_external_id = t.external_id and u.is_manager
where t.external_id = :'tenant';
EOF
}

# Prints the SQL that restores the current settings. Postgres quotes the values.
restore_settings_sql() {
    psql_exec <<'EOF'
select format(
    'update _supavisor.tenants
    set db_host = %L, db_port = %L, db_database = %L, default_max_clients = %L, default_pool_size = %L
    where external_id = %L;
    update _supavisor.users set pool_size = %L
    where tenant_external_id = %L and is_manager;',
    t.db_host, t.db_port, t.db_database, t.default_max_clients, t.default_pool_size, t.external_id,
    u.pool_size, t.external_id
)
from _supavisor.tenants t
join _supavisor.users u on u.tenant_external_id = t.external_id and u.is_manager
where t.external_id = :'tenant';
EOF
}

save_outdated_settings() {
    psql_exec <<'EOF'
update _supavisor.tenants
set db_host = 'outdated-host', db_port = 1, db_database = 'outdated_db', default_max_clients = 1, default_pool_size = 1
where external_id = :'tenant';
update _supavisor.users set pool_size = 1
where tenant_external_id = :'tenant' and is_manager;
EOF
}

# The password is a copy, since the pooler has to be able to decrypt it.
add_test_user() {
    psql_exec <<'EOF'
insert into _supavisor.users
    (id, db_user_alias, db_user, db_pass_encrypted, pool_size, mode_type, is_manager, tenant_external_id, inserted_at, updated_at)
select gen_random_uuid(), :'test_user', :'test_user', db_pass_encrypted, 7, mode_type, false, tenant_external_id, now(), now()
from _supavisor.users
where tenant_external_id = :'tenant' and is_manager;
EOF
}

test_user_pool_size() {
    psql_exec <<'EOF'
select pool_size from _supavisor.users where tenant_external_id = :'tenant' and db_user = :'test_user';
EOF
}

delete_test_user() {
    psql_exec <<'EOF'
delete from _supavisor.users where tenant_external_id = :'tenant' and db_user = :'test_user';
EOF
}

pooler_health() {
    docker inspect -f '{{.State.Health.Status}}' "$container_id"
}

# wait_for <expected> <command>: output of the command, retried for up to a minute
wait_for() {
    output=""
    for _ in $(seq 60); do
        output=$("$2")
        [ "$output" = "$1" ] && break
        sleep 1
    done
    echo "$output"
}

restore_sql=$(restore_settings_sql)
if [ -z "$restore_sql" ]; then
    echo "Error: the pooler has no saved settings for tenant '$tenant_id'."
    exit 1
fi

cleanup() {
    status=$?
    if ! printf '%s\n' "$restore_sql" | psql_exec; then
        echo "Error: the original pooler settings were not restored."
        status=1
    fi
    if ! delete_test_user; then
        echo "Error: the test user '$test_user' was not deleted."
        status=1
    fi
    exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP

echo ""
echo "--- Pooler settings ---"

save_outdated_settings
add_test_user
docker restart "$container_id" >/dev/null

# Wait for the settings, not for the health check: Supavisor already runs, and
# can report healthy, while pooler.exs is still applying them.
env_settings="$db_host $db_port $db_name $max_clients $pool_size $pool_size"
check "Settings from .env are applied" "$env_settings" "$(wait_for "$env_settings" saved_settings)"
check "Other pooler users are kept" "7" "$(test_user_pool_size)"
check "Pooler is healthy after the restart" "healthy" "$(wait_for healthy pooler_health)"

echo ""
echo "=== Results: $pass passed, $fail failed ==="
echo ""

if [ "$fail" -gt 0 ]; then
    exit 1
fi
