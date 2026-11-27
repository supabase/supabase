#!/bin/sh
set -eu

: "${TENANT_A_APP_PASSWORD:?Missing TENANT_A_APP_PASSWORD}"
: "${POSTGRES_DB:?Missing POSTGRES_DB}"

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=ON_ERROR_STOP=1 \
  --set=app_password="$TENANT_A_APP_PASSWORD" \
  --set=database_name="$POSTGRES_DB" <<'SQL'
CREATE ROLE project_a_user
  LOGIN PASSWORD :'app_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
GRANT CONNECT ON DATABASE :"database_name" TO project_a_user;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

CREATE TABLE public.sql_poc_identity (
  project_id text PRIMARY KEY,
  marker text NOT NULL
);
ALTER TABLE public.sql_poc_identity ENABLE ROW LEVEL SECURITY;
INSERT INTO public.sql_poc_identity (project_id, marker)
VALUES ('A', 'SQL_POC_A_ONLY');
CREATE POLICY project_a_identity_read
  ON public.sql_poc_identity FOR SELECT TO project_a_user
  USING (project_id = 'A');
GRANT USAGE ON SCHEMA public TO project_a_user;
GRANT SELECT ON public.sql_poc_identity TO project_a_user;
SQL
