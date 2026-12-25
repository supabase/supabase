import type { OrgUsageContext } from './org-usage-context'
import type { ToolScope } from './tools/types'
import type { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import {
  buildClickhouseLogsSchemaSection,
  CLICKHOUSE_LOGS_COMPLETION_INSTRUCTIONS,
} from '@/lib/ai/clickhouse-logs'

/**
 * Stands in for the schema list when the org hasn't opted into sharing schemas.
 * Doubles as a sentinel — "no project context worth sending" is decided by
 * comparing against this exact sentence — so the producer and the comparison have
 * to agree on it, hence one exported constant instead of copies per call site.
 */
export const NO_SCHEMA_ACCESS_MESSAGE = "You don't have access to any schemas."

/**
 * A request-scoped context message, sent as an assistant turn ahead of the
 * conversation. Deliberately NOT part of the system prompt: the system prompt is
 * static so Bedrock can cache it, and anything derived from the current project,
 * chat, or open editor tab would break that cache.
 */
export type AssistantContextMessage = { role: 'assistant'; content: string }

/**
 * Tells the model that the snippet in the SQL editor targets the logs backend, so
 * SQL it writes for that snippet comes back as ClickHouse for the `logs` table
 * rather than Postgres. Carries the same dialect rules and table reference the
 * inline editor completions use, so there's one description of the logs schema.
 */
function buildLogsSnippetContext(): string {
  return [
    "Some SQL snippets are marked with the dialect 'clickhouse', which means they query the Supabase logs backend, not the Postgres database. Any SQL you write, edit, or debug for that snippet must be ClickHouse SQL against the logs table described below — the database schema and the Postgres tools don't apply to it. Postgres SQL is still the right answer for anything else the user asks about their database, or for non-ClickHouse marked queries.",
    CLICKHOUSE_LOGS_COMPLETION_INSTRUCTIONS.trim(),
    buildClickhouseLogsSchemaSection().trim(),
  ].join('\n\n')
}

/**
 * Describes the Usage page's selection so the model can default \`get_org_usage\` to the
 * range the user is looking at. Every value reaching here has been validated, so none can
 * carry free text into the message.
 */
function buildOrgUsagePageContext(
  { startDate, endDate, currentBillingCycleSelected, projectRef }: OrgUsageContext,
  now: Date
): string {
  const range =
    startDate && endDate
      ? `${startDate} to ${endDate} (UTC)${currentBillingCycleSelected ? ', which is the current billing cycle' : ', a custom range'}`
      : 'the current billing cycle'
  const scope = projectRef
    ? `filtered to the project ${projectRef}`
    : 'across all projects in the organization'
  return `The user is looking at the organization's Usage page. It shows usage for ${range}, ${scope}. When they say "this month", "this period" or "here", they mean this selection, so use it as the default range and project for get_org_usage unless they ask for something else. The current time is ${now.toISOString()} (UTC).`
}

/**
 * Assemble the context messages that precede the conversation: what project and
 * chat this is, whether it's a support chat, and which backend the open SQL editor
 * snippet targets. Pure and per-request — see {@link AssistantContextMessage} for
 * why none of this belongs in the system prompt.
 */
export function buildAssistantContextMessages({
  scope = 'project',
  orgSlug,
  orgUsage,
  projectRef,
  chatName,
  schemasString,
  supportMode,
  includesLogsSnippets,
  aiOptInLevel,
  now = new Date(),
}: {
  /** `org` for a chat on an organization page, where no project is selected. */
  scope?: ToolScope
  orgSlug?: string
  /** What the Usage page is showing, when the chat is open on it. Only used in `org` scope. */
  orgUsage?: OrgUsageContext
  projectRef?: string
  chatName?: string
  schemasString: string
  supportMode?: boolean
  /** Whether any user message in the conversation attached a logs (ClickHouse) query. */
  includesLogsSnippets?: boolean
  /** The organization's current opt-in level, so the model doesn't ask for access it already has. */
  aiOptInLevel?: AiOptInLevel
  /** Injected so tests can pin the clock. Lives here, not the system prompt, so Bedrock can cache the system prompt. */
  now?: Date
}): AssistantContextMessage[] {
  const messages: AssistantContextMessage[] = []

  if (scope === 'org') {
    messages.push({
      role: 'assistant',
      content: `This chat is scoped to the organization ${orgSlug || 'unknown'}, not to a project. The user is on an organization page, such as usage or billing. No project is selected, so you have no access to any database, logs, schemas or project settings, and you must not offer to query them. Help with questions about the organization, its plan, billing and usage, using your tools and the documentation. If the user needs something that belongs to a specific project, tell them to open that project and ask the Assistant there.`,
    })
  }

  if (scope === 'org' && orgUsage) {
    messages.push({ role: 'assistant', content: buildOrgUsagePageContext(orgUsage, now) })
  }

  const hasProjectContext =
    scope === 'project' &&
    (!!projectRef || !!chatName || schemasString !== NO_SCHEMA_ACCESS_MESSAGE)
  if (hasProjectContext) {
    messages.push({
      role: 'assistant',
      content: `The user's current project is ${projectRef || 'unknown'}. Their available schemas are: ${schemasString}. The current chat name is: ${chatName || 'unnamed'}. The current time is ${now.toISOString()} (UTC). Use this clock when converting relative ranges such as "last hour" into iso_timestamp_start and iso_timestamp_end.`,
    })
  }

  if (aiOptInLevel) {
    messages.push({
      role: 'assistant',
      content: `The organization's AI opt-in level is ${aiOptInLevel}.`,
    })
  }

  if (supportMode) {
    messages.push({
      role: 'assistant',
      content: [
        'This is an active support chat. The user has submitted a support request. Keep guidance practical and concise.',
        'Do not promise or imply that a human will reply, or say when.',
        'Do not offer, promise or suggest actions that only Supabase staff can take, such as exceptions, refunds, credits, limit increases, extensions or manually lifting a restriction. Only recommend steps the user can take themselves, as confirmed by the documentation or your tools.',
      ].join('\n'),
    })
  }

  if (includesLogsSnippets && scope === 'project') {
    messages.push({ role: 'assistant', content: buildLogsSnippetContext() })
  }

  return messages
}
