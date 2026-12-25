import {
  isNumber,
  isObject,
  type ValidationErrors,
  type ValidationResult,
} from '../validation-helper.ts'
import { GameLiftMatchRequest } from './models.ts'

const MAX_REGIONS = 20
const MAX_KEY_LENGTH = 15
const MAX_LATENCY_MS = 1000000
const AWS_REGION_REGEX =
  /^(af|ap|ca|eu|il|me|mx|sa|us)-(central|north|northeast|northwest|south|southeast|southwest|east|west)-\d+$/

/**
 * Validates the POST /gamelift/match body: the player's latency to each AWS region, passed to
 * GameLift as Player.LatencyInMs. GameLift requires whole milliseconds of at least 1.
 */
export const validateGameLiftMatchRequest = (
  body: unknown
): ValidationResult<GameLiftMatchRequest> => {
  if (!isObject(body)) {
    return {
      valid: false,
      props: {
        body: 'must be a JSON object of AWS region to latency in milliseconds, e.g. { "eu-west-1": 24 }',
      },
    }
  }

  const entries = Object.entries(body)
  if (entries.length === 0) {
    return { valid: false, props: { body: 'must contain at least one AWS region and latency' } }
  }
  if (entries.length > MAX_REGIONS) {
    return { valid: false, props: { body: `must contain at most ${MAX_REGIONS} AWS regions` } }
  }

  // One message per bad region, so the client can see every problem at once. No prototype, so a
  // "__proto__" key is recorded like any other instead of hitting the prototype setter.
  const errors: ValidationErrors = Object.create(null)
  for (const [region, latency] of entries) {
    if (region.trim() === '' || region.length > MAX_KEY_LENGTH) {
      errors[region] = `region must be 1 to ${MAX_KEY_LENGTH} characters`
    } else if (!AWS_REGION_REGEX.test(region)) {
      errors[region] = 'region must be an AWS region name, e.g. us-east-1'
    } else if (!isNumber(latency) || !Number.isInteger(latency)) {
      errors[region] = 'latency must be a whole number of milliseconds'
    } else if (latency < 1 || latency > MAX_LATENCY_MS) {
      errors[region] =
        `latency must be from 1 to ${MAX_LATENCY_MS.toLocaleString('en-US')} milliseconds`
    }
  }

  return Object.keys(errors).length === 0
    ? { valid: true, value: body as GameLiftMatchRequest, props: {} }
    : { valid: false, props: errors }
}
