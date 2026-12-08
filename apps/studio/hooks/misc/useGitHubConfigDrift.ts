import { useQuery } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import {
  formatGitHubConfigDecodeMessage,
  fromDashboardProjectConfig,
  getConfigDriftSummary,
  type GitHubConfigDriftSummary,
} from '@/components/interfaces/ConfigDrift/github-config-drift'
import type { Branch } from '@/data/branches/branches-query'
import { branchesQueryOptions } from '@/data/branches/branches-query'
import { useGitHubConfigQuery } from '@/data/config/github-config-query'
import { projectConfigV2QueryOptions } from '@/data/config/project-config-query'
import { useProjectGitHubConnectionQuery } from '@/data/integrations/github-connections-query'
import { usePermissionsQueryV2 } from '@/data/permissions/permissions-query-v2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM } from '@/lib/constants'
import { useGrant } from '@/lib/grants'

const EMPTY_SUMMARY: GitHubConfigDriftSummary = {
  driftedFields: [],
  matchedFields: [],
  unmanagedFields: [],
}

type ConfigDriftMemoResult =
  | { status: 'success'; summary: GitHubConfigDriftSummary }
  | { status: 'error'; source: 'project-config' | 'config-file'; error: Error }

export function getGitBranchName(branch?: Branch): string | undefined {
  return branch?.git_branch?.trim() || (branch?.is_default ? undefined : branch?.name?.trim())
}

export function useSelectedGitHubConfigDrift() {
  const projectRef = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const projectQuery = useSelectedProjectQuery()
  const project = projectQuery.data
  const parentProjectRef = project?.parentRef ?? projectRef
  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', {
    projectRef: parentProjectRef,
  })
  const isPermissionDenied = branchesGrant.status === 'denied'
  const shouldLoad = IS_PLATFORM && Boolean(projectRef) && Boolean(project) && !isPermissionDenied
  const branchesQuery = useQuery(
    branchesQueryOptions(
      { projectRef: parentProjectRef, grant: branchesGrant.grant },
      { enabled: shouldLoad }
    )
  )
  const connectionQuery = useProjectGitHubConnectionQuery({ ref: parentProjectRef })
  const connection = connectionQuery.data
  const hasConnection = connection !== undefined
  const branches = branchesQuery.data ?? []
  const selectedBranch = branches.find((branch) => branch.project_ref === projectRef)
  const gitBranch = getGitBranchName(selectedBranch)
  const queriesEnabled =
    shouldLoad && branchesQuery.isSuccess && connectionQuery.isSuccess && hasConnection

  const projectConfigQuery = useQuery({
    ...projectConfigV2QueryOptions({ projectRef }),
    enabled: queriesEnabled,
    staleTime: 30_000,
  })
  const githubConfigQuery = useGitHubConfigQuery(
    { connectionId: connection?.id, branch: gitBranch },
    { enabled: queriesEnabled }
  )

  const { refetch: permissionsRefetch } = usePermissionsQueryV2()
  const { refetch: branchesRefetch } = branchesQuery
  const { refetch: connectionRefetch } = connectionQuery
  const { refetch: projectConfigRefetch } = projectConfigQuery
  const { refetch: githubConfigRefetch } = githubConfigQuery

  const isGrantError = branchesGrant.status === 'error'
  const refetch = useCallback(() => {
    if (isGrantError) return Promise.all([permissionsRefetch(), connectionRefetch()])
    return Promise.all([
      branchesRefetch(),
      connectionRefetch(),
      projectConfigRefetch(),
      githubConfigRefetch(),
    ])
  }, [
    isGrantError,
    permissionsRefetch,
    branchesRefetch,
    connectionRefetch,
    projectConfigRefetch,
    githubConfigRefetch,
  ])

  const configFileName = githubConfigQuery.data?.path?.split('/').pop()

  const driftResult = useMemo((): ConfigDriftMemoResult => {
    let dashboardConfig
    try {
      dashboardConfig = fromDashboardProjectConfig(projectConfigQuery.data?.attributes)
    } catch (error) {
      console.error('Failed to read project configuration:', error)
      return {
        status: 'error',
        source: 'project-config',
        error: new Error('Could not read the project configuration returned by the API.'),
      }
    }

    const result = getConfigDriftSummary({
      dashboardConfig,
      githubConfig: githubConfigQuery.data?.config,
    })
    if (result.status === 'invalid-config') {
      return {
        status: 'error',
        source: 'config-file',
        error: new Error(formatGitHubConfigDecodeMessage(result.issues, configFileName)),
      }
    }

    return { status: 'success', summary: result.summary }
  }, [projectConfigQuery.data?.attributes, githubConfigQuery.data?.config, configFileName])

  const summary = driftResult.status === 'success' ? driftResult.summary : EMPTY_SUMMARY
  const conversionError = driftResult.status === 'error' ? driftResult.error : undefined

  const branchesState = {
    isPending:
      branchesGrant.status === 'loading' ||
      (branchesGrant.status === 'granted' && branchesQuery.isPending),
    isFetching: branchesQuery.isFetching,
    isError: branchesQuery.isError || branchesGrant.status === 'error',
    error: branchesGrant.status === 'error' ? branchesGrant.error : branchesQuery.error,
  }

  const activeQueries = [
    projectQuery,
    ...(shouldLoad ? [branchesState, connectionQuery] : []),
    ...(queriesEnabled ? [projectConfigQuery, githubConfigQuery] : []),
  ]

  const isReady =
    shouldLoad && hasConnection && projectConfigQuery.isSuccess && githubConfigQuery.isSuccess
  const issueCount = summary.driftedFields.length
  const queryError = activeQueries.find((query) => query.error)?.error
  let errorSource: 'query' | 'project-config' | 'config-file' | undefined = undefined
  if (queryError) {
    errorSource = 'query'
  } else if (driftResult.status === 'error') {
    errorSource = driftResult.source
  }

  return {
    requestedGitBranch: gitBranch,
    isReady,
    isPermissionDenied,
    isPending: activeQueries.some((query) => query.isPending),
    isFetching: activeQueries.some((query) => query.isFetching),
    isError: activeQueries.some((query) => query.isError) || conversionError !== undefined,
    error: queryError ?? conversionError,
    errorSource,
    configFileName,
    hasConfigurationIssues: isReady && issueCount > 0,
    summary,
    refetch,
  }
}
