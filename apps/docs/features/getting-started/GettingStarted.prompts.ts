import { buildAgentSetupPrompt } from 'common/agent-setup-prompt'
import { PROD_URL } from '~/lib/constants'

// Studio's project home builds the same prompt with the project's details filled in.
export const buildPrompt = (features: string[]): string =>
  buildAgentSetupPrompt({ features, docsUrl: PROD_URL })
