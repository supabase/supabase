import { addAPIMock } from '@/tests/lib/msw'

/** The project settings `useProjectApiUrl` reads the API endpoint from. */
export const mockProjectSettings = () =>
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/settings',
    response: {
      app_config: {
        endpoint: 'default.supabase.co',
        db_schema: 'public',
        storage_endpoint: 'default.supabase.co',
      },
      cloud_provider: 'AWS',
      db_dns_name: 'db.default.supabase.co',
      db_host: 'db.default.supabase.co',
      db_name: 'postgres',
      db_port: 5432,
      db_user: 'postgres',
      inserted_at: '2026-01-01T00:00:00.000Z',
      name: 'Production',
      ref: 'default',
      region: 'us-east-1',
      ssl_enforced: false,
      status: 'ACTIVE_HEALTHY',
    },
  })

/** Everything else the project's API URL and connection strings load: add-ons, custom domain, poolers. */
export const mockProjectConnectionDeps = () => {
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/entitlements',
    response: { entitlements: [] },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/config/pgbouncer',
    response: {
      connection_string:
        'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@db.default.supabase.co:6543/postgres',
      db_dns_name: 'db.default.supabase.co',
      db_host: 'db.default.supabase.co',
      db_name: 'postgres',
      db_port: 6543,
      db_user: 'postgres',
      inserted_at: '2026-01-01T00:00:00.000Z',
      pgbouncer_enabled: false,
      pool_mode: 'transaction',
      ssl_enforced: false,
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/config/supavisor',
    response: [],
  })
  addAPIMock({
    method: 'get',
    path: '/platform/profile/access-tokens',
    response: [],
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/billing/addons',
    response: { selected_addons: [], available_addons: [], ref: 'default' },
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/custom-hostname',
    response: {
      status: '1_not_started',
      custom_hostname: '',
      data: {
        errors: [],
        messages: [],
        success: true,
        result: { hostname: 'api.example.com', id: 'hostname-id' },
      },
    },
  })
}
