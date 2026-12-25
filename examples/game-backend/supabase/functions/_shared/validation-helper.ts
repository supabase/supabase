import { validate as isUuid } from 'jsr:@std/uuid'

import { isObject } from './helper.ts'

export { isObject }
export const isString = (v: unknown): v is string => typeof v === 'string'
export const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
export const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(isString)
export const isStringMap = (v: unknown): v is Record<string, string> =>
  isObject(v) && Object.values(v).every(isString)
export const isNumberMap = (v: unknown): v is Record<string, number> =>
  isObject(v) && Object.values(v).every(isNumber)

/**
 * Length in Unicode code points, which is how Postgres measures varchar(n) in a UTF-8 database.
 * `.length` counts UTF-16 code units, so a character such as an emoji counts twice.
 */
export const codePointLength = (s: string): number => {
  let n = 0
  for (const _ of s) n++
  return n
}

export type ValidationErrors = Record<string, string>
export type ValidationResult<T> = { valid: boolean; value?: T; props: ValidationErrors }

/** How to check one field. Missing fields only fail when `required` is set. */
export type Rule = { check: (v: unknown) => boolean; message: string; required?: boolean }
export type Rules = Record<string, Rule>

export const STRING: Rule = { check: isString, message: 'must be a string' }
export const NUMBER: Rule = { check: isNumber, message: 'must be a number' }
export const OBJECT: Rule = { check: isObject, message: 'must be an object' }
export const STRING_ARRAY: Rule = { check: isStringArray, message: 'must be an array of strings' }
export const STRING_MAP: Rule = {
  check: isStringMap,
  message: 'must be an object of string to string, e.g. { "en": "Hello" }',
}
export const NUMBER_MAP: Rule = {
  check: isNumberMap,
  message: 'must be an object of string to number, e.g. { "distance": 100 }',
}
export const NON_NEGATIVE_INTEGER: Rule = {
  check: (v) => Number.isInteger(v) && (v as number) >= 0,
  message: 'must be a whole number of 0 or more',
}

export const POSITIVE_INTEGER: Rule = {
  check: (v) => Number.isInteger(v) && (v as number) > 0,
  message: 'must be a whole number of 1 or more',
}

/** Any UUID version (v4, v7, ...). */
export const UUID: Rule = {
  check: (v) => isString(v) && isUuid(v),
  message: 'must be a uuid',
}

/** A whole number from `min` to `max` inclusive. */
export const integerBetween = (min: number, max: number): Rule => ({
  check: (v) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max,
  message: `must be a whole number from ${min} to ${max}`,
})
export const requiredRule = (rule: Rule): Rule => ({ ...rule, required: true })

/** Runs each rule against `b` and records a message per failing field. */
export function checkFields(b: Record<string, unknown>, rules: Rules, errors: ValidationErrors) {
  for (const [field, rule] of Object.entries(rules)) {
    const value = b[field]
    if (value === undefined) {
      if (rule.required) errors[field] = 'is required'
    } else if (!rule.check(value)) {
      errors[field] = rule.message
    }
  }
}

/** Checks that `body` is a JSON object and that every field passes its rule. */
export function validate<T>(body: unknown, rules: Rules): ValidationResult<T> {
  if (!isObject(body)) {
    return { valid: false, props: { body: 'must be a JSON object' } }
  }

  const errors: ValidationErrors = {}
  checkFields(body, rules, errors)

  return Object.keys(errors).length === 0
    ? { valid: true, value: body as unknown as T, props: {} }
    : { valid: false, props: errors }
}
