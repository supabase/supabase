import {
  OBJECT,
  requiredRule,
  validate,
  type Rules,
  type ValidationResult,
} from '../validation-helper.ts'
import { UpdateProfileRequest } from './model.ts'

const UpdateProfileRequest_RULES: Rules = {
  value: requiredRule(OBJECT),
}

export function validateUpdateProfileRequest(
  body: unknown
): ValidationResult<UpdateProfileRequest> {
  return validate<UpdateProfileRequest>(body, UpdateProfileRequest_RULES)
}
