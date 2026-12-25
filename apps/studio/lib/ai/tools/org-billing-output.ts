export const NO_BILLING_ACCESS_MESSAGE =
  "The user doesn't have permission to read this organization's billing, so usage and plan data isn't available. Tell them an organization owner or administrator can change that."

/** A 403 from the platform API means the user lacks `BILLING_READ` on the organization. */
export function isBillingAccessError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 403
}
