import { PushNotificationRequest } from './models.ts'
import { requiredRule, Rules, STRING, STRING_ARRAY, STRING_MAP, validate, ValidationResult } from '../validation-helper.ts'

const PushNotificationRequest_RULES: Rules = {
  name: STRING,
  unique_identifier: requiredRule(STRING_ARRAY),
  contents: STRING_MAP,
  headings: STRING_MAP,
  subtitle: STRING_MAP,
  data: STRING_MAP
}

export function validatePushNotificationRequest(body: unknown): ValidationResult<PushNotificationRequest> {
  return validate<PushNotificationRequest>(body, PushNotificationRequest_RULES)
}