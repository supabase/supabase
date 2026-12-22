import { describe, expect, test } from 'vitest'

import { buildAgentSetupPrompt, buildConnectionStringLines } from './agent-setup-prompt'

const DIRECT =
  'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@db.abcdefghijklmnop.supabase.co:5432/postgres'
const SESSION =
  'postgresql://postgres.abcdefghijklmnop:[YOUR-DATABASE-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres'
const TRANSACTION =
  'postgresql://postgres.abcdefghijklmnop:[YOUR-DATABASE-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres'
const DEDICATED =
  'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@db.abcdefghijklmnop.supabase.co:6543/postgres'

const PLATFORM_PROJECT = {
  name: 'Acme',
  ref: 'abcdefghijklmnop',
  apiUrl: 'https://abcdefghijklmnop.supabase.co',
  publishableKey: 'sb_publishable_123',
  jwksUrl: 'https://abcdefghijklmnop.supabase.co/auth/v1/.well-known/jwks.json',
  mcpUrl: 'https://mcp.supabase.com/mcp?project_ref=abcdefghijklmnop',
  connectionStrings: {
    direct: DIRECT,
    sessionPooler: SESSION,
    transactionPooler: TRANSACTION,
    dedicatedPooler: DEDICATED,
  },
  hasIpv4Addon: false,
  secretKeyUrl: 'https://supabase.com/dashboard/project/abcdefghijklmnop/settings/api-keys',
  databasePasswordUrl: 'https://supabase.com/dashboard/project/abcdefghijklmnop/database/settings',
}
const PLATFORM_CONTEXT = { project: PLATFORM_PROJECT, isPlatform: true }

const SELF_HOSTED_DIRECT = 'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@localhost:5432/postgres'
const SELF_HOSTED_SESSION =
  'postgresql://postgres.[POOLER_TENANT_ID]:[YOUR-DATABASE-PASSWORD]@localhost:5432/postgres'
const SELF_HOSTED_TRANSACTION =
  'postgresql://postgres.[POOLER_TENANT_ID]:[YOUR-DATABASE-PASSWORD]@localhost:6543/postgres'

const SELF_HOSTED_PROJECT = {
  name: 'Default Project',
  ref: 'default',
  apiUrl: 'http://localhost:8000',
  publishableKey: 'sb_publishable_123',
  mcpUrl: 'http://localhost:8000/mcp',
  connectionStrings: {
    direct: SELF_HOSTED_DIRECT,
    sessionPooler: SELF_HOSTED_SESSION,
    transactionPooler: SELF_HOSTED_TRANSACTION,
    dedicatedPooler: '',
  },
}
const SELF_HOSTED_CONTEXT = { project: SELF_HOSTED_PROJECT, isPlatform: false, isSelfHosted: true }
// the local CLI stack is also not the platform, and keeps the CLI workflow
const CLI_CONTEXT = { project: SELF_HOSTED_PROJECT, isPlatform: false }

describe('buildAgentSetupPrompt with a project', () => {
  test('gives the agent the same public values as the Connect sheet, under their env var names', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('my Supabase project "Acme"')
    expect(prompt).toContain('Project ref: `abcdefghijklmnop`')
    expect(prompt).toContain('SUPABASE_URL: `https://abcdefghijklmnop.supabase.co`')
    expect(prompt).toContain('SUPABASE_PUBLISHABLE_KEY: `sb_publishable_123`')
    expect(prompt).toContain('`https://abcdefghijklmnop.supabase.co/auth/v1/.well-known/jwks.json`')
    expect(prompt).toContain(
      'MCP server: `https://mcp.supabase.com/mcp?project_ref=abcdefghijklmnop`'
    )
  })

  test('lists every connection option so the agent can pick one for how the app runs', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    for (const uri of [DIRECT, SESSION, TRANSACTION, DEDICATED]) {
      expect(prompt).toContain(`\`${uri}\``)
    }
  })

  test('keeps secrets out and links to where the person can get them instead', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('[YOUR-DATABASE-PASSWORD]')
    expect(prompt).toContain(
      'Secret key: https://supabase.com/dashboard/project/abcdefghijklmnop/settings/api-keys'
    )
    expect(prompt).toContain(
      'https://supabase.com/dashboard/project/abcdefghijklmnop/database/settings'
    )
    expect(prompt).toContain('Never ask me to paste a secret into chat')
    expect(prompt).not.toMatch(/sb_secret_|service_role/)
  })

  test('links the CLI to this project, with sign-in left to the person since it needs a browser', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('Ask me to run `npx supabase login` in my own terminal')
    expect(prompt).toContain('`npx supabase link --project-ref abcdefghijklmnop`')
  })

  test('brings existing tables in from the hosted project, since the local database starts empty', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    // an agent run can't answer the pull's confirmation, so the person approves it in chat instead
    expect(prompt).toContain('`npx supabase db pull --yes --remote`')
    expect(prompt).toContain('wait for my OK before you run it')
    // schema files exported from the empty local database would make the first sync drop every table
    expect(prompt).toContain('`npx supabase db schema declarative generate --remote`')
  })

  test('sends the agent to the MCP server for the publishable key when the prompt has none', () => {
    const prompt = buildAgentSetupPrompt({
      project: { ...PLATFORM_PROJECT, publishableKey: null },
      isPlatform: true,
    })

    expect(prompt).not.toContain('SUPABASE_PUBLISHABLE_KEY')
    expect(prompt).toContain('get my publishable key from the MCP server')
  })

  test('grants the API role read access in the connection check, since a new table can be closed to it', () => {
    for (const context of [PLATFORM_CONTEXT, CLI_CONTEXT, SELF_HOSTED_CONTEXT]) {
      expect(buildAgentSetupPrompt(context)).toContain('grant `select` on it to the `anon` role')
    }
  })

  test('skips the steps that need a hosted project on the local CLI stack', () => {
    const prompt = buildAgentSetupPrompt(CLI_CONTEXT)

    expect(prompt).not.toContain('supabase link')
    expect(prompt).not.toContain('supabase login')
    expect(prompt).not.toContain('--remote')
    expect(prompt).not.toContain('Project ref:')
    expect(prompt).not.toContain('config push')
    expect(prompt).toContain('`npx supabase start`')
    expect(prompt).toContain('`npx skills add supabase/agent-skills`')
    // the stack is already local, so it isn't called self-hosted and there's no local-or-direct choice
    expect(prompt).toContain('my local development environment')
    expect(prompt).not.toContain('self-hosted')
    expect(prompt).not.toContain('Whether to try changes on my computer first')
  })

  test('still produces a usable prompt while project details are loading', () => {
    const prompt = buildAgentSetupPrompt({ project: {}, isPlatform: true })

    expect(prompt).not.toContain('undefined')
    expect(prompt).not.toContain('``')
    expect(prompt).not.toContain('project details')
    expect(prompt).not.toContain('self-hosted')
    expect(prompt).not.toContain('supabase link')
  })
})

describe('buildAgentSetupPrompt for a self-hosted project', () => {
  test('leaves the CLI workflow out, since the CLI has no self-hosted project to link to', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).toContain('my self-hosted Supabase project.')
    expect(prompt).not.toContain('Default Project')
    expect(prompt).not.toContain('Whether to try changes on my computer first')
    expect(prompt).not.toContain('npx supabase')
    expect(prompt).not.toContain('Project ref:')
    expect(prompt).not.toContain('supabase/schemas')
    expect(prompt).not.toContain('as a connector')
    expect(prompt).toContain('`npx skills add supabase/agent-skills`')
  })

  test('lists only the pooler strings, since Postgres is not published by default', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).toContain(`\`${SELF_HOSTED_SESSION}\``)
    expect(prompt).toContain(`\`${SELF_HOSTED_TRANSACTION}\``)
    expect(prompt).not.toContain(SELF_HOSTED_DIRECT)
    expect(prompt).not.toContain('IPv4')
    expect(prompt).toContain('https://supabase.com/docs/guides/self-hosting/accessing-postgres.md')
  })

  test('says where the pooler tenant ID comes from while the strings carry its placeholder', () => {
    const withPlaceholder = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)
    const withTenantId = buildAgentSetupPrompt({
      ...SELF_HOSTED_CONTEXT,
      project: {
        ...SELF_HOSTED_PROJECT,
        connectionStrings: {
          sessionPooler: SELF_HOSTED_SESSION.replace('[POOLER_TENANT_ID]', 'my-tenant'),
        },
      },
    })

    expect(withPlaceholder).toContain(
      'the `POOLER_TENANT_ID` value from my self-hosted configuration'
    )
    expect(withTenantId).not.toContain('POOLER_TENANT_ID')
  })

  test('says the database password is a secret from the same configuration, for the person to add', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).toContain('the `POSTGRES_PASSWORD` value from my self-hosted configuration')
    expect(prompt).toContain("It is a secret, so I add it to my app's env file myself.")
  })

  test('has the agent ask the person for configuration values, since the configuration is theirs', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).toContain(
      'my self-hosted configuration (https://supabase.com/docs/guides/self-hosting/docker.md)'
    )
    expect(prompt).toContain('ask me for the values you need from it, except secrets')
    // env files in the prompt are the app's: the configuration may be remote and isn't always a file
    expect(prompt).not.toContain('.env file')
  })

  test('points at the self-hosting how-tos, on the web and over SSH', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    // the Markdown version of the index page doesn't list the how-tos
    expect(prompt).toContain('see https://supabase.com/docs/guides/self-hosting, or run')
    expect(prompt).not.toContain('guides/self-hosting.md')
    expect(prompt).toContain('`ssh supabase.sh`')
    expect(buildAgentSetupPrompt(CLI_CONTEXT)).not.toContain('ssh supabase.sh')
  })

  test('warns that the MCP server is blocked until the person enables it', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).toContain(
      "MCP server: `http://localhost:8000/mcp`. It's blocked until I enable it"
    )
    expect(prompt).toContain('https://supabase.com/docs/guides/self-hosting/enable-mcp.md')
    expect(prompt).toContain("If it doesn't, carry on without it")
  })

  test('leaves settings and functions to the self-hosted configuration, which the person applies', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).toContain('are part of my self-hosted configuration')
    expect(prompt).toContain('tell me what to set or deploy. I apply it there myself.')
    expect(prompt).toContain('Where one changes a setting in the hosted dashboard')
    expect(prompt).not.toContain('config.toml')
    expect(prompt).not.toContain('volumes/functions')
    expect(prompt).not.toContain('Docker')
    expect(prompt).not.toContain('Edge Functions in supabase/functions')
    expect(prompt).toContain(
      'Edge Functions (https://supabase.com/docs/guides/self-hosting/self-hosted-functions.md)'
    )
    expect(prompt).not.toContain('guides/functions/quickstart')
  })
})

describe('buildAgentSetupPrompt without a project', () => {
  test('offers a hosted project or a local one, since the person may have neither yet', () => {
    const prompt = buildAgentSetupPrompt()

    expect(prompt).toContain('Help me set up Supabase in my app.')
    expect(prompt).toContain('work directly on a hosted project')
    expect(prompt).toContain('I can create one at https://supabase.com/dashboard/new')
    expect(prompt).not.toContain('project details')
    expect(prompt).not.toContain('undefined')
  })

  test('stays a setup prompt, leaving the ongoing workflow rules to the project home', () => {
    const prompt = buildAgentSetupPrompt()

    expect(prompt).not.toContain('As we build')
    expect(prompt).not.toContain('db push')
  })

  test('links a hosted project once the person has one', () => {
    const prompt = buildAgentSetupPrompt()

    expect(prompt).toContain('If we use a hosted project, ask me to run `npx supabase login`')
    expect(prompt).toContain('`npx supabase link --project-ref <project-ref>`')
  })

  test('points agents without a terminal at the hosted MCP server', () => {
    const prompt = buildAgentSetupPrompt()

    expect(prompt).toContain('the Supabase MCP server (`https://mcp.supabase.com/mcp`)')
  })

  test('follows the guide for each feature the person picked on the docs page', () => {
    const prompt = buildAgentSetupPrompt({ features: ['auth', 'storage', 'ai-tools'] })

    expect(prompt).toContain('Set up Auth and Storage.')
    expect(prompt).toContain('https://supabase.com/docs/guides/auth.md')
    expect(prompt).toContain('https://supabase.com/docs/guides/storage/quickstart.md')
    expect(prompt).not.toContain('Realtime')
    expect(prompt).not.toContain('Ask me which features I need')
  })

  test('asks which features the app needs when the person picked none', () => {
    const prompt = buildAgentSetupPrompt({ docsUrl: 'http://localhost:3001/docs' })

    expect(prompt).toContain('Ask me which features I need')
    expect(prompt).toContain(
      'Edge Functions (http://localhost:3001/docs/guides/functions/quickstart.md)'
    )
  })
})

describe('buildConnectionStringLines', () => {
  test('lists a string once when projects without a pooler resolve every option to it', () => {
    const lines = buildConnectionStringLines({
      connectionStrings: { direct: DIRECT, sessionPooler: DIRECT, transactionPooler: DIRECT },
    })

    expect(lines).toHaveLength(1)
    expect(lines[0]).toContain('Direct')
  })

  test('tells the agent which connections need IPv6 unless the IPv4 add-on is on', () => {
    const [withoutAddon] = buildConnectionStringLines({ connectionStrings: { direct: DIRECT } })
    const [withAddon] = buildConnectionStringLines({
      connectionStrings: { direct: DIRECT },
      hasIpv4Addon: true,
    })

    expect(withoutAddon).toContain('IPv6 only')
    expect(withAddon).toContain('works over IPv4')
  })

  test('leaves out the IPv6 note for self-hosted projects, which have no IPv4 add-on', () => {
    const [line] = buildConnectionStringLines({
      connectionStrings: { direct: DIRECT },
      isPlatform: false,
    })

    expect(line).not.toContain('IPv6')
    expect(line).not.toContain('add-on')
  })
})
