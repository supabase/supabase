import type { UIMessage } from 'ai'

/**
 * SQL the Assistant has finished running. It runs on the server, so the dashboard has to be told
 * about it to refresh anything it changed.
 */
export function collectExecutedSql(
  messages: readonly UIMessage[],
  processedToolCallIds: ReadonlySet<string>
): { toolCallId: string; sql: string }[] {
  return messages.flatMap((message) =>
    message.parts.flatMap((part) => {
      if (part.type !== 'tool-execute_sql' || !('state' in part)) return []
      if (part.state !== 'output-available' || processedToolCallIds.has(part.toolCallId)) return []

      const sql = (part.input as { sql?: unknown } | undefined)?.sql
      return typeof sql === 'string' ? [{ toolCallId: part.toolCallId, sql }] : []
    })
  )
}
