import { useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

import { AccessLevelDropdown, type AccessLevel } from './AccessLevelDropdown'
import type { FormSchemaWithOAuthAppScopedGrants } from './PublishAppSidePanel.utils'

const accessLevels: AccessLevel[] = ['No access', 'Read only', 'Read and write']

export function DirectDatabaseAccessPreview({
  isPreviewMemberBound,
}: {
  isPreviewMemberBound: boolean
}) {
  const { control } = useFormContext<FormSchemaWithOAuthAppScopedGrants>()
  const isMemberBound = useWatch({ control, name: 'member_bound_grant' })
  const [accessLevel, setAccessLevel] = useState<AccessLevel>('No access')
  const isDisabled = isPreviewMemberBound || isMemberBound

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_10rem] items-start gap-3 p-4">
      <div className="flex min-w-0 flex-col">
        <p className="text-sm font-medium text-foreground">Direct database access</p>
        <p className="text-sm text-foreground-lighter">
          {isDisabled
            ? 'This app uses each person’s permissions. To request direct database access, use an app that an organization owner approves for the whole organization.'
            : 'Connect directly to Postgres as your app’s database role using its access token.'}
        </p>
      </div>
      <div className={isDisabled ? 'cursor-not-allowed' : undefined}>
        <AccessLevelDropdown
          permission="Direct database access"
          levels={accessLevels}
          value={accessLevel}
          disabled={isDisabled}
          onChange={setAccessLevel}
        />
      </div>
    </div>
  )
}
