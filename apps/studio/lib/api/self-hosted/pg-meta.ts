import { PgMetaDatabaseError } from './types'

/**
 * Error response for a failed pg-meta query: keeps a `PgMetaDatabaseError`'s status and formatted
 * error, and falls back to 500 for anything else.
 */
export function pgMetaErrorResponse(error: Error) {
  if (error instanceof PgMetaDatabaseError) {
    const { statusCode, message, formattedError } = error
    return Response.json({ message, formattedError }, { status: statusCode })
  }
  const { message } = error
  return Response.json({ message, formattedError: message }, { status: 500 })
}
