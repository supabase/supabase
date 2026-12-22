/**
 * The setup prompt a person pastes into their coding agent. Shared so every
 * place that hands out the prompt gives the same instructions: the docs getting
 * started page (no project yet) and Studio's project home (one project, with its
 * connection details filled in).
 */

// Database commands follow the CLI workflow guide (apps/docs/content/guides/local-development/cli-workflows.mdx).
export const AGENT_SETUP_COMMANDS = {
  installCli: 'npm install supabase --save-dev',
  installPlugin: 'npx plugins add supabase-community/supabase-plugin',
  installSkills: 'npx skills add supabase/agent-skills',
  initialize: 'npx supabase init',
  login: 'npx supabase login',
  link: (projectRef: string) => `npx supabase link --project-ref ${projectRef}`,
  start: 'npx supabase start',
  status: 'npx supabase status',
  // an agent run can't answer the confirmation a hosted pull asks, so the person approves it in chat first
  pull: 'npx supabase db pull --yes --remote',
  // without --remote this exports the local database, which is still empty right after a pull
  generateSchema: 'npx supabase db schema declarative generate --remote',
  applyMigrations: 'npx supabase migration up',
  syncSchema: 'npx supabase db schema declarative sync -f <name> --apply',
  newMigration: 'npx supabase migration new <name>',
  push: 'npx supabase db push --yes --remote',
  configPush: 'npx supabase config push --yes',
  deployFunctions: 'npx supabase functions deploy --yes',
} as const

/** Product guides the agent follows to add a feature, as docs paths */
export const AGENT_SETUP_FEATURES = {
  auth: { name: 'Auth', path: '/guides/auth' },
  storage: { name: 'Storage', path: '/guides/storage/quickstart' },
  realtime: { name: 'Realtime', path: '/guides/realtime' },
  functions: { name: 'Edge Functions', path: '/guides/functions/quickstart' },
} as const

export type AgentSetupFeatureId = keyof typeof AGENT_SETUP_FEATURES

/** Self-hosting guides the agent needs for a self-hosted project, as docs paths */
const SELF_HOSTED_GUIDES = {
  index: '/guides/self-hosting',
  // where the configuration and its variables are described
  configuration: '/guides/self-hosting/docker',
  mcp: '/guides/self-hosting/enable-mcp',
  postgres: '/guides/self-hosting/accessing-postgres',
  functions: '/guides/self-hosting/self-hosted-functions',
} as const

// Studio can't read the pooler tenant ID, so its self-hosted pooler strings carry this placeholder
const POOLER_TENANT_PLACEHOLDER = '[POOLER_TENANT_ID]'
const DATABASE_PASSWORD_PLACEHOLDER = '[YOUR-DATABASE-PASSWORD]'
// The docs as files over SSH, for agents that would sooner read a folder than fetch pages
const DOCS_SSH_COMMAND = 'ssh supabase.sh'
const DOCS_SSH_SELF_HOSTING_PATH = '/supabase/docs/guides/self-hosting'

export const CREATE_PROJECT_URL = 'https://supabase.com/dashboard/new'
const DEFAULT_DOCS_URL = 'https://supabase.com/docs'
const HOSTED_MCP_URL = 'https://mcp.supabase.com/mcp'

export type AgentSetupConnectionStrings = {
  direct?: string
  sessionPooler?: string
  transactionPooler?: string
  dedicatedPooler?: string
}

export type AgentSetupProject = {
  name?: string
  ref?: string
  apiUrl?: string
  publishableKey?: string | null
  jwksUrl?: string
  mcpUrl?: string
  connectionStrings?: AgentSetupConnectionStrings
  /** The IPv4 add-on makes direct and dedicated pooler connections reachable over IPv4 */
  hasIpv4Addon?: boolean
  /** Dashboard page where the person can copy their secret key */
  secretKeyUrl?: string
  /** Dashboard page where the person can reset their database password */
  databasePasswordUrl?: string
}

export type AgentSetupPromptOptions = {
  /** The project to connect. Omit it when the person may not have one yet. */
  project?: AgentSetupProject
  /** Feature ids the person picked. With none, the agent asks which features they need. */
  features?: readonly string[]
  /** False for the local CLI stack and self-hosted Supabase, where there's no hosted project to link to */
  isPlatform?: boolean
  /**
   * Self-hosted Supabase, as opposed to the local CLI stack. The CLI workflow
   * doesn't reach it, Postgres is only published through the pooler by default,
   * and the MCP server starts out blocked.
   */
  isSelfHosted?: boolean
  /** Base URL for the docs guides the agent reads as markdown */
  docsUrl?: string
}

type Feature = { name: string; path: string }

type Context = {
  project?: AgentSetupProject
  /** Features the person picked */
  features: Feature[]
  /** Every feature, to offer when the person picked none */
  allFeatures: Feature[]
  isPlatform: boolean
  isSelfHosted: boolean
  /** A hosted project the CLI can link to, now or once the person creates one */
  isLinkable: boolean
  guideUrl: (path: string) => string
}

const code = (value: string) => `\`${value}\``
const isPresent = (line: string | null): line is string => line !== null
const listNames = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

const ipNote = (hasIpv4Addon: boolean) =>
  hasIpv4Addon ? ' (works over IPv4 with my add-on)' : ' (IPv6 only unless I add the IPv4 add-on)'

/**
 * Lists each distinct connection string once. Projects without a pooler (local
 * CLI, high availability) resolve every option to the same direct string.
 */
export function buildConnectionStringLines({
  connectionStrings = {},
  hasIpv4Addon = false,
  isPlatform = true,
  isSelfHosted = false,
}: Pick<AgentSetupProject, 'connectionStrings' | 'hasIpv4Addon'> & {
  isPlatform?: boolean
  isSelfHosted?: boolean
}): string[] {
  // The IPv6-only limit and the IPv4 add-on only exist on the hosted platform
  const ip = isPlatform ? ipNote(hasIpv4Addon) : ''
  const transactionPooler = {
    label: 'Transaction pooler, for serverless functions (no prepared statements)',
    uri: connectionStrings.transactionPooler,
  }
  const options = isSelfHosted
    ? [
        // The default setup publishes only the pooler, so a direct string wouldn't connect
        {
          label: 'Session pooler, for long-running servers and migrations',
          uri: connectionStrings.sessionPooler,
        },
        transactionPooler,
      ]
    : [
        {
          label: `Direct, for long-running servers and migrations${ip}`,
          uri: connectionStrings.direct,
        },
        { label: 'Session pooler, for IPv4 networks', uri: connectionStrings.sessionPooler },
        transactionPooler,
        {
          label: `Dedicated pooler, for lower latency in transaction mode${ip}`,
          uri: connectionStrings.dedicatedPooler,
        },
      ]

  const seen = new Set<string>()
  return options.flatMap(({ label, uri }) => {
    if (!uri || seen.has(uri)) return []
    seen.add(uri)
    return [`   - ${label}: ${code(uri)}`]
  })
}

/** What the agent has to know about the self-hosted pooler strings before it uses one */
function buildSelfHostedConnectionNotes(
  connectionStrings: string[],
  { guideUrl }: Context
): string[] {
  const hasPlaceholder = (placeholder: string) =>
    connectionStrings.some((line) => line.includes(placeholder))

  return [
    hasPlaceholder(POOLER_TENANT_PLACEHOLDER)
      ? `   ${code(POOLER_TENANT_PLACEHOLDER)} is the ${code('POOLER_TENANT_ID')} value from my self-hosted configuration. It isn't a secret, so ask me for it.`
      : null,
    hasPlaceholder(DATABASE_PASSWORD_PLACEHOLDER)
      ? `   ${code(DATABASE_PASSWORD_PLACEHOLDER)} is the ${code('POSTGRES_PASSWORD')} value from my self-hosted configuration. It is a secret, so I add it to my app's env file myself.`
      : null,
    `   Postgres has no direct connection unless I expose it (${guideUrl(SELF_HOSTED_GUIDES.postgres)}).`,
  ].filter(isPresent)
}

function buildProjectDetails(context: Context): string[] {
  const { project, isPlatform, isSelfHosted, guideUrl } = context
  if (!project) return []
  const { ref, apiUrl, publishableKey, jwksUrl, mcpUrl } = project
  const connectionStrings = buildConnectionStringLines({ ...project, isPlatform, isSelfHosted })
  const mcpNote = isSelfHosted
    ? `. It's blocked until I enable it, and then it only accepts the IP addresses I allow (${guideUrl(SELF_HOSTED_GUIDES.mcp)}).`
    : ''
  const connectionLines = isSelfHosted
    ? [
        '- Postgres connection strings, through the connection pooler:',
        ...connectionStrings,
        ...buildSelfHostedConnectionNotes(connectionStrings, context),
      ]
    : ['- Postgres connection strings:', ...connectionStrings]

  const lines = [
    isPlatform && ref ? `- Project ref: ${code(ref)}` : null,
    apiUrl ? `- SUPABASE_URL: ${code(apiUrl)}` : null,
    publishableKey ? `- SUPABASE_PUBLISHABLE_KEY: ${code(publishableKey)}` : null,
    jwksUrl ? `- SUPABASE_JWKS_URL, for verifying user JWTs on a server: ${code(jwksUrl)}` : null,
    mcpUrl ? `- MCP server: ${code(mcpUrl)}${mcpNote}` : null,
    connectionStrings.length > 0 ? connectionLines.join('\n') : null,
  ].filter(isPresent)

  if (lines.length === 0) return []
  return ['', 'My project details (none of these are secrets):', ...lines]
}

function buildSecretsNote({ project, isPlatform, isSelfHosted }: Context): string[] {
  const links = [
    project?.secretKeyUrl ? `- Secret key: ${project.secretKeyUrl}` : null,
    project?.databasePasswordUrl
      ? `- Database password (I can reset it here): ${project.databasePasswordUrl}`
      : null,
  ].filter(isPresent)

  if (links.length > 0) {
    return [
      '',
      'Never ask me to paste a secret into chat. If you need one, send me its link and ask me to add it to my env file myself:',
      ...links,
    ]
  }
  const source = isSelfHosted ? 'my self-hosted configuration' : 'my local development environment'
  return [
    '',
    isPlatform
      ? 'Never ask me to paste a secret into chat. If you need one, tell me where to find it and ask me to add it to my env file myself.'
      : `Never ask me to paste a secret into chat. If you need one, ask me to add it to my env file myself from ${source}.`,
  ]
}

// Everyone gets the same code-first workflow; the agent adapts how much it
// explains, and recommends where to run changes based on the person's answers.
function buildQuestionsStep({ project, isPlatform }: Context): string {
  const hosted = project ? 'my project' : 'a hosted project'
  // Only a hosted project leaves a choice: the local stack is already local, and
  // a self-hosted project has no local copy to try changes on first
  const where = isPlatform
    ? `   - Whether to try changes on my computer first or work directly on ${hosted}. Explain the difference simply and recommend one: directly is simpler if I'm new to this, and locally first suits me if I'm comfortable with code and have Docker.${project ? '' : ` If I need a hosted project, I can create one at ${CREATE_PROJECT_URL}.`}`
    : null

  return [
    "Look at my workspace, then concisely ask me only what it doesn't already tell you:",
    "   - How comfortable I am with code. If I'm not, do the technical work yourself and explain each step in plain terms.",
    where,
    "   - What I want to build, if this folder has no app yet. Suggest a framework, and ask where to create the app if this isn't a project folder.",
  ]
    .filter(isPresent)
    .join('\n')
}

/** Where the agent finds the URL and publishable key for the hosted project */
function describeHostedValues(project?: AgentSetupProject): string {
  if (!project?.apiUrl) return "my project's URL and publishable key from the MCP server"
  // the key is left out when the person can't view API keys, or the project has none
  if (!project.publishableKey) {
    return 'the project details above, and get my publishable key from the MCP server'
  }
  return 'the project details above'
}

const RESTART_NOTE =
  'If you need a restart to load it, tell me what to do and what to say afterward.'

function buildFeatureStep({ features, allFeatures, guideUrl }: Context): string {
  return features.length > 0
    ? `Set up ${listNames(features.map((feature) => feature.name))}. Follow ${listNames(features.map((feature) => guideUrl(feature.path)))}.`
    : `Ask me which features I need, then follow the matching guides: ${allFeatures.map((feature) => `${feature.name} (${guideUrl(feature.path)})`).join(', ')}.`
}

function buildConnectStep({ guideUrl }: Context, values?: string): string {
  return `Connect my app${values ? `, using ${values}` : ''}. Follow the quickstart for its framework from ${guideUrl('/guides/getting-started')}. Add the values to my env file, such as .env.local, with the names my framework expects, and make sure git ignores it. Don't read the file, since it may hold secrets, and leave secret values empty for me to fill in.`
}

// The grant is part of the check: a table created without one can be closed to the Data API roles
const CHECK_STEP =
  "Check the connection. If the database has no tables yet, create a `todos` table with a `title` column and one row, enable Row Level Security with a policy that lets anyone read it, and grant `select` on it to the `anon` role. Read the row from my app, then ask whether to keep or drop the table. If it already has tables, read a few rows from one in my app instead, and don't change anything."

const FINISH_STEP = 'Finish by telling me what you changed and how to run my app.'

// The product guides describe the hosted dashboard, which a self-hosted project configures differently
const SELF_HOSTED_FEATURE_NOTE =
  'These guides are written for the hosted platform. Where one changes a setting in the hosted dashboard, find the self-hosted way in the how-tos above and tell me what to set in my self-hosted configuration.'

// The CLI can't link to a self-hosted project, start a copy of it or push to it,
// so these steps leave the CLI out and go straight to the running project.
function buildSelfHostedSteps(context: Context): string[] {
  const { project } = context

  return [
    buildQuestionsStep(context),
    `Install the agent skills with ${code(AGENT_SETUP_COMMANDS.installSkills)}. ${RESTART_NOTE}`,
    project?.mcpUrl
      ? "If the MCP server above accepts connections, add it to your MCP settings. If it doesn't, carry on without it and remind me that I can enable it."
      : null,
    buildConnectStep(context, describeHostedValues(project)),
    `${buildFeatureStep(context)} ${SELF_HOSTED_FEATURE_NOTE}`,
    CHECK_STEP,
    FINISH_STEP,
  ].filter(isPresent)
}

function buildSteps(context: Context): string[] {
  if (context.isSelfHosted) return buildSelfHostedSteps(context)

  const { project, isPlatform, isLinkable, guideUrl } = context
  const hostedValues = describeHostedValues(project)

  const link = isLinkable
    ? project?.ref
      ? `Ask me to run ${code(AGENT_SETUP_COMMANDS.login)} in my own terminal, then run ${code(AGENT_SETUP_COMMANDS.link(project.ref))}.`
      : `If we use a hosted project, ask me to run ${code(AGENT_SETUP_COMMANDS.login)} in my own terminal, then run ${code(AGENT_SETUP_COMMANDS.link('<project-ref>'))} with the ref from its dashboard URL.`
    : null

  return [
    buildQuestionsStep(context),
    `Install the Supabase CLI. In a Node.js project, run ${code(AGENT_SETUP_COMMANDS.installCli)}. Otherwise, follow ${guideUrl('/guides/local-development/cli/getting-started')} and drop ${code('npx')} from the commands here. Run ${code(AGENT_SETUP_COMMANDS.initialize)} if there's no supabase/ folder.`,
    isPlatform
      ? `Install the Supabase plugin with ${code(`${AGENT_SETUP_COMMANDS.installPlugin} --yes`)}. ${RESTART_NOTE} Warn me that the first MCP call opens a Supabase sign-in in my browser.`
      : `Install the agent skills with ${code(AGENT_SETUP_COMMANDS.installSkills)} and add the MCP server above to your MCP settings. ${RESTART_NOTE}`,
    link,
    `If we're working locally, run ${code(AGENT_SETUP_COMMANDS.start)} (help me install Docker if it's missing) and use the values from ${code(AGENT_SETUP_COMMANDS.status)}. Otherwise, use ${hostedValues}.`,
    buildConnectStep(context),
    buildFeatureStep(context),
    CHECK_STEP,
    FINISH_STEP,
  ].filter(isPresent)
}

// The person owns the self-hosted configuration and knows where it is, often on
// another machine: the agent says what to change there and the person applies it.
function buildSelfHostedChangesSection({ guideUrl }: Context): string[] {
  return [
    '',
    'As we build, keep every change in my codebase:',
    `- Database: write each schema change as a SQL migration file, with my app's migration tool if it has one. Grant the ${code('anon')}, ${code('authenticated')} and ${code('service_role')} roles only the privileges each table needs, since a new table may not be reachable through the Data API without them (${guideUrl('/guides/api/securing-your-api')}).`,
    '- Settings such as auth providers and redirect URLs, and the Edge Functions my project serves, are part of my self-hosted configuration. Keep function code in my codebase and tell me what to set or deploy. I apply it there myself.',
    '- Before anything reaches my self-hosted project, tell me in plain terms what will change and wait for my OK. Then apply database changes through the MCP server or a connection string, or give me the SQL to run in the SQL Editor.',
  ]
}

function buildChangesSection(context: Context): string[] {
  if (context.isSelfHosted) return buildSelfHostedChangesSection(context)

  const { isPlatform } = context
  return [
    '',
    'As we build, keep every change in my codebase:',
    `- Database: when working locally, edit the schema files in supabase/schemas and run ${code(AGENT_SETUP_COMMANDS.syncSchema)}.${isPlatform ? ` If my hosted project already has tables, bring them in first. ${code(AGENT_SETUP_COMMANDS.pull)} writes a baseline migration and records it in my project's migration history, so wait for my OK before you run it. Then run ${code(AGENT_SETUP_COMMANDS.generateSchema)} and ${code(AGENT_SETUP_COMMANDS.applyMigrations)}, so my schema files and local database both match my project.` : ''} When working directly, write migrations with ${code(AGENT_SETUP_COMMANDS.newMigration)}.`,
    '- Settings such as auth providers, redirect URLs and storage buckets go in supabase/config.toml, and Edge Functions in supabase/functions.',
    isPlatform
      ? `- Before anything reaches my hosted project, tell me in plain terms what will change and wait for my OK. Then run ${code(AGENT_SETUP_COMMANDS.push)} (preview with ${code('--dry-run')} first), ${code(AGENT_SETUP_COMMANDS.configPush)} and ${code(AGENT_SETUP_COMMANDS.deployFunctions)}.`
      : '- Before you apply anything to my local development environment, tell me in plain terms what will change.',
  ]
}

/**
 * Builds the setup prompt. The agent first finds out how comfortable the person
 * is with code and helps them choose between a local stack and working directly
 * on their project, then shares a plan and waits for a go-ahead. Secrets stay
 * out of the prompt: the agent sends links and the person adds them.
 *
 * A self-hosted project gets its own steps and workflow rules, without the CLI.
 */
export function buildAgentSetupPrompt({
  project,
  features = [],
  isPlatform = true,
  isSelfHosted: isSelfHostedOption = false,
  docsUrl = DEFAULT_DOCS_URL,
}: AgentSetupPromptOptions = {}): string {
  const isSelfHosted = isSelfHostedOption && !isPlatform
  const allFeatures: Record<AgentSetupFeatureId, Feature> = isSelfHosted
    ? {
        ...AGENT_SETUP_FEATURES,
        // the quickstart deploys with the CLI, which doesn't reach a self-hosted project
        functions: { ...AGENT_SETUP_FEATURES.functions, path: SELF_HOSTED_GUIDES.functions },
      }
    : AGENT_SETUP_FEATURES

  const context: Context = {
    project,
    features: (Object.keys(AGENT_SETUP_FEATURES) as AgentSetupFeatureId[])
      .filter((id) => features.includes(id))
      .map((id) => allFeatures[id]),
    allFeatures: Object.values(allFeatures),
    isPlatform,
    isSelfHosted,
    // while Studio loads the project ref there's nothing to link to yet
    isLinkable: isPlatform && (!project || !!project.ref),
    guideUrl: (path) => `${docsUrl}${path}.md`,
  }

  const mcpServer = project?.mcpUrl
    ? 'the MCP server below'
    : `the Supabase MCP server (${code(HOSTED_MCP_URL)})`
  // a self-hosted installation has one project, and its name is "Default Project" unless changed
  const projectName = project?.name && !isSelfHosted ? ` "${project.name}"` : ''
  const intro = project
    ? `Help me connect my app to my ${isSelfHosted ? 'self-hosted ' : ''}Supabase project${projectName}.`
    : 'Help me set up Supabase in my app.'
  const goAhead =
    'Before you create anything or change my files, tell me your plan and wait for my go-ahead.'
  const opening = isSelfHosted
    ? // no connector fallback: a hosted chat app can't reach a self-hosted MCP server
      `${intro} It isn't a hosted project, so there's nothing for the Supabase CLI to link to. ${goAhead}`
    : `${intro} ${goAhead} If you can't run terminal commands, add ${mcpServer} as a connector instead and build through it.`

  const selfHostedNotes = isSelfHosted
    ? [
        '',
        `My project's settings and secrets are in my self-hosted configuration (${context.guideUrl(SELF_HOSTED_GUIDES.configuration)}), which usually isn't in this workspace. I know where it is, so ask me for the values you need from it, except secrets.`,
        '',
        // the index page, not its Markdown version, which leaves out the section's list of how-tos
        `For other self-hosting how-tos, see ${docsUrl}${SELF_HOSTED_GUIDES.index}, or run ${code(DOCS_SSH_COMMAND)} (no password needed) and look in ${DOCS_SSH_SELF_HOSTING_PATH}.`,
      ]
    : []

  return [
    opening,
    ...selfHostedNotes,
    ...buildProjectDetails(context),
    ...buildSecretsNote(context),
    '',
    'Do the following:',
    ...buildSteps(context).map((step, index) => `${index + 1}. ${step}`),
    // the docs page keeps its prompt to setup; ongoing workflow rules ride along with a real project
    ...(project ? buildChangesSection(context) : []),
  ].join('\n')
}
