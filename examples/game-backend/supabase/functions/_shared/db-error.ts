import { json } from './helper.ts'

export class RepositoryError extends Error {
  constructor(
    message: string,
    readonly code?: string
  ) {
    super(message)
    this.name = 'RepositoryError'
  }
}

/** The fields of a PostgREST / Postgres error that the mapping needs. */
export type DbError = { message: string; code?: string }

/**
 * HTTP status for each Postgres error code (SQLSTATE) the SQL functions raise.
 * Codes 9xxxx are custom codes raised by the inventory functions:
 *   901xx purchase_catalogue_item, 902xx assign_currency, 903xx assign_catalogue_item.
 */
const STATUS_BY_CODE: Record<string, number> = {
  // standard SQLSTATEs
  '22003': 422, // numeric_value_out_of_range, e.g. a Sum leaderboard total past decimal(18,4)
  '22023': 400, // invalid_parameter_value, e.g. quantity <= 0
  '22P02': 400, // invalid_text_representation, e.g. a malformed uuid
  '42501': 403, // insufficient_privilege, e.g. acting on another user's wallet
  '23505': 409, // unique_violation, e.g. a leaderboard config key already in use
  '23514': 409, // check_violation, e.g. a write that would make a wallet balance negative

  // purchase_catalogue_item
  '90101': 404, // catalogue item not available
  '90102': 404, // currency not available
  '90103': 422, // no price for this item in this currency
  '90104': 422, // a bundle item is not available
  '90105': 422, // balance of currency too low
  '90106': 422, // max quantity exceeded

  // assign_currency
  '90201': 404, // currency not available

  // assign_catalogue_item
  '90301': 404, // catalogue item not available
  '90302': 422, // a bundle item is not available
}

/** The HTTP status for a database error; unknown codes are treated as server errors. */
export function dbErrorStatus(error: DbError): number {
  return (error.code && STATUS_BY_CODE[error.code]) || 500
}

/**
 * The status and JSON body for a database error. The body keeps the Postgres `code` so clients can
 * tell apart errors that share a status (e.g. 90103 vs 90105, both 422).
 * Server errors (5xx) are logged and the client gets a generic message, so
 * Postgres internals (table names, constraint text) never leak.
 */
export function dbErrorBody(error: DbError): {
  status: number
  body: { error: string; code?: string }
} {
  const status = dbErrorStatus(error)
  if (status >= 500) {
    console.error(
      JSON.stringify({
        level: 'error',
        ts: new Date().toISOString(),
        msg: 'database error',
        error: { message: error.message, code: error.code },
      })
    )
    return { status, body: { error: 'Internal error', code: error.code } }
  }
  return { status, body: { error: error.message, code: error.code } }
}

/** Builds the JSON error response for a failed RPC call; see {@link dbErrorBody}. */
export function dbErrorResponse(error: DbError, allow: string): Response {
  const { status, body } = dbErrorBody(error)
  return json(body, status, allow)
}
