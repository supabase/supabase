import {
  integerBetween,
  NON_NEGATIVE_INTEGER,
  POSITIVE_INTEGER,
  requiredRule,
  UUID,
  validate,
  type Rules,
  type ValidationResult,
} from '../validation-helper.ts'
import type { CurrencyRequest, PageRequest, PurchaseRequest } from './model.ts'

// The default page size (10) and offset (0) are set by the SQL functions, so omitted fields fall back to them.
export const MAX_PAGE_SIZE = 100

// Largest amount a user can add to their wallet in one request. Wallet balances are decimal(18, 4)
// (up to about 10^14), so this keeps a single request well clear of an overflow (22003, returned as 500).
export const MAX_CURRENCY_QUANTITY = 1_000_000

const PageRequest_RULES: Rules = {
  limit: integerBetween(1, MAX_PAGE_SIZE),
  offset: NON_NEGATIVE_INTEGER,
}

const PurchaseRequest_RULES: Rules = {
  idempotency_key: requiredRule(UUID),
  catalogue_id: requiredRule(POSITIVE_INTEGER),
  currency_id: requiredRule(POSITIVE_INTEGER),
  quantity: requiredRule(POSITIVE_INTEGER),
}

const CurrencyRequest_RULES: Rules = {
  idempotency_key: requiredRule(UUID),
  currency_id: requiredRule(POSITIVE_INTEGER),
  quantity: requiredRule(integerBetween(1, MAX_CURRENCY_QUANTITY)),
}

export function validatePageRequest(body: unknown): ValidationResult<PageRequest> {
  return validate<PageRequest>(body, PageRequest_RULES)
}

export function validatePurchaseRequest(body: unknown): ValidationResult<PurchaseRequest> {
  return validate<PurchaseRequest>(body, PurchaseRequest_RULES)
}

export function validateCurrencyRequest(body: unknown): ValidationResult<CurrencyRequest> {
  return validate<CurrencyRequest>(body, CurrencyRequest_RULES)
}
