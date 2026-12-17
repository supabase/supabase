import type { Branch } from '@/data/branches/branches-query'
import type { Organization } from '@/data/organizations/organizations-query'

export interface MobileProjectSwitcherState {
  selectedBranch: Branch | undefined
  isMainBranch: boolean
  branchDisplayName: string
  selectedOrgInitial: string
  organizationHref: string
}

export function getMobileProjectSwitcherState(params: {
  selectedBranch: Branch | undefined
  isBranchingEnabled: boolean
  selectedOrganization: Organization | undefined
}): MobileProjectSwitcherState {
  const { selectedBranch, isBranchingEnabled, selectedOrganization } = params

  const isMainBranch = !isBranchingEnabled || selectedBranch?.is_default === true
  const branchDisplayName = isBranchingEnabled ? (selectedBranch?.name ?? 'main') : 'main'
  const selectedOrgInitial = selectedOrganization?.name?.trim().charAt(0).toUpperCase() ?? 'O'
  const organizationHref = selectedOrganization?.slug
    ? `/org/${selectedOrganization.slug}`
    : '/organizations'

  return {
    selectedBranch,
    isMainBranch,
    branchDisplayName,
    selectedOrgInitial,
    organizationHref,
  }
}
