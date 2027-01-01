import { describe, expect, test, vi } from 'vitest'

import {
  getDuckLakeSetupScript,
  parseWarehouseCatalogUrl,
  type WarehouseCatalogConnection,
} from './warehouse'

const environment = vi.hoisted(() => ({ isStagingOrLocal: false }))
vi.mock('@/lib/constants', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/constants')>()),
  get IS_STAGING_OR_LOCAL() {
    return environment.isStagingOrLocal
  },
}))

const CREDENTIALS = {
  data_path: 's3://warehouse/',
  metadata_schema: 'ducklake',
  s3_access_key_id: 'test-s3-access-key-id',
  s3_endpoint: 'test-project-ref.storage.supabase.red/storage/v1/s3',
  s3_region: 'ap-southeast-1',
}

const CONNECTION: WarehouseCatalogConnection = {
  host: 'db.test-project-ref.supabase.co',
  port: '5432',
  database: 'postgres',
  user: 'postgres',
  password: 'catalog-password',
}

describe('parseWarehouseCatalogUrl', () => {
  test('splits a full Postgres URL into its parts', () => {
    expect(
      parseWarehouseCatalogUrl('postgres://postgres:pwd@db.example.supabase.co:5432/postgres')
    ).toEqual({
      host: 'db.example.supabase.co',
      port: '5432',
      database: 'postgres',
      user: 'postgres',
      password: 'pwd',
    })
  })

  test('falls back to the default port and database when omitted', () => {
    expect(parseWarehouseCatalogUrl('postgres://postgres:pwd@db.example.supabase.co')).toEqual({
      host: 'db.example.supabase.co',
      port: '5432',
      database: 'postgres',
      user: 'postgres',
      password: 'pwd',
    })
  })

  test('preserves the hostname and decodes the IPv6 hostaddr', () => {
    const connection = parseWarehouseCatalogUrl(
      'postgres://postgres:pwd@db.example.supabase.co:5432/postgres?sslmode=require&hostaddr=2001%3Adb8%3A%3A1'
    )

    expect(connection).toMatchObject({
      host: 'db.example.supabase.co',
      hostaddr: '2001:db8::1',
    })
    expect(connection).not.toBeNull()
    if (connection === null) return

    const script = getDuckLakeSetupScript({ credentials: CREDENTIALS, connection })
    expect(script).toContain("HOST 'db.example.supabase.co',")
    expect(script).toContain("HOSTADDR '2001:db8::1',")
  })

  test('removes URI brackets from legacy IPv6 hosts', () => {
    const connection = parseWarehouseCatalogUrl(
      'postgres://postgres:pwd@[2001:db8::1]:5432/postgres'
    )

    expect(connection?.host).toBe('2001:db8::1')
    expect(connection).not.toBeNull()
    if (connection === null) return

    const script = getDuckLakeSetupScript({ credentials: CREDENTIALS, connection })
    expect(script).toContain("HOST '2001:db8::1',")
    expect(script).not.toContain('HOSTADDR')
    expect(script).not.toContain('[2001:db8::1]')
  })

  test('preserves IPv4 catalog hosts', () => {
    expect(parseWarehouseCatalogUrl('postgres://postgres:pwd@192.0.2.1:5432/postgres')?.host).toBe(
      '192.0.2.1'
    )
  })

  test('ignores an empty hostaddr', () => {
    const connection = parseWarehouseCatalogUrl(
      'postgres://postgres:pwd@db.example.supabase.co/postgres?hostaddr='
    )
    expect(connection?.hostaddr).toBeUndefined()
  })

  test('decodes percent-encoded credentials', () => {
    const parsed = parseWarehouseCatalogUrl(
      'postgres://user%40name:p%40ss%3Aword@db.example.supabase.co:5432/postgres'
    )
    expect(parsed?.user).toBe('user@name')
    expect(parsed?.password).toBe('p@ss:word')
  })

  test('keeps a non-default database name', () => {
    expect(parseWarehouseCatalogUrl('postgres://u:p@host:5432/catalog_db')?.database).toBe(
      'catalog_db'
    )
  })

  test('decodes a percent-encoded database name', () => {
    expect(
      parseWarehouseCatalogUrl('postgres://u:p@host:5432/my%20catalog')?.database
    ).toBe('my catalog')
  })

  test('returns null for values that are not URLs', () => {
    expect(parseWarehouseCatalogUrl('')).toBeNull()
    expect(parseWarehouseCatalogUrl('not a url')).toBeNull()
  })
})

describe('getDuckLakeSetupScript', () => {
  const script = getDuckLakeSetupScript({ credentials: CREDENTIALS, connection: CONNECTION })

  test('creates all three secrets and attaches via the secret identifier', () => {
    expect(script).toContain('CREATE OR REPLACE SECRET ducklake_s3 (')
    expect(script).toContain('CREATE OR REPLACE SECRET ducklake_metadata (')
    expect(script).toContain('CREATE OR REPLACE SECRET ducklake_warehouse (')
    expect(script).toContain("ATTACH 'ducklake:ducklake_warehouse' AS warehouse;")
  })

  test('reads both passwords from environment variables instead of inlining them', () => {
    expect(script).toContain("SECRET getenv('DUCKLAKE_S3_SECRET')")
    expect(script).toContain("PASSWORD getenv('DUCKLAKE_METADATA_PASSWORD')")
    expect(script).not.toContain(CONNECTION.password)
  })

  test('inlines the non-secret catalog and storage values', () => {
    expect(script).toContain(`KEY_ID '${CREDENTIALS.s3_access_key_id}'`)
    expect(script).toContain(`REGION '${CREDENTIALS.s3_region}'`)
    expect(script).toContain(`ENDPOINT '${CREDENTIALS.s3_endpoint}'`)
    expect(script).toContain(`HOST '${CONNECTION.host}'`)
    expect(script).not.toContain('HOSTADDR')
    expect(script).toContain(`PORT ${CONNECTION.port}`)
    expect(script).toContain(`DATABASE '${CONNECTION.database}'`)
    expect(script).toContain(`USER '${CONNECTION.user}'`)
    expect(script).toContain(`DATA_PATH '${CREDENTIALS.data_path}'`)
  })

  test('sets METADATA_SCHEMA explicitly, since DuckLake defaults it to main', () => {
    expect(script).toContain(`METADATA_SCHEMA '${CREDENTIALS.metadata_schema}'`)
  })

  test('escapes apostrophes in interpolated values', () => {
    const escaped = getDuckLakeSetupScript({
      credentials: { ...CREDENTIALS, data_path: "s3://o'brien/" },
      connection: { ...CONNECTION, database: 'my catalog', user: "o'brien" },
    })

    expect(escaped).toContain("DATABASE 'my catalog',")
    expect(escaped).toContain("USER 'o''brien',")
    expect(escaped).toContain("DATA_PATH 's3://o''brien/',")
  })

  test('binds the metadata secret into the DuckLake secret', () => {
    expect(script).toContain("'SECRET': 'ducklake_metadata'")
    expect(script).toContain("METADATA_PATH ''")
  })
})

describe('Warehouse Flight SQL connections', () => {
  test.each([
    { isStagingOrLocal: false, domain: 'supabase.co' },
    { isStagingOrLocal: true, domain: 'supabase.red' },
  ])('uses $domain for every connection format', async ({ isStagingOrLocal, domain }) => {
    environment.isStagingOrLocal = isStagingOrLocal
    vi.resetModules()
    const warehouse = await import('./warehouse')
    const hostname = `project-ref.warehouse.${domain}`
    expect(warehouse.getWarehouseFlightSqlEndpoint('project-ref')).toBe(hostname)
    expect(warehouse.getWarehouseFlightSqlConnectionString('project-ref')).toBe(
      `flightsql://postgres:[YOUR-DATABASE-PASSWORD]@${hostname}:443?tls=enabled`
    )
    expect(warehouse.getWarehouseDatabowCommand('project-ref')).toBe(
      `# Install Databow: https://docs.columnar.tech/databow/installation/
databow --driver flightsql --uri 'grpc+tls://${hostname}:443' --username postgres --password '[YOUR-DATABASE-PASSWORD]'`
    )
  })
})
