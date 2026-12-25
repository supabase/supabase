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

// what Studio serves inside a local CLI stack
const CLI_STACK_CONTEXT = {
  project: {
    name: 'Supabase Studio (CLI)',
    ref: 'default',
    apiUrl: 'http://127.0.0.1:54321',
    mcpUrl: 'http://127.0.0.1:54321/mcp',
  },
  isPlatform: false,
}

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

  test('skips the steps that need a linked hosted project on a local CLI stack', () => {
    const prompt = buildAgentSetupPrompt(CLI_STACK_CONTEXT)

    expect(prompt).not.toContain('supabase link')
    expect(prompt).not.toContain('supabase login')
    expect(prompt).not.toContain('db pull')
    expect(prompt).not.toContain('Project ref:')
    expect(prompt).toContain('`npx skills add supabase/agent-skills`')
  })

  test('grants the API role read access in the connection check, since a new table can be closed to it', () => {
    for (const context of [PLATFORM_CONTEXT, CLI_STACK_CONTEXT]) {
      expect(buildAgentSetupPrompt(context)).toContain('grant `select` on it to the `anon` role')
    }
  })

  test('names the config file that init creates, so settings are not written to one the CLI ignores', () => {
    for (const context of [PLATFORM_CONTEXT, CLI_STACK_CONTEXT]) {
      expect(buildAgentSetupPrompt(context)).toContain(
        'the config file in supabase/ (config.jsonc, or config.toml in an older project)'
      )
    }
  })

  test('says a local CLI stack is already running, and keeps the agent from starting a second one', () => {
    const prompt = buildAgentSetupPrompt(CLI_STACK_CONTEXT)

    expect(prompt).toContain('already running on this computer')
    expect(prompt).toContain("Don't run `npx supabase init` or `npx supabase start` anywhere else")
    expect(prompt).not.toContain('Install the Supabase CLI')
    // there is no local-or-direct choice when the project is the local stack
    expect(prompt).not.toContain("If we're working locally")
    expect(prompt).not.toContain('When working directly')
  })

  test('points at the status command for the database URL of a local CLI stack', () => {
    // Studio in a local stack reports a port the database is not published on
    const reported = 'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@127.0.0.1:5432/postgres'
    const prompt = buildAgentSetupPrompt({
      ...CLI_STACK_CONTEXT,
      project: { ...CLI_STACK_CONTEXT.project, connectionStrings: { direct: reported } },
    })

    expect(prompt).toContain('ask me to copy the database URL from `npx supabase status`')
    expect(prompt).not.toContain(reported)
  })

  test('treats a local CLI stack as local, with a remote project as where changes go next', () => {
    const prompt = buildAgentSetupPrompt(CLI_STACK_CONTEXT)

    expect(prompt).not.toContain('my self-hosted project')
    expect(prompt).not.toContain('self-hosted configuration')
    // the stack's keys are printed by the status command, not kept in its config file
    expect(prompt).toContain('copy it from `npx supabase status` into my env file myself')
    expect(prompt).toContain('Whether I also have a remote project, hosted or self-hosted')
    // a connection string reaches any Postgres database, and carries the password, so the person runs it
    expect(prompt).toContain('ask me how I apply it')
    expect(prompt).toContain('`npx supabase db push --remote=<postgres-url>`')
  })

  test('keeps schema files in the folder the local CLI stack was started from', () => {
    const prompt = buildAgentSetupPrompt(CLI_STACK_CONTEXT)

    // the app can live in another folder than the stack, and the CLI reads supabase/ from the stack's
    expect(prompt).toContain(
      'edit the schema files in supabase/schemas in the folder my stack was started from, and run `npx supabase db schema declarative sync -f <name> --apply` there'
    )
  })

  test('gives settings and Edge Functions a route to a remote project from a local CLI stack', () => {
    const prompt = buildAgentSetupPrompt(CLI_STACK_CONTEXT)

    // both commands only target a linked hosted project
    expect(prompt).toContain(
      'For that hosted project, I can also push settings with `npx supabase config push --yes` and deploy Edge Functions with `npx supabase functions deploy --yes`'
    )
    expect(prompt).toContain(
      "For a self-hosted project, tell me what to set or deploy there, since the CLI can't push settings or functions to it"
    )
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
