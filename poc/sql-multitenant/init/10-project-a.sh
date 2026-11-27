#!/bin/sh
set -eu

: "${TENANT_A_APP_PASSWORD:?Missing TENANT_A_APP_PASSWORD}"

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=ON_ERROR_STOP=1 \
  --set=app_password="$TENANT_A_APP_PASSWORD" <<'SQL'
CREATE ROLE project_a_user
  LOGIN PASSWORD :'app_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;

REVOKE CONNECT ON DATABASE project_a FROM PUBLIC;
GRANT CONNECT ON DATABASE project_a TO project_a_user;
REVOKE ALL ON SCHEMA public FROM PUBLIC;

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
