import { describe, expect, test } from 'vitest'

import { buildSelfHostedAgentSetupPrompt } from './agent-setup-prompt-self-hosted'

const DIRECT = 'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@localhost:5432/postgres'
const SESSION =
  'postgresql://postgres.[POOLER_TENANT_ID]:[YOUR-DATABASE-PASSWORD]@localhost:5432/postgres'
const TRANSACTION =
  'postgresql://postgres.[POOLER_TENANT_ID]:[YOUR-DATABASE-PASSWORD]@localhost:6543/postgres'

const PROJECT = {
  apiUrl: 'http://localhost:8000',
  publishableKey: 'sb_publishable_123',
  jwksUrl: 'http://localhost:8000/auth/v1/.well-known/jwks.json',
  mcpUrl: 'http://localhost:8000/mcp',
  connectionStrings: {
    direct: DIRECT,
    sessionPooler: SESSION,
    transactionPooler: TRANSACTION,
    dedicatedPooler: '',
  },
}

describe('buildSelfHostedAgentSetupPrompt', () => {
  test('gives the agent the public values under their env var names', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain('my self-hosted Supabase project.')
    expect(prompt).toContain('SUPABASE_URL: `http://localhost:8000`')
    expect(prompt).toContain('SUPABASE_PUBLISHABLE_KEY: `sb_publishable_123`')
    expect(prompt).toContain('`http://localhost:8000/auth/v1/.well-known/jwks.json`')
    expect(prompt).toContain('Never ask me to paste a secret into chat')
  })

  test('leaves out the CLI steps that need a linked project or a local stack', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain("the Supabase CLI can't link to it")
    expect(prompt).not.toContain('supabase link')
    expect(prompt).not.toContain('supabase init')
    expect(prompt).not.toContain('supabase start')
    expect(prompt).not.toContain('Project ref:')
    expect(prompt).not.toContain('supabase/schemas')
    expect(prompt).not.toContain('config.toml')
    expect(prompt).not.toContain('as a connector')
    expect(prompt).not.toContain('Whether to try changes on my computer first')
    expect(prompt).toContain('`npx skills add supabase/agent-skills`')
  })

  test('lists the pooler strings first, and the direct string only for a person who exposed Postgres', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain(`\`${SESSION}\``)
    expect(prompt).toContain(`\`${TRANSACTION}\``)
    expect(prompt).toContain(
      `Direct, only after I confirm that I've exposed Postgres (https://supabase.com/docs/guides/self-hosting/accessing-postgres.md): \`${DIRECT}\``
    )
    expect(prompt.indexOf(SESSION)).toBeLessThan(prompt.indexOf(DIRECT))
    expect(prompt.indexOf(TRANSACTION)).toBeLessThan(prompt.indexOf(DIRECT))
  })

  test('says Postgres has no direct connection when Studio gives no direct string', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({
      project: { ...PROJECT, connectionStrings: { sessionPooler: SESSION } },
    })

    expect(prompt).toContain('Postgres has no direct connection unless I expose it')
  })

  test('applies schema changes with the migration tool the codebase already has, the CLI included', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    // applying the SQL another way would leave that tool with a migration it still sees as pending
    expect(prompt).toContain(
      'such as the Supabase CLI (a supabase/migrations folder), Prisma or Drizzle, write and apply every schema change with it'
    )
    // the CLI pushes by connection string, which carries the password, so the person runs it
    expect(prompt).toContain(
      'that is `npx supabase db push --remote=<postgres-url>` (`--db-url <postgres-url>` on CLI v2) with the session pooler string'
    )
    // without the pooler there is no session string, so an exposed Postgres has to be allowed
    expect(prompt).toContain("or the direct one if I've confirmed that Postgres is exposed")
    expect(prompt).toContain('I run it myself because the URL holds the password')
    expect(prompt).toContain('Otherwise use the MCP server or a connection string')
  })

  test('says where the pooler tenant ID comes from while the strings carry its placeholder', () => {
    const withPlaceholder = buildSelfHostedAgentSetupPrompt({ project: PROJECT })
    const withTenantId = buildSelfHostedAgentSetupPrompt({
      project: {
        ...PROJECT,
        connectionStrings: { sessionPooler: SESSION.replace('[POOLER_TENANT_ID]', 'my-tenant') },
      },
    })

    expect(withPlaceholder).toContain(
      'the `POOLER_TENANT_ID` value from my self-hosted configuration'
    )
    expect(withTenantId).not.toContain('POOLER_TENANT_ID')
  })

  test('says the database password is a secret from the same configuration, for the person to add', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain('the `POSTGRES_PASSWORD` value from my self-hosted configuration')
    expect(prompt).toContain("It is a secret, so I add it to my app's env file myself.")
  })

  test('has the agent ask the person for configuration values, since the configuration is theirs', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain(
      'my self-hosted configuration (https://supabase.com/docs/guides/self-hosting/docker.md)'
    )
    expect(prompt).toContain('ask me for the values you need from it, except secrets')
    // env files in the prompt are the app's: the configuration may be remote and isn't always a file
    expect(prompt).not.toContain('.env file')
    expect(prompt).not.toContain('Docker')
  })

  test('points at the self-hosting how-tos, on the web and over SSH', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    // the Markdown version of the index page doesn't list the how-tos
    expect(prompt).toContain('see https://supabase.com/docs/guides/self-hosting, or run')
    expect(prompt).not.toContain('guides/self-hosting.md')
    expect(prompt).toContain('`ssh supabase.sh`')
  })

  test('warns that the MCP server is blocked until the person enables it', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain(
      "MCP server: `http://localhost:8000/mcp`. It's blocked until I enable it"
    )
    expect(prompt).toContain('https://supabase.com/docs/guides/self-hosting/enable-mcp.md')
    // enabling it through an SSH tunnel puts it at another address than the one Studio knows
    expect(prompt).toContain("If it doesn't, ask me whether I reach it at another address")
    expect(prompt).toContain("If I haven't enabled it, carry on without it")
  })

  test('leaves settings and functions to the self-hosted configuration, which the person applies', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain('are part of my self-hosted configuration')
    expect(prompt).toContain('tell me what to set or deploy. I apply it there myself.')
    expect(prompt).toContain('Where one changes a setting in the hosted dashboard')
    expect(prompt).toContain(
      'Edge Functions (https://supabase.com/docs/guides/self-hosting/self-hosted-functions.md)'
    )
    expect(prompt).not.toContain('guides/functions/quickstart')
  })

  test('grants the API role read access in the connection check, since a new table can be closed to it', () => {
    const prompt = buildSelfHostedAgentSetupPrompt({ project: PROJECT })

    expect(prompt).toContain('grant `select` on it to the `anon` role')
  })

  test('still produces a usable prompt while project details are loading', () => {
    const prompt = buildSelfHostedAgentSetupPrompt()

    expect(prompt).not.toContain('undefined')
    expect(prompt).not.toContain('``')
    expect(prompt).not.toContain('project details')
    expect(prompt).not.toContain('the MCP server above')
    expect(prompt).toContain('1. Look at my workspace')
  })
})
