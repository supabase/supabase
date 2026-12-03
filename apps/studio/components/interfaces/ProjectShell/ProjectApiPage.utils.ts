/** Roles the Data API runs requests as: no key session, a signed-in user, and the secret key */
export const API_ROLES = ['anon', 'authenticated', 'service_role'] as const
export type ApiRole = (typeof API_ROLES)[number]

const TABLE_OPERATIONS = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'] as const

/** Schemas PostgREST serves, from its comma-separated `db_schema` setting */
export const parseExposedSchemas = (dbSchema: string | null | undefined) =>
  (dbSchema ?? '')
    .split(',')
    .map((schema) => schema.trim())
    .filter((schema) => schema.length > 0)

/**
 * What a role can do to a table through the API, in a few words: `All`, `None`, or the granted
 * operations in the order requests use them. Grants that the API never uses, like TRUNCATE, are
 * left out.
 */
export function formatTableGrant(
  privileges: readonly { grantee: string; privilege_type: string }[],
  role: ApiRole
): string {
  const granted = TABLE_OPERATIONS.filter((operation) =>
    privileges.some((p) => p.grantee === role && p.privilege_type === operation)
  )
  if (granted.length === TABLE_OPERATIONS.length) return 'All'
  if (granted.length === 0) return 'None'
  return granted
    .map((operation) => operation.charAt(0) + operation.slice(1).toLowerCase())
    .join(', ')
}
