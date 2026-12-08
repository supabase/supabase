import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getAccessToken, hasConsented, useFramework, useIsLoggedIn, useIsUserLoading } from 'common'
import { post } from 'common/fetchWrappers'
import { TelemetryEvent, TelemetryGroups } from 'common/telemetry-constants'
import { buildTelemetryEventRequest } from 'common/telemetry-event'
import { useCallback } from 'react'

import { getStudioSharedTelemetryProperties } from './shared-properties'
import { organizationKeys } from '@/data/organizations/keys'
import { getOrganizations } from '@/data/organizations/organizations-query'
import { projectKeys } from '@/data/projects/keys'
import { getProjectDetail, type ProjectDetailData } from '@/data/projects/project-detail-query'
import { useOptionalOrganizationSlug, useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { useLatest } from '@/hooks/misc/useLatest'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { API_URL } from '@/lib/constants'

// Route params can hold sentinel placeholders on picker and redirect routes
// (e.g. `/project/_`, `/org/_`, `/new/_`, `/new/last-visited-org`, `/new/new-project`).
const PLACEHOLDER_PROJECT_REFS = new Set(['_'])
const PLACEHOLDER_ORG_SLUGS = new Set(['_', 'last-visited-org', 'new-project'])

type TelemetryEventRequest = NonNullable<ReturnType<typeof buildTelemetryEventRequest>>

async function attachOrgGroup(
  request: TelemetryEventRequest,
  {
    queryClient,
    projectRef,
    isLoggedIn,
    isAuthLoading,
    groupOverrides,
    skipWake,
  }: {
    queryClient: QueryClient
    projectRef?: string
    skipWake: boolean
    isLoggedIn: boolean
    isAuthLoading: boolean
    groupOverrides?: Partial<TelemetryGroups>
  }
): Promise<TelemetryEventRequest> {
  if (!projectRef || request.keepalive) return request
  if (request.body.groups?.organization) return request
  if (groupOverrides && 'organization' in groupOverrides) return request

  if (!isLoggedIn) {
    if (!isAuthLoading) return request
    const token = await getAccessToken().catch(() => undefined)
    if (!token) return request
  }

  // Don't re-trigger queries that already failed on this page (e.g. 403/404 project load).
  const projectStatus = queryClient.getQueryState(projectKeys.detail(projectRef))?.status
  const orgsStatus = queryClient.getQueryState(organizationKeys.list())?.status
  if (projectStatus === 'error' || orgsStatus === 'error') return request

  try {
    const [project, orgs] = await Promise.all([
      skipWake
        ? (queryClient.getQueryData<ProjectDetailData>(projectKeys.detail(projectRef)) ??
          getProjectDetail({ ref: projectRef, skipWake }))
        : queryClient.ensureQueryData({
            queryKey: projectKeys.detail(projectRef),
            queryFn: ({ client, signal }) =>
              getProjectDetail({ ref: projectRef }, signal, undefined, client),
            staleTime: 30_000,
          }),
      queryClient.ensureQueryData({
        queryKey: organizationKeys.list(),
        queryFn: ({ signal }) => getOrganizations({ signal }),
        staleTime: 30 * 60_000,
      }),
    ])

    const orgSlug = orgs.find((org) => org.id === project.organization_id)?.slug
    if (!orgSlug) return request

    return {
      ...request,
      body: { ...request.body, groups: { ...request.body.groups, organization: orgSlug } },
    }
  } catch {
    return request
  }
}

type EventMap = {
  [E in TelemetryEvent as E['action']]: E
}

type PropertiesForAction<A extends keyof EventMap> = EventMap[A] extends { properties: infer P }
  ? P
  : never

type HasProperties<A extends keyof EventMap> = EventMap[A] extends { properties: any }
  ? true
  : false

/**
 * Hook for type-safe telemetry event tracking with automatic project/org context injection.
 *
 * @example
 * const track = useTrack()
 * track('table_created', { method: 'sql_editor' })
 * track('help_button_clicked')
 */
export const useTrack = () => {
  const ref = useOptionalProjectRef()
  const slug = useOptionalOrganizationSlug()
  const isLoggedIn = useIsLoggedIn()
  const isAuthLoading = useIsUserLoading()
  const queryClient = useQueryClient()
  const { data: project } = useSelectedProjectQuery()
  const { data: org } = useSelectedOrganizationQuery()
  const { pathname } = useFramework()

  const urlProjectRef = ref && !PLACEHOLDER_PROJECT_REFS.has(ref) ? ref : undefined
  const urlOrgSlug = slug && !PLACEHOLDER_ORG_SLUGS.has(slug) ? slug : undefined

  const latest = useLatest({
    queryClient,
    isLoggedIn,
    isAuthLoading,
    urlProjectRef,
    projectRef: project?.ref ?? urlProjectRef,
    orgSlug: org?.slug ?? urlOrgSlug,
    pathname,
  })

  const track = useCallback(
    <A extends keyof EventMap>(
      action: A,
      ...args: HasProperties<A> extends true
        ? [properties: PropertiesForAction<A>, groupOverrides?: Partial<TelemetryGroups>]
        : [properties?: undefined, groupOverrides?: Partial<TelemetryGroups>]
    ) => {
      const {
        queryClient,
        isLoggedIn,
        isAuthLoading,
        urlProjectRef,
        projectRef,
        orgSlug,
        pathname,
      } = latest.current
      const [properties, groupOverrides] = args
      const isOtherProject =
        groupOverrides?.project !== undefined && groupOverrides.project !== projectRef

      const groups = {
        ...(projectRef && { project: projectRef }),
        ...(orgSlug && !isOtherProject && { organization: orgSlug }),
        ...groupOverrides,
      }

      const event = {
        action,
        ...(properties && { properties }),
        ...(groups && { groups }),
      } as EventMap[A]

      const sharedProperties = getStudioSharedTelemetryProperties({
        pathname,
        action,
        properties,
      })

      const request = buildTelemetryEventRequest(API_URL, event, pathname, sharedProperties)
      if (!request) return

      void attachOrgGroup(request, {
        queryClient,
        projectRef:
          groupOverrides && 'project' in groupOverrides ? groupOverrides.project : urlProjectRef,
        isLoggedIn,
        isAuthLoading,
        groupOverrides,
        skipWake: isOtherProject,
      }).then((finalRequest) => {
        if (!hasConsented()) return
        void post(finalRequest.url, finalRequest.body, {
          headers: { Version: '2' },
          keepalive: finalRequest.keepalive,
        }).catch((error) => {
          console.error('Problem sending telemetry event:', error)
        })
      })
    },
    []
  )

  return track
}
