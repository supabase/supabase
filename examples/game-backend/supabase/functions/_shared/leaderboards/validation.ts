import {
  codePointLength,
  isNumber,
  isObject,
  integerBetween,
  validate,
  type Rules,
  type ValidationErrors,
  type ValidationResult,
} from '../validation-helper.ts'
import type { GetLeaderboardRequest, SubmitScoreRequest } from './model.ts'

/** Largest value of the SQL int type, which get_leaderboard's p_limit and p_offset use. */
const MAX_SQL_INT = 2147483647

// Checked before the RPC: a negative, fractional or out-of-range value would otherwise fail in
// Postgres and come back as a 500.
const GetLeaderboardRequest_RULES: Rules = {
  limit: integerBetween(0, MAX_SQL_INT),
  offset: integerBetween(0, MAX_SQL_INT),
}

export function validateGetLeaderboardRequest(
  body: unknown
): ValidationResult<GetLeaderboardRequest> {
  return validate<GetLeaderboardRequest>(body, GetLeaderboardRequest_RULES)
}

/*
Submit score: the body maps leaderboard config keys to scores, e.g. { "global": 120, "season1-height": 3 }.
Each key must match an active config (submit-score rejects the rest), so these rules only keep the
request well formed and bounded.
*/

/** Matches leaderboard_config.key varchar(512). */
export const MAX_KEY_LENGTH = 512
/** Leaderboards one request can update; each costs a submit_score and a get_leaderboard_user call. */
export const MAX_SCORES = 20
/** leaderboard.score is decimal(18,4): 14 digits before the decimal point. */
export const MAX_ABS_SCORE = 1e14

export function validateSubmitScoreRequest(body: unknown): ValidationResult<SubmitScoreRequest> {
  if (!isObject(body)) {
    return {
      valid: false,
      props: { body: 'must be a JSON object of leaderboard key to score, e.g. { "global": 120 }' },
    }
  }

  const entries = Object.entries(body)
  if (entries.length === 0) {
    return { valid: false, props: { body: 'must contain at least one leaderboard key and score' } }
  }
  if (entries.length > MAX_SCORES) {
    return {
      valid: false,
      props: { body: `must contain at most ${MAX_SCORES} leaderboard scores` },
    }
  }

  // One message per bad key, so the client can see every problem at once. No prototype, so a
  // "__proto__" key is recorded like any other instead of hitting the prototype setter.
  const errors: ValidationErrors = Object.create(null)
  for (const [key, score] of entries) {
    if (key.trim() === '' || codePointLength(key) > MAX_KEY_LENGTH) {
      errors[key] = `key must be 1 to ${MAX_KEY_LENGTH} characters`
    } else if (!isNumber(score)) {
      errors[key] = 'score must be a number'
    } else if (Math.abs(score) >= MAX_ABS_SCORE) {
      errors[key] =
        `score must be greater than -${MAX_ABS_SCORE.toLocaleString('en-US')} and less than ${MAX_ABS_SCORE.toLocaleString('en-US')}`
    }
  }

  return Object.keys(errors).length === 0
    ? { valid: true, value: body as SubmitScoreRequest, props: {} }
    : { valid: false, props: errors }
}
