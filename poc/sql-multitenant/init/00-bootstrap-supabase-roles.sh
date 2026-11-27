#!/bin/sh
set -eu

# The pinned supabase/postgres image's migration runner connects as
# supabase_admin before it processes its nested init-scripts directory. The
# initial-schema migration creates the remaining Supabase roles, so only this
# prerequisite role belongs in the early bootstrap.
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_admin') THEN
    CREATE ROLE supabase_admin SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN REPLICATION BYPASSRLS;
  END IF;
END
$$;
SQL
