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
  // a connection string reaches any Postgres database, with no linked project needed
  pushToUrl: 'npx supabase db push --remote=<postgres-url>',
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
  /** False for a local CLI stack, which isn't a hosted project the CLI can link to */
  isPlatform?: boolean
  /** Base URL for the docs guides the agent reads as markdown */
  docsUrl?: string
}

type Context = {
  project?: AgentSetupProject
  features: (typeof AGENT_SETUP_FEATURES)[AgentSetupFeatureId][]
  isPlatform: boolean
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
}: Pick<AgentSetupProject, 'connectionStrings' | 'hasIpv4Addon'> & {
  isPlatform?: boolean
}): string[] {
  // The IPv6-only limit and the IPv4 add-on only exist on the hosted platform
  const ip = isPlatform ? ipNote(hasIpv4Addon) : ''
  const options = [
    {
      label: `Direct, for long-running servers and migrations${ip}`,
      uri: connectionStrings.direct,
    },
    { label: 'Session pooler, for IPv4 networks', uri: connectionStrings.sessionPooler },
    {
      label: 'Transaction pooler, for serverless functions (no prepared statements)',
      uri: connectionStrings.transactionPooler,
    },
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

// A local stack publishes the database on a different host port than the one Studio reports
const LOCAL_CONNECTION_STRING = `- Postgres connection string: not listed here. When my app needs one, ask me to copy the database URL from ${code(AGENT_SETUP_COMMANDS.status)} into my env file.`

function buildProjectDetails({ project, isPlatform }: Context): string[] {
  if (!project) return []
  const { ref, apiUrl, publishableKey, jwksUrl, mcpUrl } = project
  const connectionStrings = buildConnectionStringLines({ ...project, isPlatform })
  const hostedConnectionStrings =
    connectionStrings.length > 0
      ? ['- Postgres connection strings:', ...connectionStrings].join('\n')
      : null

  const lines = [
    isPlatform && ref ? `- Project ref: ${code(ref)}` : null,
    apiUrl ? `- SUPABASE_URL: ${code(apiUrl)}` : null,
    publishableKey ? `- SUPABASE_PUBLISHABLE_KEY: ${code(publishableKey)}` : null,
    jwksUrl ? `- SUPABASE_JWKS_URL, for verifying user JWTs on a server: ${code(jwksUrl)}` : null,
    mcpUrl ? `- MCP server: ${code(mcpUrl)}` : null,
    isPlatform ? hostedConnectionStrings : LOCAL_CONNECTION_STRING,
  ].filter(isPresent)

  if (lines.length === 0) return []
  return ['', 'My project details (none of these are secrets):', ...lines]
}

function buildSecretsNote({ project, isPlatform }: Context): string[] {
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
  return [
    '',
    isPlatform
      ? 'Never ask me to paste a secret into chat. If you need one, tell me where to find it and ask me to add it to my env file myself.'
      : `Never ask me to paste a secret into chat. If you need one, ask me to copy it from ${code(AGENT_SETUP_COMMANDS.status)} into my env file myself.`,
  ]
}

// Everyone gets the same code-first workflow; the agent adapts how much it
// explains, and recommends where to run changes based on the person's answers.
function buildQuestionsStep({ project, isPlatform }: Context): string {
  const hosted = project ? 'my project' : 'a hosted project'
  const where = isPlatform
    ? `Whether to try changes on my computer first or work directly on ${hosted}. Explain the difference simply and recommend one: directly is simpler if I'm new to this, and locally first suits me if I'm comfortable with code and have Docker.${project ? '' : ` If I need a hosted project, I can create one at ${CREATE_PROJECT_URL}.`}`
    : // this project is the local stack, so the open question is where its changes go next
      'Whether I also have a remote project, hosted or self-hosted, that these changes should reach later.'

  return [
    "Look at my workspace, then concisely ask me only what it doesn't already tell you:",
    "   - How comfortable I am with code. If I'm not, do the technical work yourself and explain each step in plain terms.",
    `   - ${where}`,
    "   - What I want to build, if this folder has no app yet. Suggest a framework, and ask where to create the app if this isn't a project folder.",
  ].join('\n')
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

function buildSteps(context: Context): string[] {
  const { project, features, isPlatform, isLinkable, guideUrl } = context
  const hostedValues = describeHostedValues(project)
  const restart = 'If you need a restart to load it, tell me what to do and what to say afterward.'

  const link = isLinkable
    ? project?.ref
      ? `Ask me to run ${code(AGENT_SETUP_COMMANDS.login)} in my own terminal, then run ${code(AGENT_SETUP_COMMANDS.link(project.ref))}.`
      : `If we use a hosted project, ask me to run ${code(AGENT_SETUP_COMMANDS.login)} in my own terminal, then run ${code(AGENT_SETUP_COMMANDS.link('<project-ref>'))} with the ref from its dashboard URL.`
    : null

  const allFeatures = Object.values(AGENT_SETUP_FEATURES)
  const featureStep =
    features.length > 0
      ? `Set up ${listNames(features.map((feature) => feature.name))}. Follow ${listNames(features.map((feature) => guideUrl(feature.path)))}.`
      : `Ask me which features I need, then follow the matching guides: ${allFeatures.map((feature) => `${feature.name} (${guideUrl(feature.path)})`).join(', ')}.`

  return [
    buildQuestionsStep(context),
    isPlatform
      ? `Install the Supabase CLI. In a Node.js project, run ${code(AGENT_SETUP_COMMANDS.installCli)}. Otherwise, follow ${guideUrl('/guides/local-development/cli/getting-started')} and drop ${code('npx')} from the commands here. Run ${code(AGENT_SETUP_COMMANDS.initialize)} if there's no supabase/ folder.`
      : // the stack came from one folder, and a second one started elsewhere would take the same ports
        `Find the folder my stack was started from, which has a supabase/ folder with the config file. If that isn't this workspace, ask me where it is, and run Supabase CLI commands from there. Don't run ${code(AGENT_SETUP_COMMANDS.initialize)} or ${code(AGENT_SETUP_COMMANDS.start)} anywhere else, since a second stack would clash with this one. If the CLI isn't a dependency there, drop ${code('npx')} from the commands here.`,
    isPlatform
      ? `Install the Supabase plugin with ${code(`${AGENT_SETUP_COMMANDS.installPlugin} --yes`)}. ${restart} Warn me that the first MCP call opens a Supabase sign-in in my browser.`
      : `Install the agent skills with ${code(AGENT_SETUP_COMMANDS.installSkills)} and add the MCP server above to your MCP settings. ${restart}`,
    link,
    isPlatform
      ? `If we're working locally, run ${code(AGENT_SETUP_COMMANDS.start)} (help me install Docker if it's missing) and use the values from ${code(AGENT_SETUP_COMMANDS.status)}. Otherwise, use ${hostedValues}.`
      : `Use the project details above. The stack is already running, so don't start it again.`,
    `Connect my app. Follow the quickstart for its framework from ${guideUrl('/guides/getting-started')}. Add the values to my env file, such as .env.local, with the names my framework expects, and make sure git ignores it. Don't read the file, since it may hold secrets, and leave secret values empty for me to fill in.`,
    featureStep,
    "Check the connection. If the database has no tables yet, create a `todos` table with a `title` column and one row, enable Row Level Security with a policy that lets anyone read it, and grant `select` on it to the `anon` role. Read the row from my app, then ask whether to keep or drop the table. If it already has tables, read a few rows from one in my app instead, and don't change anything.",
    'Finish by telling me what you changed and how to run my app.',
  ].filter(isPresent)
}

function buildChangesSection({ isPlatform }: Context): string[] {
  return [
    '',
    'As we build, keep every change in my codebase:',
    isPlatform
      ? `- Database: when working locally, edit the schema files in supabase/schemas and run ${code(AGENT_SETUP_COMMANDS.syncSchema)}. If my hosted project already has tables, bring them in first. ${code(AGENT_SETUP_COMMANDS.pull)} writes a baseline migration and records it in my project's migration history, so wait for my OK before you run it. Then run ${code(AGENT_SETUP_COMMANDS.generateSchema)} and ${code(AGENT_SETUP_COMMANDS.applyMigrations)}, so my schema files and local database both match my project. When working directly, write migrations with ${code(AGENT_SETUP_COMMANDS.newMigration)}.`
      : `- Database: edit the schema files in supabase/schemas in the folder my stack was started from, and run ${code(AGENT_SETUP_COMMANDS.syncSchema)} there.`,
    // `supabase init` writes config.jsonc since CLI 3.4.0, and the CLI reads it in preference to a config.toml
    '- Settings such as auth providers, redirect URLs and storage buckets go in the config file in supabase/ (config.jsonc, or config.toml in an older project), and Edge Functions in supabase/functions.',
    isPlatform
      ? `- Before anything reaches my hosted project, tell me in plain terms what will change and wait for my OK. Then run ${code(AGENT_SETUP_COMMANDS.push)} (preview with ${code('--dry-run')} first), ${code(AGENT_SETUP_COMMANDS.configPush)} and ${code(AGENT_SETUP_COMMANDS.deployFunctions)}.`
      : // a database URL carries the password, so the person runs the push
        `- Before anything reaches my remote project, tell me in plain terms what will change, then ask me how I apply it. I can push migrations to any Postgres database with ${code(AGENT_SETUP_COMMANDS.pushToUrl)} (add ${code('--dry-run')} to preview), or with ${code('--remote')} alone for a hosted project I've linked. For that hosted project, I can also push settings with ${code(AGENT_SETUP_COMMANDS.configPush)} and deploy Edge Functions with ${code(AGENT_SETUP_COMMANDS.deployFunctions)}. For a self-hosted project, tell me what to set or deploy there, since the CLI can't push settings or functions to it.`,
  ]
}

/**
 * Builds the setup prompt. The agent first finds out how comfortable the person
 * is with code and helps them choose between a local stack and working directly
 * on their project, then shares a plan and waits for a go-ahead. Secrets stay
 * out of the prompt: the agent sends links and the person adds them.
 */
export function buildAgentSetupPrompt({
  project,
  features = [],
  isPlatform = true,
  docsUrl = DEFAULT_DOCS_URL,
}: AgentSetupPromptOptions = {}): string {
  const context: Context = {
    project,
    features: (Object.keys(AGENT_SETUP_FEATURES) as AgentSetupFeatureId[])
      .filter((id) => features.includes(id))
      .map((id) => AGENT_SETUP_FEATURES[id]),
    isPlatform,
    // while Studio loads the project ref there's nothing to link to yet
    isLinkable: isPlatform && (!project || !!project.ref),
    guideUrl: (path) => `${docsUrl}${path}.md`,
  }

  const mcpServer = project?.mcpUrl
    ? 'the MCP server below'
    : `the Supabase MCP server (${code(HOSTED_MCP_URL)})`
  // Studio only passes isPlatform: false from inside a local CLI stack
  const local = isPlatform
    ? ''
    : " It's a local development stack that I started with the Supabase CLI, and it's already running on this computer."
  const intro = project
    ? `Help me connect my app to my Supabase project${project.name ? ` "${project.name}"` : ''}.`
    : 'Help me set up Supabase in my app.'

  return [
    `${intro}${local} Before you create anything or change my files, tell me your plan and wait for my go-ahead. If you can't run terminal commands, add ${mcpServer} as a connector instead and build through it.`,
    ...buildProjectDetails(context),
    ...buildSecretsNote(context),
    '',
    'Do the following:',
    ...buildSteps(context).map((step, index) => `${index + 1}. ${step}`),
    // the docs page keeps its prompt to setup; ongoing workflow rules ride along with a real project
    ...(project ? buildChangesSection(context) : []),
  ].join('\n')
}
