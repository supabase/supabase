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

const SELF_HOSTED_CONTEXT = {
  project: {
    name: 'Default Project',
    ref: 'default',
    apiUrl: 'http://localhost:8000',
    mcpUrl: 'http://localhost:8000/mcp',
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

  test('shares a plan and waits for a go-ahead before changing anything', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('tell me your plan and wait for my go-ahead')
  })

  test('adapts to people who are new to code instead of assuming a developer', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('How comfortable I am with code')
    expect(prompt).toContain('do the technical work yourself and explain each step in plain terms')
  })

  test('helps the person choose between a local stack and working directly on the project', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain(
      'Whether to try changes on my computer first or work directly on my project'
    )
    expect(prompt).toContain('Explain the difference simply and recommend one')
    expect(prompt).toContain('`npx supabase start`')
    expect(prompt).toContain('help me install Docker')
  })

  test('installs the CLI outside Node.js projects too, such as Flutter or Swift apps', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('In a Node.js project, run `npm install supabase --save-dev`')
    expect(prompt).toContain(
      'https://supabase.com/docs/guides/local-development/cli/getting-started.md'
    )
    expect(prompt).toContain('drop `npx`')
  })

  test('connects the MCP server, and falls back to it for agents without a terminal', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('`npx plugins add supabase-community/supabase-plugin --yes`')
    expect(prompt).toContain('add the MCP server below as a connector')
  })

  test("hands browser sign-in to the person, since it can't finish in the agent's shell", () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('Ask me to run `npx supabase login` in my own terminal')
    expect(prompt).toContain('`npx supabase link --project-ref abcdefghijklmnop`')
  })

  test('adds env variables without reading the env file, which may already hold secrets', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain("Don't read the file, since it may hold secrets")
    expect(prompt).toContain('make sure git ignores it')
    expect(prompt).toContain('leave secret values empty for me to fill in')
  })

  test('keeps changes in the codebase and previews them before they reach the project', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('`npx supabase db schema declarative sync -f <name> --apply`')
    expect(prompt).toContain('`npx supabase db pull --remote`')
    expect(prompt).toContain('`npx supabase migration new <name>`')
    expect(prompt).toContain('supabase/config.toml')
    expect(prompt).toContain('wait for my OK')
    expect(prompt).toContain('`npx supabase db push --yes --remote`')
    expect(prompt).toContain('`--dry-run`')
  })

  test('only adds a test table to an empty database, and reads existing data otherwise', () => {
    const prompt = buildAgentSetupPrompt(PLATFORM_CONTEXT)

    expect(prompt).toContain('If the database has no tables yet, create a `todos` table')
    expect(prompt).toContain(
      "read a few rows from one in my app instead, and don't change anything"
    )
  })

  test('skips the steps that need a hosted project on self-hosted', () => {
    const prompt = buildAgentSetupPrompt(SELF_HOSTED_CONTEXT)

    expect(prompt).not.toContain('supabase link')
    expect(prompt).not.toContain('supabase login')
    expect(prompt).not.toContain('--remote')
    expect(prompt).not.toContain('Project ref:')
    expect(prompt).not.toContain('config push')
    expect(prompt).toContain('`npx skills add supabase/agent-skills`')
    expect(prompt).toContain('ask me how I apply it')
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
