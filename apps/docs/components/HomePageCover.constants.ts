import { AGENT_SETUP_COMMANDS } from 'common/agent-setup-prompt'

// Shared with the getting started prompt and Studio's project home prompt
export const setupCommand = {
  installCli: AGENT_SETUP_COMMANDS.installCli,
  installPlugin: AGENT_SETUP_COMMANDS.installPlugin,
  initialize: AGENT_SETUP_COMMANDS.initialize,
  start: AGENT_SETUP_COMMANDS.start,
} as const

export const setupCommands = [setupCommand.installCli, setupCommand.installPlugin].join('\n')

export const setupPrompt = `Help me get set up with Supabase. Do the following:
1. Install the Supabase CLI as a project dev dependency with \`${setupCommand.installCli}\`, so the version is pinned per project.
2. Install the Supabase Plugin with \`${setupCommand.installPlugin}\`.
3. Review my project and determine whether Supabase is already initialized. If it is not initialized, run \`${setupCommand.initialize}\`.
4. Suggest the most relevant next steps.`
