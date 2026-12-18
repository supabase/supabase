import { literal, safeSql, type SafeSqlFragment } from '../../pg-format'

function getPostgrestRoleImpersonationSql({
  role,
  unexpiredClaims,
}: {
  role: string
  unexpiredClaims: Object
}): SafeSqlFragment {
  return safeSql`
select set_config('role', ${literal(role)}, true),
set_config('request.jwt.claims', ${literal(JSON.stringify(unexpiredClaims))}, true),
set_config('request.method', 'POST', true),
set_config('request.path', '/impersonation-example-request-path', true),
set_config('request.headers', '{"accept": "*/*"}', true);
  `
}

function getCustomRoleImpersonationSql(roleName: string): SafeSqlFragment {
  return safeSql`
    set local role ${literal(roleName)};
  `
}

export const ROLE_IMPERSONATION_NO_RESULTS = safeSql`ROLE_IMPERSONATION_NO_RESULTS`

/**
 * How many lines `getImpersonationSQL` put before the user's SQL in `wrappedSql`: what to subtract
 * from a Postgres `LINE n` to get the line in the user's own SQL. It depends on the role type and
 * claims, so it is measured from the wrapped SQL itself. Returns 0 if `wrappedSql` isn't wrapped.
 */
export function getRoleImpersonationLineOffset(wrappedSql: string): number {
  const markerIndex = wrappedSql.indexOf(`select 1 as "${ROLE_IMPERSONATION_NO_RESULTS}";`)
  if (markerIndex === -1) return 0

  // The wrapper puts one blank line between the marker statement and the user's SQL.
  const blankLineIndex = wrappedSql.indexOf('\n\n', markerIndex)
  if (blankLineIndex === -1) return 0

  return wrappedSql.slice(0, blankLineIndex + 2).split('\n').length - 1
}

export const getImpersonationSQL = ({
  role,
  unexpiredClaims,
  sql,
}: {
  role: {
    type: 'postgrest' | 'custom'
    role: string
  }
  unexpiredClaims?: Object
  sql: SafeSqlFragment
}): SafeSqlFragment => {
  const impersonationSql =
    role.type === 'postgrest'
      ? unexpiredClaims !== undefined
        ? getPostgrestRoleImpersonationSql({ role: role.role, unexpiredClaims })
        : safeSql``
      : getCustomRoleImpersonationSql(role.role)

  return safeSql`
    ${impersonationSql}

    -- If the users sql returns no rows, pg-meta will
    -- fallback to returning the result of the impersonation sql.
    select 1 as "${ROLE_IMPERSONATION_NO_RESULTS}";

    ${sql}
  `
}
