-- NOTE: change to your own passwords for production environments
\set pgpass `echo "$POSTGRES_PASSWORD"`
\set pgpass_read_only `echo "$POSTGRES_PASSWORD_READ_ONLY"`

ALTER USER authenticator WITH PASSWORD :'pgpass';
ALTER USER pgbouncer WITH PASSWORD :'pgpass';
ALTER USER supabase_auth_admin WITH PASSWORD :'pgpass';
ALTER USER supabase_functions_admin WITH PASSWORD :'pgpass';
ALTER USER supabase_storage_admin WITH PASSWORD :'pgpass';

-- An empty value leaves the role without a password, so it can't log in
ALTER USER supabase_read_only_user WITH PASSWORD :'pgpass_read_only';
