import { useFlag } from 'common'

import { COLLATION_UPGRADE_UX_FLAG } from './Collation.constants'
import { isOrgInCollationUpgradeUxAllowlist } from './Collation.utils'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

export const useIsCollationUpgradeUxEnabled = (): boolean => {
  const flagValue = useFlag<string>(COLLATION_UPGRADE_UX_FLAG)
  const { data: organization } = useSelectedOrganizationQuery()

  return isOrgInCollationUpgradeUxAllowlist(flagValue, organization?.slug)
}
