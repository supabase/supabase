export class ApplicationError extends Error {
  constructor(
    message: string,
    public data: Record<string, any> = {}
  ) {
    super(message)
  }
}

export class UserError extends ApplicationError {}

/**
 * The `code` in a `UserError`'s data when the docs question does not fit in the request,
 * even with no documentation. The docs API routes return it to the client.
 */
export const QUESTION_TOO_LONG_ERROR_CODE = 'question_too_long'
