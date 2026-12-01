import { OAuthScope } from '@supabase/shared-types/out/constants'
import type { Dispatch, SetStateAction } from 'react'
import { useWatch, type Control } from 'react-hook-form'

import { AccessLevelDropdown, type AccessLevel } from './AccessLevelDropdown'
import type { FormSchemaWithOAuthAppScopedGrants } from './PublishAppSidePanel.utils'

const accessLevels: AccessLevel[] = ['No access', 'Read only', 'Read and write']

export const hasDirectDatabaseAccess = (scopes: readonly string[]) =>
  scopes.includes(OAuthScope.DATABASE_TOKEN_ACCESS_READ) ||
  scopes.includes(OAuthScope.DATABASE_TOKEN_ACCESS_WRITE)

interface DirectDatabaseAccessProps {
  isMemberBound: boolean
  isEligible: boolean
  scopes: OAuthScope[]
  setScopes: Dispatch<SetStateAction<OAuthScope[]>>
}

export function ScopedDirectDatabaseAccess({
  control,
  ...props
}: Omit<DirectDatabaseAccessProps, 'isMemberBound'> & {
  control: Control<FormSchemaWithOAuthAppScopedGrants>
}) {
  const isMemberBound = useWatch({ name: 'member_bound_grant', control })
  return <DirectDatabaseAccess {...props} isMemberBound={isMemberBound} />
}

export function DirectDatabaseAccess({
  isMemberBound,
  isEligible,
  scopes,
  setScopes,
}: DirectDatabaseAccessProps) {
  let accessLevel: AccessLevel = 'No access'
  if (scopes.includes(OAuthScope.DATABASE_TOKEN_ACCESS_READ)) accessLevel = 'Read only'
  if (scopes.includes(OAuthScope.DATABASE_TOKEN_ACCESS_WRITE)) accessLevel = 'Read and write'

  let description =
    'Connect directly to Postgres as your app’s database role using its access token.'
  if (isMemberBound) {
    description =
      'This app uses each person’s permissions. To request direct database access, use an app that an organization owner approves for the whole organization.'
  } else if (!isEligible) {
    description =
      'Direct database access is unavailable for this organization. Remove this permission to save changes.'
  }

  const handleAccessChange = (level: AccessLevel) => {
    setScopes((current) => {
      const next: OAuthScope[] = current.filter(
        (scope) =>
          scope !== OAuthScope.DATABASE_TOKEN_ACCESS_READ &&
          scope !== OAuthScope.DATABASE_TOKEN_ACCESS_WRITE
      )
      if (level === 'Read only' || level === 'Read and write') {
        next.push(OAuthScope.DATABASE_TOKEN_ACCESS_READ)
      }
      if (level === 'Read and write') next.push(OAuthScope.DATABASE_TOKEN_ACCESS_WRITE)
      return next
    })
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_10rem] items-start gap-3 p-4">
      <div className="flex min-w-0 flex-col">
        <p className="text-sm font-medium text-foreground">Direct database access</p>
        <p className="text-sm text-foreground-lighter">{description}</p>
      </div>
      <div className={isMemberBound ? 'cursor-not-allowed' : undefined}>
        <AccessLevelDropdown
          permission="Direct database access"
          levels={accessLevels}
          value={accessLevel}
          disabled={isMemberBound}
          disabledLevels={isEligible ? [] : ['Read only', 'Read and write']}
          onChange={handleAccessChange}
        />
      </div>
    </div>
  )
}
