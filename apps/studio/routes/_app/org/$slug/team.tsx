import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { LogoLoader } from 'ui'
import { z } from 'zod'

import type { MfaFilter } from '@/components/interfaces/Organization/TeamSettings/MembersList.constants'
import { TeamSettings } from '@/components/interfaces/Organization/TeamSettings/TeamSettings'
import { usePermissionsQuery } from '@/data/permissions/permissions-query'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { searchEnum, searchString, searchStringArray } from '@/lib/search-params'

const MFA_FILTER_VALUES = ['all', 'enabled', 'disabled'] as const satisfies readonly MfaFilter[]

const TEAM_SETTINGS_SEARCH_DEFAULTS = {
  search: '',
  mfa: 'all' as MfaFilter,
  roles: [] as string[],
}

const teamSettingsSearchSchema = z.object({
  search: searchString(TEAM_SETTINGS_SEARCH_DEFAULTS.search),
  mfa: searchEnum(MFA_FILTER_VALUES, TEAM_SETTINGS_SEARCH_DEFAULTS.mfa),
  roles: searchStringArray(TEAM_SETTINGS_SEARCH_DEFAULTS.roles, { acceptLegacyCsv: true }),
})

export const Route = createFileRoute('/_app/org/$slug/team')({
  validateSearch: teamSettingsSearchSchema,
  search: {
    middlewares: [stripSearchParams(TEAM_SETTINGS_SEARCH_DEFAULTS)],
  },
  component: OrgTeamSettingsPage,
  staticData: {
    orgLayoutTitle: 'Team',
  },
})

function OrgTeamSettingsPage() {
  const { isPending: isLoadingPermissions } = usePermissionsQuery()
  const { data: selectedOrganization } = useSelectedOrganizationQuery()

  return selectedOrganization === undefined && isLoadingPermissions ? (
    <LogoLoader />
  ) : (
    <TeamSettings />
  )
}
