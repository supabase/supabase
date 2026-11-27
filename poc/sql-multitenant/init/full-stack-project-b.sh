#!/bin/sh
set -eu

: "${TENANT_B_APP_PASSWORD:?Missing TENANT_B_APP_PASSWORD}"
: "${POSTGRES_DB:?Missing POSTGRES_DB}"

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=ON_ERROR_STOP=1 \
  --set=app_password="$TENANT_B_APP_PASSWORD" \
  --set=database_name="$POSTGRES_DB" <<'SQL'
CREATE ROLE project_b_user
  LOGIN PASSWORD :'app_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
GRANT CONNECT ON DATABASE :"database_name" TO project_b_user;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

CREATE TABLE public.sql_poc_identity (
  project_id text PRIMARY KEY,
  marker text NOT NULL
);
ALTER TABLE public.sql_poc_identity ENABLE ROW LEVEL SECURITY;
INSERT INTO public.sql_poc_identity (project_id, marker)
VALUES ('B', 'SQL_POC_B_ONLY');
CREATE POLICY project_b_identity_read
  ON public.sql_poc_identity FOR SELECT TO project_b_user
  USING (project_id = 'B');
GRANT USAGE ON SCHEMA public TO project_b_user;
GRANT SELECT ON public.sql_poc_identity TO project_b_user;
SQL
