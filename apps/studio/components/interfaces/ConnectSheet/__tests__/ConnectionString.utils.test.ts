import { describe, expect, test } from 'vitest'

import type { ConnectionStringMethod } from '../Connect.constants'
import type { ConnectionStringPooler } from '../Connect.types'
import {
  appendConnectionStringParams,
  applyTemporaryAccessToConnectionString,
  applyTemporaryAccessToPooler,
  buildTokenConnectionString,
  buildConnectionParameters,
  buildConnectionStringWithPassword,
  buildDotnetConnectionString,
  buildJdbcString,
  buildPsqlCommand,
  buildSafeConnectionString,
  DEFAULT_PORT,
  parseConnectionParams,
  PASSWORD_PLACEHOLDER,
  resolveConnectionString,
  TOKEN_PASSWORD_PLACEHOLDER,
  withRequiredSslmode,
} from '../ConnectionString.utils'

describe('parseConnectionParams', () => {
  test.each(['', 'not a url'])('returns hidden defaults for %j', (uri) => {
    expect(parseConnectionParams(uri)).toEqual({
      host: 'hidden',
      port: DEFAULT_PORT,
      user: 'hidden',
      database: 'hidden',
      search: '',
    })
  })

  test('parses a platform-shaped connection string', () => {
    const uri =
      'postgresql://postgres.projref:[YOUR-DATABASE-PASSWORD]@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
    expect(parseConnectionParams(uri)).toEqual({
      host: 'aws-0-eu-west-1.pooler.supabase.com',
      port: '6543',
      user: 'postgres.projref',
      database: 'postgres',
      search: '',
    })
  })

  test('keeps the query string in search', () => {
    const uri =
      'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@db.proj.supabase.co:5432/postgres?sslmode=require&sslnegotiation=direct'
    expect(parseConnectionParams(uri).search).toBe('?sslmode=require&sslnegotiation=direct')
  })

  test('decodes percent-encoded bracket placeholders in the user info', () => {
    // The URL parser percent-encodes the `[`/`]` in self-hosted's POOLER_TENANT_ID placeholder.
    // parseConnectionParams must decode so the displayed user matches what we wrote.
    const uri =
      'postgresql://postgres.[POOLER_TENANT_ID]:[YOUR-DATABASE-PASSWORD]@supabase.example.com:6543/postgres'
    expect(parseConnectionParams(uri).user).toBe('postgres.[POOLER_TENANT_ID]')
  })
})

describe('buildSafeConnectionString', () => {
  test('returns empty string when input is empty', () => {
    expect(buildSafeConnectionString('', parseConnectionParams(''))).toBe('')
  })

  test('rebuilds the URL with PASSWORD_PLACEHOLDER and the parsed params (round-trips brackets)', () => {
    const uri =
      'postgresql://postgres.[POOLER_TENANT_ID]:[YOUR-DATABASE-PASSWORD]@supabase.example.com:6543/postgres'
    const params = parseConnectionParams(uri)
    const safe = buildSafeConnectionString(uri, params)
    expect(safe).toBe(
      `postgresql://postgres.[POOLER_TENANT_ID]:${PASSWORD_PLACEHOLDER}@supabase.example.com:6543/postgres`
    )
  })

  test('preserves search params from the original URL', () => {
    const uri =
      'postgresql://postgres.proj:[YOUR-DATABASE-PASSWORD]@host:5432/postgres?sslmode=require'
    const params = parseConnectionParams(uri)
    expect(buildSafeConnectionString(uri, params)).toContain('?sslmode=require')
  })
})

describe('buildConnectionStringWithPassword', () => {
  test('returns the original string when input or password is empty', () => {
    const uri = `postgresql://postgres:${PASSWORD_PLACEHOLDER}@localhost:5432/postgres`

    expect(buildConnectionStringWithPassword('', 'password')).toBe('')
    expect(buildConnectionStringWithPassword(uri, '')).toBe(uri)
  })

  test('replaces every password placeholder with the encoded password', () => {
    const uri = `postgresql://postgres:${PASSWORD_PLACEHOLDER}@localhost:5432/postgres?password=${PASSWORD_PLACEHOLDER}`

    expect(buildConnectionStringWithPassword(uri, 'p@ss/word#1')).toBe(
      'postgresql://postgres:p%40ss%2Fword%231@localhost:5432/postgres?password=p%40ss%2Fword%231'
    )
  })
})

describe('resolveConnectionString', () => {
  const pooler: ConnectionStringPooler = {
    transactionShared: 'tx-shared',
    sessionShared: 'session-shared',
    transactionDedicated: 'tx-dedicated',
    sessionDedicated: 'session-dedicated',
    ipv4SupportedForDedicatedPooler: true,
    direct: 'direct-uri',
  }

  test('returns empty string when pooler bag is undefined', () => {
    expect(
      resolveConnectionString({
        connectionMethod: 'direct',
        useSharedPooler: false,
        connectionStringPooler: undefined,
      })
    ).toBe('')
  })

  test.each<[ConnectionStringMethod, boolean, ConnectionStringPooler, string]>([
    ['direct', false, pooler, 'direct-uri'],
    ['session', false, pooler, 'session-shared'],
    // transaction prefers the dedicated pooler when available
    ['transaction', false, pooler, 'tx-dedicated'],
    ['transaction', true, pooler, 'tx-shared'],
    ['transaction', false, { ...pooler, transactionDedicated: undefined }, 'tx-shared'],
  ])(
    '%s method (useSharedPooler: %s) resolves the expected URI',
    (connectionMethod, useSharedPooler, connectionStringPooler, expected) => {
      expect(
        resolveConnectionString({ connectionMethod, useSharedPooler, connectionStringPooler })
      ).toBe(expected)
    }
  )
})

describe('appendConnectionStringParams', () => {
  test('joins with ? when the URI has no query string', () => {
    expect(appendConnectionStringParams('postgresql://u@h:5432/db', 'pgbouncer=true')).toBe(
      'postgresql://u@h:5432/db?pgbouncer=true'
    )
  })

  test('joins with & when the URI already has a query string', () => {
    expect(
      appendConnectionStringParams('postgresql://u@h:5432/db?sslmode=require', 'pgbouncer=true')
    ).toBe('postgresql://u@h:5432/db?sslmode=require&pgbouncer=true')
  })

  test('returns the URI unchanged for empty inputs', () => {
    expect(appendConnectionStringParams('', 'pgbouncer=true')).toBe('')
    expect(appendConnectionStringParams('postgresql://u@h:5432/db', '')).toBe(
      'postgresql://u@h:5432/db'
    )
  })
})

describe('buildPsqlCommand', () => {
  const params = {
    host: 'db.proj.supabase.co',
    port: '5432',
    user: 'postgres',
    database: 'postgres',
    search: '',
  }

  test('uses flag form when there is no query string', () => {
    expect(buildPsqlCommand(params)).toBe(
      'psql -h db.proj.supabase.co -p 5432 -d postgres -U postgres'
    )
  })

  test('falls back to the URI form when the query string must be carried', () => {
    expect(buildPsqlCommand({ ...params, search: '?sslmode=require&sslnegotiation=direct' })).toBe(
      'psql "postgresql://postgres@db.proj.supabase.co:5432/postgres?sslmode=require&sslnegotiation=direct"'
    )
  })
})

describe('buildJdbcString', () => {
  const params = {
    host: 'db.proj.supabase.co',
    port: '5432',
    user: 'postgres',
    database: 'postgres',
    search: '',
  }

  test('builds the base string without extra params', () => {
    expect(buildJdbcString(params)).toBe(
      `jdbc:postgresql://db.proj.supabase.co:5432/postgres?user=postgres&password=${PASSWORD_PLACEHOLDER}`
    )
  })

  test('appends the query string using pgJDBC casing for sslnegotiation', () => {
    expect(buildJdbcString({ ...params, search: '?sslmode=require&sslnegotiation=direct' })).toBe(
      `jdbc:postgresql://db.proj.supabase.co:5432/postgres?user=postgres&password=${PASSWORD_PLACEHOLDER}&sslmode=require&sslNegotiation=direct`
    )
  })
})

describe('withRequiredSslmode', () => {
  test('returns ?sslmode=require for an empty search', () => {
    expect(withRequiredSslmode('')).toBe('?sslmode=require')
  })

  test('leaves a search that already sets sslmode unchanged', () => {
    expect(withRequiredSslmode('?sslmode=require&sslnegotiation=direct')).toBe(
      '?sslmode=require&sslnegotiation=direct'
    )
  })

  test('appends sslmode=require to existing params without it', () => {
    expect(withRequiredSslmode('?options=reference%3Dproj')).toBe(
      '?options=reference%3Dproj&sslmode=require'
    )
  })
})

describe('buildDotnetConnectionString', () => {
  const params = {
    host: 'db.proj.supabase.co',
    port: '5432',
    user: 'postgres',
    database: 'postgres',
    search: '',
  }

  test('builds the base Npgsql string without SSL negotiation', () => {
    expect(buildDotnetConnectionString(params)).toBe(
      `Host=db.proj.supabase.co;Port=5432;Database=postgres;Username=postgres;Password=${PASSWORD_PLACEHOLDER};SSL Mode=Require;Trust Server Certificate=true`
    )
  })

  test('appends SSL Negotiation=Direct when the URI requires direct negotiation', () => {
    expect(
      buildDotnetConnectionString({
        ...params,
        port: '5433',
        search: '?sslmode=require&sslnegotiation=direct',
      })
    ).toBe(
      `Host=db.proj.supabase.co;Port=5433;Database=postgres;Username=postgres;Password=${PASSWORD_PLACEHOLDER};SSL Mode=Require;Trust Server Certificate=true;SSL Negotiation=Direct`
    )
  })
})

describe('buildConnectionParameters', () => {
  test('produces host/port/database/user rows in display order', () => {
    expect(
      buildConnectionParameters({
        host: 'h',
        port: '5432',
        user: 'u',
        database: 'd',
        search: '',
      })
    ).toEqual([
      { key: 'host', value: 'h' },
      { key: 'port', value: '5432' },
      { key: 'database', value: 'd' },
      { key: 'user', value: 'u' },
    ])
  })
})

describe('applyTemporaryAccessToConnectionString', () => {
  test.each([PASSWORD_PLACEHOLDER, '[YOUR-PASSWORD]'])(
    'rewrites a direct URI with the %s password placeholder',
    (placeholder) => {
      const uri = `postgresql://postgres:${placeholder}@db.proj.supabase.co:5432/postgres?sslmode=require`

      expect(applyTemporaryAccessToConnectionString('', { role: 'analytics' })).toBe('')
      expect(applyTemporaryAccessToConnectionString(uri, { role: '' })).toBe(uri)
      expect(applyTemporaryAccessToConnectionString(uri, { role: 'analytics' })).toBe(
        `postgresql://analytics:${TOKEN_PASSWORD_PLACEHOLDER}@db.proj.supabase.co:5432/postgres?sslmode=require`
      )
    }
  )

  test('appends jit on shared pooler URIs once', () => {
    const uri = `postgresql://postgres.projref:${PASSWORD_PLACEHOLDER}@aws-0-eu-west-1.pooler.supabase.com:6543/postgres`
    const withJit = applyTemporaryAccessToConnectionString(uri, {
      role: 'analytics',
      addPoolerJitOption: true,
    })

    expect(withJit).toBe(
      `postgresql://analytics.projref:${TOKEN_PASSWORD_PLACEHOLDER}@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require&options=-c%20jit%3Dtrue`
    )
    expect(
      applyTemporaryAccessToConnectionString(withJit, {
        role: 'analytics',
        addPoolerJitOption: true,
      })
    ).toBe(withJit)
  })
})

describe('applyTemporaryAccessToPooler', () => {
  test('uses only direct and shared pooler strings for a granted role', () => {
    const rewritten = applyTemporaryAccessToPooler(
      {
        transactionShared: `postgresql://postgres.proj:${PASSWORD_PLACEHOLDER}@pooler:6543/postgres`,
        sessionShared: `postgresql://postgres.proj:${PASSWORD_PLACEHOLDER}@pooler:5432/postgres`,
        transactionDedicated: `postgresql://postgres.proj:${PASSWORD_PLACEHOLDER}@dedicated:6543/postgres`,
        sessionDedicated: `postgresql://postgres:${PASSWORD_PLACEHOLDER}@db.host:5432/postgres?sslmode=require`,
        ipv4SupportedForDedicatedPooler: true,
        direct: `postgresql://postgres:${PASSWORD_PLACEHOLDER}@db.host:5432/postgres?sslmode=require`,
      },
      'analytics'
    )

    expect(rewritten.direct).toBe(
      `postgresql://analytics:${TOKEN_PASSWORD_PLACEHOLDER}@db.host:5432/postgres?sslmode=require`
    )
    expect(rewritten.transactionShared).toContain('sslmode=require&options=-c%20jit%3Dtrue')
    expect(rewritten.sessionShared).toContain('sslmode=require&options=-c%20jit%3Dtrue')
    expect(rewritten.transactionDedicated).toBeUndefined()
    expect(rewritten.sessionDedicated).toBeUndefined()
  })
})

test('uses shared transaction pooling with a granted role when a dedicated pooler exists', () => {
  expect(
    resolveConnectionString({
      connectionMethod: 'transaction',
      useSharedPooler: false,
      grantRole: 'analytics',
      connectionStringPooler: {
        transactionShared: `postgresql://postgres.proj:${PASSWORD_PLACEHOLDER}@shared:6543/postgres`,
        transactionDedicated: `postgresql://postgres:${PASSWORD_PLACEHOLDER}@dedicated:6543/postgres`,
        sessionShared: '',
        ipv4SupportedForDedicatedPooler: true,
      },
    })
  ).toBe(
    `postgresql://analytics.proj:${TOKEN_PASSWORD_PLACEHOLDER}@shared:6543/postgres?sslmode=require&options=-c%20jit%3Dtrue`
  )
})

describe('buildTokenConnectionString', () => {
  test('uses the granted role and requires SSL for direct connections without adding pooler token options', () => {
    const uri = buildTokenConnectionString({
      connectionString:
        'postgresql://postgres:secret@db.project.supabase.co:5432/postgres?sslnegotiation=direct',
      role: 'reader/one',
      projectRef: 'project',
      method: 'direct',
    })
    const parsed = new URL(uri)
    expect(decodeURIComponent(parsed.username)).toBe('reader/one')
    expect(uri).toContain('[ACCOUNT_ACCESS_TOKEN]')
    expect(uri).not.toContain('secret')
    expect(parsed.hostname).toBe('db.project.supabase.co')
    expect(parsed.searchParams.get('sslmode')).toBe('require')
    expect(parsed.searchParams.get('sslnegotiation')).toBe('direct')
    expect(parsed.searchParams.has('options')).toBe(false)
  })

  test('uses the project-qualified role and token option for shared pooler connections while preserving options', () => {
    const uri = buildTokenConnectionString({
      connectionString:
        'postgresql://postgres.project:secret@pooler.example.com:5432/postgres?options=reference%3Dproject&sslmode=verify-full&application_name=report%2Bexport%20job',
      role: 'reader/one',
      projectRef: 'project',
      method: 'session',
    })
    const parsed = new URL(uri)
    expect(decodeURIComponent(parsed.username)).toBe('reader/one.project')
    expect(parsed.hostname).toBe('pooler.example.com')
    expect(parsed.port).toBe('5432')
    expect(parsed.searchParams.get('sslmode')).toBe('verify-full')
    expect(parsed.searchParams.get('options')).toContain('reference=project')
    expect(parsed.searchParams.get('options')).toContain('-c jit=true')
    expect(uri).toContain('options=reference%3Dproject%20-c%20jit%3Dtrue')
    expect(uri).not.toContain('+')
    expect(uri).toContain('application_name=report%2Bexport%20job')
    expect(parsed.searchParams.get('application_name')).toBe('report+export job')
    expect(uri).toContain('[ACCOUNT_ACCESS_TOKEN]')
    expect(uri).not.toContain('secret')
  })

  test('upgrades a non-SSL setting to require token connections over SSL', () => {
    const uri = buildTokenConnectionString({
      connectionString:
        'postgresql://postgres@db.project.supabase.co:5432/postgres?sslmode=disable',
      role: 'reader',
      projectRef: 'project',
      method: 'direct',
    })
    expect(new URL(uri).searchParams.get('sslmode')).toBe('require')
  })

  test.each(['', 'not a connection string'])(
    'does not generate a copyable string from %j',
    (connectionString) => {
      expect(
        buildTokenConnectionString({
          connectionString,
          role: 'reader',
          projectRef: 'project',
          method: 'session',
        })
      ).toBe('')
    }
  )
})
