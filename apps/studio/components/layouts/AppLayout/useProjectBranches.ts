import { useQuery } from '@tanstack/react-query'
import { useParams } from 'common'

import { branchesQueryOptions } from '@/data/branches/branches-query'
import type { Branch } from '@/data/branches/branches-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'

/**
 * The branches of the open project, production first, and the one the user is on.
 * A project without branching still lists its single production branch.
 */
export function useProjectBranches() {
  const { ref } = useParams()
  const { data: projectDetails } = useSelectedProjectQuery()

  const projectRef = projectDetails?.parent_project_ref || ref

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', { projectRef })
  const {
    data: branches,
    isPending: isPendingBranches,
    isError: isBranchesError,
    isSuccess: isBranchesSuccess,
  } = useQuery(
    branchesQueryOptions(
      { projectRef, grant: branchesGrant.grant },
      { enabled: Boolean(projectDetails) }
    )
  )

  const isDenied = branchesGrant.status === 'denied' && Boolean(projectDetails)
  const isLoading =
    branchesGrant.status === 'loading' ||
    (branchesGrant.status === 'granted' && isPendingBranches) ||
    (branchesGrant.status === 'denied' && !projectDetails)
  const isError = isBranchesError || branchesGrant.status === 'error'
  const isSuccess = isBranchesSuccess || isDenied

  const isBranchingEnabled = projectDetails?.is_branch_enabled === true
  const selectedBranch = branches?.find((branch) => branch.project_ref === ref)

  const defaultMainBranch = {
    id: 'main',
    name: 'main',
    project_ref: projectRef ?? ref ?? '',
    is_default: true,
  } as unknown as Branch

  const mainBranch = branches?.find((branch) => branch.is_default)
  const restOfBranches = branches
    ?.filter((branch) => !branch.is_default)
    ?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  const sortedBranches =
    branches && branches.length > 0
      ? mainBranch
        ? [mainBranch].concat(restOfBranches ?? [])
        : (restOfBranches ?? [])
      : [defaultMainBranch]
  const branchList = isBranchingEnabled ? (sortedBranches ?? []) : [defaultMainBranch]

  return {
    isLoading,
    isError,
    isSuccess,
    isBranchingEnabled,
    branchList,
    selectedBranch,
    branchesCount: branches?.length ?? 0,
  }
}
