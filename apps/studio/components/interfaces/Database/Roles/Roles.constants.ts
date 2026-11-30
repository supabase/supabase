export const SUPABASE_ROLES = [
  'anon',
  'service_role',
  'authenticated',
  'authenticator',
  'dashboard_user',
  'supabase_admin',
  'supabase_privileged_role',
  'supabase_auth_admin',
  'supabase_functions_admin',
  'supabase_read_only_user',
  'supabase_realtime_admin',
  'supabase_replication_admin',
  'supabase_storage_admin',
  'pgbouncer',
  'pgsodium_keyholder',
  'pgsodium_keyiduser',
  'pgsodium_keymaker',
  'pgtle_admin',
  'cli_login_postgres',
  'supabase_etl_admin',
] as const

// Roles managed by Supabase whose names carry a variable suffix, e.g. support_ro_<id>
export const SUPABASE_ROLE_PREFIXES = ['support_ro_'] as const

// [Joshen] This was originally in the Roles mobx store
// Just keeping it for now in case we need to differ it from ^ SUPABASE_ROLES
export const SYSTEM_ROLES = [
  'postgres',
  'pgbouncer',
  'supabase_admin',
  'supabase_auth_admin',
  'supabase_storage_admin',
  'dashboard_user',
  'authenticator',
  'pg_database_owner',
  'pg_read_all_data',
  'pg_write_all_data',
] as const

export const ROLE_PERMISSIONS = {
  canLogin: {
    disabled: false,
    description: 'Can log in',
    grant_by_dashboard: true,
  },
  canCreateRole: {
    disabled: false,
    description: 'Can create roles',
    grant_by_dashboard: true,
  },
  canCreateDb: {
    disabled: false,
    description: 'Can create databases',
    grant_by_dashboard: true,
  },
  canBypassRls: {
    disabled: false,
    description: 'Bypass RLS',
    grant_by_dashboard: true,
  },
  isReplicationRole: {
    disabled: false,
    description: 'Replication and backups',
    grant_by_dashboard: true,
  },
  isSuperuser: {
    disabled: true,
    description: 'Superuser',
    grant_by_dashboard: false,
  },
} as const
