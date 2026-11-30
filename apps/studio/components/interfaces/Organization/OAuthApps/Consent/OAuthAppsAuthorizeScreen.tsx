import { useQueries, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button, Checkbox } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { AuthorizeSuccessScreen } from './AuthorizeSuccessScreen'
import { AuthorizingAsCard } from './AuthorizingAsCard'
import { DatabaseAccessProjectIssues } from './DatabaseAccessProjectIssues'
import { NoProjectsNotice } from './NoProjectsNotice'
import { getFailedProjects, getPreselectedProjectRefs } from './OAuthAppsAuthorizeScreen.utils'
import { OrganizationSelect } from './OrganizationSelect'
import { MAX_SELECTED_PROJECTS, ProjectMultiSelect } from './ProjectMultiSelect'
import { ScopeGroupCard } from './ScopeGroupCard'
import { ScopeGroupCardWithDiff } from './ScopeGroupCardWithDiff'
import { useMemberOrganization } from './useMemberOrganization'
import { ApiAuthorizationInvalidScreen } from '@/components/interfaces/ApiAuthorization/ApiAuthorization.Invalid'
import { ApiAuthorizationLoadingScreen } from '@/components/interfaces/ApiAuthorization/ApiAuthorization.Loading'
import {
  DestinationLogo,
  InterstitialLayout,
  LogoPair,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { oauthAppsKeys } from '@/data/oauth-apps/keys'
import {
  getMockOAuthAppsAuthorizeApproveResult,
  getMockOAuthAppsAuthorizeIdentity,
  getMockOAuthAppsAuthorizeOrganizationProjects,
  getMockOAuthAppsAuthorizeRequest,
  getMockOAuthAppsPreflightValidation,
  getMockOAuthDatabaseAccessReadiness,
  getMockOAuthOrganizationProjectsPage,
} from '@/data/oauth-apps/mocks'
import {
  OAuthAppsAuthorizeApproveData,
  useOAuthAppsAuthorizeApproveMutation,
} from '@/data/oauth-apps/oauth-apps-authorize-approve-mutation'
import { useOAuthAppsAuthorizeDenyMutation } from '@/data/oauth-apps/oauth-apps-authorize-deny-mutation'
import { getOAuthAppsAuthorizeRequestQueryOptions } from '@/data/oauth-apps/oauth-apps-authorize-request-query'
import {
  oauthDatabaseAccessProjectsQueryOptions,
  type OAuthDatabaseAccessProjectsPageLoader,
} from '@/data/oauth-apps/oauth-apps-database-access-projects-query'
import { useOAuthAppsPreflightValidationQuery } from '@/data/oauth-apps/oauth-apps-preflight-validation-query'
import {
  isOAuthRoleValidationError,
  OAuthDatabaseAccessReadiness,
  OAuthScopeValidationResult,
} from '@/data/oauth-apps/types'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { useSignOut } from '@/lib/auth'
import { IS_PLATFORM } from '@/lib/constants'
import { useProfile } from '@/lib/profile'

export interface OAuthAppsAuthorizeScreenProps {
  authId?: string
  isPreview?: boolean
  checkPreviewDatabaseAccess?: typeof getMockOAuthDatabaseAccessReadiness
  loadPreviewOrganizationProjectsPage?: OAuthDatabaseAccessProjectsPageLoader
  organizationSlug?: string
  projectRef?: string
}

export const OAuthAppsAuthorizeScreen = ({
  authId,
  isPreview = false,
  checkPreviewDatabaseAccess = getMockOAuthDatabaseAccessReadiness,
  loadPreviewOrganizationProjectsPage = getMockOAuthOrganizationProjectsPage,
  organizationSlug: initialOrganizationSlug,
  projectRef,
}: OAuthAppsAuthorizeScreenProps) => {
  const signOut = useSignOut()
  const [organizationSlug, setOrganizationSlug] = useState(initialOrganizationSlug)
  const previewRequest = isPreview && authId ? getMockOAuthAppsAuthorizeRequest(authId) : undefined
  const previewIdentity =
    isPreview && authId ? getMockOAuthAppsAuthorizeIdentity(authId) : undefined
  const previewOrg =
    previewIdentity?.organizations.find((org) =>
      organizationSlug
        ? org.slug === organizationSlug
        : projectRef &&
          previewRequest?.project_scoping_mode &&
          getMockOAuthAppsAuthorizeOrganizationProjects(org.slug).some(
            ({ ref }) => ref === projectRef
          )
    ) ?? previewIdentity?.organizations[0]
  const previewProjects = useMemo(
    () => (previewOrg ? getMockOAuthAppsAuthorizeOrganizationProjects(previewOrg.slug) : []),
    [previewOrg]
  )

  const {
    data: liveRequest,
    error: requestError,
    isPending: isPendingLiveRequest,
    isError: isErrorRequest,
  } = useQuery(
    getOAuthAppsAuthorizeRequestQueryOptions({
      id: isPreview ? undefined : authId,
    })
  )

  const request = previewRequest ?? liveRequest
  const isPendingRequest = !isPreview && isPendingLiveRequest
  const databaseAccess = previewRequest?.databaseAccess
  const grantKind = request?.grant_kind
  const isProjectScopingModeEnabled = request?.project_scoping_mode === true

  const [selectedProjectRefs, setSelectedProjectRefs] = useState<string[]>([])
  const [allProjectsSelected, setAllProjectsSelected] = useState(false)
  const [approveRedirect, setApproveRedirect] = useState<OAuthAppsAuthorizeApproveData | null>(null)
  const [roleFailure, setRoleFailure] = useState<OAuthScopeValidationResult | null>(null)
  const [hasApprovedPartialGrant, setHasApprovedPartialGrant] = useState(false)

  const {
    profile,
    error: identityError,
    isLoading: isPendingIdentity,
    isError: isErrorIdentity,
  } = useProfile()

  useEffect(() => {
    if (request?.approved_organization_slug) {
      setOrganizationSlug(request.approved_organization_slug)
    }
  }, [request])

  const {
    data: liveMemberOrg,
    error: memberOrgError,
    isPending: isPendingMemberOrg,
    isError: isErrorMemberOrg,
  } = useMemberOrganization({
    // for already-approved apps that the user navigates back to after a redirect error, the approved_organization_slug takes precedence
    organizationSlug,
    projectRef,
    request: liveRequest,
    enabled: !isPreview,
  })
  const memberOrg = previewOrg ?? liveMemberOrg
  const email = previewIdentity?.email ?? profile?.primary_email
  const [search, setSearch] = useState('')

  const handleOrganizationChange = (slug: string) => {
    if (slug === memberOrg?.slug) return
    setOrganizationSlug(slug)
    setSelectedProjectRefs([])
    setAllProjectsSelected(false)
    setSearch('')
  }

  const {
    data: projectsData,
    isPending: isPendingProjects,
    isFetching: isFetchingProjects,
    isFetchingNextPage: isFetchingNextPageProjects,
    hasNextPage: hasNextPageProjects,
    fetchNextPage: fetchNextPageProjects,
  } = useOrgProjectsInfiniteQuery(
    {
      slug: memberOrg?.slug,
      search,
    },
    {
      enabled: !isPreview && !isPendingRequest && memberOrg != null,
    }
  )

  const liveProjects = useMemo(
    () => projectsData?.pages.flatMap((page) => page.projects),
    [projectsData]
  )

  const projects = isPreview
    ? previewProjects.filter(({ name }) => name.includes(search))
    : liveProjects

  const handleLoadMoreProjects = () => {
    if (
      !isPendingProjects &&
      !isFetchingProjects &&
      !isFetchingNextPageProjects &&
      hasNextPageProjects
    ) {
      fetchNextPageProjects()
    }
  }

  const {
    data: livePreflight,
    isPending: isPendingLivePreflight,
    isError: isErrorPreflight,
    error: preflightError,
  } = useOAuthAppsPreflightValidationQuery(
    {
      auth_id: authId,
      slug: memberOrg?.slug,
    },
    {
      enabled: !isPreview && !isPendingRequest && !isPendingMemberOrg && memberOrg != null,
    }
  )

  const previewPreflight = useMemo(
    () =>
      previewRequest && previewOrg
        ? getMockOAuthAppsPreflightValidation(previewOrg.slug, previewRequest.app_id)
        : undefined,
    [previewRequest, previewOrg]
  )
  const preflightData = previewPreflight ?? livePreflight
  const isPendingPreflight = !isPreview && isPendingLivePreflight

  useEffect(() => {
    if (preflightData?.validation_failure) {
      return setRoleFailure(preflightData.validation_failure)
    }
    if (isOAuthRoleValidationError(preflightError)) {
      return setRoleFailure(preflightError.validation)
    }
    setRoleFailure(null)
  }, [preflightData, preflightError])

  const initialRefs = useMemo(() => {
    if (!isProjectScopingModeEnabled) return []
    const refs = new Set<string>()
    // for already-approved apps that the user navigates back to after a redirect error, the approved_project_refs takes precedence
    if (request?.approved_project_refs) {
      request?.approved_project_refs.forEach((ref) => refs.add(ref))
      return Array.from(refs)
    }
    if (preflightData?.existing_grant?.project_refs) {
      preflightData.existing_grant.project_refs.forEach((ref) => refs.add(ref))
    }
    if (projectRef) {
      refs.add(projectRef)
    }
    return Array.from(refs)
  }, [
    isProjectScopingModeEnabled,
    preflightData?.existing_grant?.project_refs,
    projectRef,
    request?.approved_project_refs,
  ])

  const {
    data: initialProjectsData,
    isPending: isPendingInitialProjects,
    isError: isErrorInitialProjects,
    error: initialProjectsError,
  } = useOrgProjectsInfiniteQuery(
    {
      slug: memberOrg?.slug,
      refs: initialRefs,
    },
    {
      enabled: !isPreview && memberOrg != null && initialRefs.length > 0,
    }
  )

  useEffect(() => {
    if (!preflightData || !memberOrg || !request) return

    const grant = preflightData.existing_grant
    const hasAllProjectsGrant =
      grant !== null && (grant?.project_refs == null || grant?.project_refs?.length === 0)
    if (!hasAllProjectsGrant && !isPreview && initialRefs.length > 0 && !initialProjectsData) return

    if (hasAllProjectsGrant && isProjectScopingModeEnabled && !databaseAccess) {
      setAllProjectsSelected(true)
      return
    }

    // for already-approved apps that the user navigates back to after a redirect error, if there's an approved_organization_slug and no project refs
    if (
      (request.approved_organization_slug && request.approved_project_refs == null) ||
      request.approved_project_refs?.length === 0
    ) {
      setAllProjectsSelected(true)
      return
    }

    let projectRefs = projectRef != undefined ? [projectRef] : []

    if (grant?.project_refs) {
      projectRefs = grant.project_refs
    }
    if (request.approved_project_refs) {
      projectRefs = request.approved_project_refs
    }

    const refs = getPreselectedProjectRefs({
      projectRefs,
      liveProjects: isPreview
        ? previewProjects
        : (initialProjectsData?.pages.flatMap((page) => page.projects) ?? []),
    })
    if (refs.length > 0) setSelectedProjectRefs(refs.slice(0, MAX_SELECTED_PROJECTS))
  }, [
    preflightData,
    initialProjectsData,
    memberOrg,
    isProjectScopingModeEnabled,
    projectRef,
    databaseAccess,
    initialRefs.length,
    isPreview,
    previewProjects,
    request,
  ])

  const { data: selectedProjectsData } = useOrgProjectsInfiniteQuery(
    {
      slug: memberOrg?.slug,
      refs: selectedProjectRefs,
    },
    {
      enabled: !isPreview && memberOrg != null && selectedProjectRefs.length > 0,
    }
  )
  const liveSelectedProjects = useMemo(
    () =>
      selectedProjectsData?.pages
        .flatMap((page) => page.projects)
        .filter((project) => selectedProjectRefs.includes(project.ref)),
    [selectedProjectsData, selectedProjectRefs]
  )

  const selectedProjects = isPreview
    ? previewProjects.filter(({ ref }) => selectedProjectRefs.includes(ref))
    : liveSelectedProjects

  const approveMutation = useOAuthAppsAuthorizeApproveMutation({
    onSuccess: (data) => {
      setRoleFailure(null)
      setApproveRedirect(data)
    },
    onError: (error) => {
      if (isOAuthRoleValidationError(error)) {
        setRoleFailure(error.validation)
      } else {
        toast.error(`Failed to authorize access to OAuth app: ${error.message}`)
      }
    },
  })
  const denyMutation = useOAuthAppsAuthorizeDenyMutation({
    onSuccess: () => {
      if (request) {
        const url = new URL(request.redirect_uri)
        url.searchParams.append('error', 'access_denied')
        window.location.href = url.toString()
      }
    },
  })

  const isSubmitting = approveMutation.isPending || denyMutation.isPending
  const hasProjects = (projects?.length ?? 0) > 0

  // If there are no projects because of a search, we must not block users from changing their search query
  const isBlockedOnProjects =
    isProjectScopingModeEnabled &&
    (isPreview || !isPendingProjects) &&
    !hasProjects &&
    search.length === 0
  const canProceed = !isBlockedOnProjects

  const grantedProjects = selectedProjects ?? []

  const usesSelectedProjects = isProjectScopingModeEnabled && !allProjectsSelected
  const needsOrganizationProjects = Boolean(databaseAccess && !usesSelectedProjects)
  const organizationProjectsQuery = useQuery({
    ...oauthDatabaseAccessProjectsQueryOptions({
      slug: memberOrg?.slug,
      preview:
        isPreview && authId ? { authId, loadPage: loadPreviewOrganizationProjectsPage } : undefined,
    }),
    enabled: needsOrganizationProjects && memberOrg != null && (isPreview || IS_PLATFORM),
  })
  const projectsInGrant = usesSelectedProjects
    ? (selectedProjects ?? [])
    : (organizationProjectsQuery.data ?? [])
  const readinessRefs = usesSelectedProjects
    ? selectedProjectRefs
    : projectsInGrant.map(({ ref }) => ref)
  const readinessQueries = useQueries({
    queries:
      isPreview && databaseAccess && authId
        ? readinessRefs.map((ref) => ({
            queryKey: oauthAppsKeys.previewDatabaseAccess(memberOrg?.slug, authId, ref),
            queryFn: () => checkPreviewDatabaseAccess(authId, ref),
            retry: false,
          }))
        : [],
  })
  const readinessIssues: Partial<Record<string, OAuthDatabaseAccessReadiness>> = Object.fromEntries(
    readinessQueries.flatMap((query, index) =>
      query.data ? [[readinessRefs[index], query.data]] : []
    )
  )
  const isLoadingOrganizationProjects =
    needsOrganizationProjects &&
    (organizationProjectsQuery.isPending || organizationProjectsQuery.isFetching)
  const isCheckingReadiness =
    isLoadingOrganizationProjects ||
    readinessQueries.some((query) => query.isPending || query.isFetching)
  const readinessError =
    (needsOrganizationProjects && organizationProjectsQuery.error) ||
    readinessQueries.find((query) => query.isError)?.error
  const retryReadiness = () => {
    if (needsOrganizationProjects && organizationProjectsQuery.isError) {
      void organizationProjectsQuery.refetch()
    }
    readinessQueries.filter((query) => query.isError).forEach((query) => void query.refetch())
  }
  const blockedProjects = projectsInGrant.flatMap(({ ref, name }) => {
    const issues = readinessIssues[ref]?.issues
    return issues?.length ? [{ ref, name, issues }] : []
  })
  const sslProjects = projectsInGrant.filter(({ ref }) => readinessIssues[ref]?.enables_ssl)
  const hasBlockedProjects = readinessRefs.some((ref) => readinessIssues[ref]?.issues.length)

  const unavailableRefs = getFailedProjects(roleFailure).map((project) => project.ref)
  const flaggedRefs = unavailableRefs.filter((ref) => selectedProjectRefs.includes(ref))

  const hasRoleFailure =
    roleFailure != null && ['projects', 'all_projects'].includes(roleFailure.scope_target)
  const hasFlaggedRefs = flaggedRefs.length > 0
  const primaryActionLabel =
    hasRoleFailure && !request?.allow_partial_grants && hasFlaggedRefs
      ? `Deselect ${flaggedRefs.length} ${flaggedRefs.length === 1 ? 'project' : 'projects'}`
      : `Authorize ${request?.name}`
  const primaryActionVariant =
    (hasRoleFailure && !request?.allow_partial_grants && hasFlaggedRefs) || isSubmitting
      ? 'default'
      : 'primary'

  const hasNoSelection = usesSelectedProjects && selectedProjectRefs.length === 0

  if (!authId) {
    return <ApiAuthorizationInvalidScreen missingParameters={['auth_id']} />
  }

  if (isPendingRequest) {
    return <ApiAuthorizationLoadingScreen />
  }

  if (isErrorRequest) {
    return (
      <InterstitialLayout
        title="Application authorization"
        description="An application wants to access your Supabase account."
      >
        <div className="flex flex-col gap-6 px-6 pb-6">
          <AlertError subject="An error occurred while loading your data" error={requestError} />
        </div>
      </InterstitialLayout>
    )
  }
  if (!request) return <ApiAuthorizationLoadingScreen />

  if (!isPreview && (isErrorIdentity || (!isPendingIdentity && profile == null))) {
    return (
      <InterstitialLayout
        logo={<DestinationLogo name={request.name} />}
        title={`Authorize ${request.name}`}
        description="This application wants to access your Supabase account."
      >
        <div className="flex flex-col gap-6 px-6 pb-6">
          <AlertError subject="An error occurred while loading your data" error={identityError} />
        </div>
      </InterstitialLayout>
    )
  }

  if (isErrorPreflight && !isOAuthRoleValidationError(preflightError)) {
    return (
      <InterstitialLayout
        logo={<DestinationLogo name={request.name} />}
        title={`Authorize ${request.name}`}
        description="This application wants to access your Supabase account."
      >
        <div className="flex flex-col gap-6 px-6 pb-6">
          <AlertError subject="An error occurred while loading your data" error={preflightError} />
        </div>
      </InterstitialLayout>
    )
  }

  if (!isPreview && isErrorMemberOrg) {
    return (
      <InterstitialLayout
        logo={<DestinationLogo name={request.name} />}
        title={`Authorize ${request.name}`}
        description="This application wants to access your Supabase account."
      >
        <div className="flex flex-col gap-6 px-6 pb-6">
          <AlertError
            error={memberOrgError}
            subject="We couldn't find the organization for this application authorization"
          />
        </div>
      </InterstitialLayout>
    )
  }

  if (isErrorInitialProjects && isProjectScopingModeEnabled) {
    return (
      <InterstitialLayout
        logo={<DestinationLogo name={request.name} />}
        title={`Authorize ${request.name}`}
        description="This application wants to access your Supabase account."
      >
        <div className="flex flex-col gap-6 px-6 pb-6">
          <AlertError
            error={initialProjectsError}
            subject="Failed to load projects for this authorization"
          />
        </div>
      </InterstitialLayout>
    )
  }

  if (
    isPendingRequest ||
    isPendingPreflight ||
    !memberOrg ||
    !email ||
    (!isPreview && isPendingInitialProjects && initialRefs.length > 0)
  ) {
    return <ApiAuthorizationLoadingScreen />
  }

  if (approveRedirect) {
    return (
      <InterstitialLayout
        logo={<DestinationLogo name={request.name} />}
        title={`${request.name} is connected`}
        titleClassName="text-2xl"
        description={`You can return to ${request.name} to continue`}
      >
        <AuthorizeSuccessScreen
          appName={request.name}
          grant={{
            email: email,
            organization_slug: memberOrg.slug,
            project_refs: usesSelectedProjects ? selectedProjectRefs : null,
            projects: grantedProjects,
            scopes: request.scopes,
          }}
          onReturn={() => {
            window.location.href = approveRedirect.url
          }}
        />
      </InterstitialLayout>
    )
  }

  const handleSignOut = async () => {
    await signOut()
    window.location.reload()
  }

  const handleDeselectFlagged = () =>
    setSelectedProjectRefs((refs) => refs.filter((ref) => !flaggedRefs.includes(ref)))

  const needsOrganizationRole =
    !usesSelectedProjects &&
    !request.allow_partial_grants &&
    roleFailure?.scope_target === 'all_projects'

  const preflightRoleError =
    isOAuthRoleValidationError(preflightError) &&
    (!usesSelectedProjects || preflightError.validation.scope_target !== 'projects')
      ? preflightError
      : null
  const cannotGrantRequestedAccess =
    needsOrganizationRole || (preflightRoleError != null && !hasApprovedPartialGrant)
  const cannotSubmit =
    hasNoSelection ||
    isBlockedOnProjects ||
    cannotGrantRequestedAccess ||
    (hasRoleFailure && request.allow_partial_grants && !hasApprovedPartialGrant) ||
    hasBlockedProjects ||
    isCheckingReadiness ||
    Boolean(readinessError)

  const handleApprove = () => {
    if (cannotSubmit || isPendingPreflight) return
    const partial = request.allow_partial_grants && hasApprovedPartialGrant ? true : undefined
    const approveBody = usesSelectedProjects
      ? { project_refs: selectedProjectRefs, partial }
      : { partial }
    if (isPreview) {
      try {
        setApproveRedirect(
          getMockOAuthAppsAuthorizeApproveResult(authId, {
            slug: memberOrg.slug,
            projectRefs: approveBody.project_refs,
          })
        )
        setRoleFailure(null)
      } catch (error) {
        if (isOAuthRoleValidationError(error)) setRoleFailure(error.validation)
        else throw error
      }
      return
    }
    approveMutation.mutate({ auth_id: authId, slug: memberOrg.slug, body: approveBody })
  }

  const redirectUri = request.redirect_uri
  const handleDeny = () => {
    if (isPreview) {
      window.location.href = redirectUri
      return
    }
    denyMutation.mutate({ auth_id: authId, slug: memberOrg.slug })
  }

  const footerMessage = isSubmitting
    ? "Don't close this window."
    : canProceed
      ? null
      : `Cancelling will redirect you to ${request.redirect_uri} with access denied.`

  return (
    <InterstitialLayout
      logo={<LogoPair left={<DestinationLogo name={request.name} />} right={<SupabaseLogo />} />}
      title={`Authorize ${request.name}`}
      description={
        preflightData?.existing_grant ? (
          <>
            You authorized this app on{' '}
            <span className="inline-block whitespace-nowrap">
              <TimestampInfo
                className="text-sm inline-block"
                utcTimestamp={preflightData.existing_grant.approved_at}
                labelFormat="D MMM YYYY"
              />
              .
            </span>{' '}
            It’s now requesting different permissions.
          </>
        ) : (
          'This application wants to access your Supabase account.'
        )
      }
    >
      <div className="flex flex-col gap-6 px-6 pb-6">
        {roleFailure && ['projects', 'all_projects'].includes(roleFailure.scope_target) ? (
          request.allow_partial_grants ? (
            <Admonition
              type="warning"
              title="Some features might not work"
              description={
                <div className="flex flex-col gap-2">
                  <div>
                    Your role can't grant everything {request.name} asked for. It will get the
                    access you have, tools that need more will be unavailable.
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="allow_partial_grants"
                      checked={hasApprovedPartialGrant}
                      onCheckedChange={(value) => setHasApprovedPartialGrant(value === true)}
                    />
                    <label
                      htmlFor="allow_partial_grants"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      I understand
                    </label>
                  </div>
                </div>
              }
            />
          ) : flaggedRefs.length ? (
            <Admonition
              type="warning"
              title={
                flaggedRefs.length === 1
                  ? "Couldn't authorize 1 project"
                  : `Couldn't authorize ${flaggedRefs.length} projects`
              }
              description={
                <span>
                  {request.name} needs write access but your role is read-only on the projects
                  highlighted. Deselect them to continue.
                </span>
              }
            />
          ) : null
        ) : null}

        <fieldset disabled={isSubmitting} className="contents">
          <AuthorizingAsCard
            email={email}
            onSignOut={handleSignOut}
            request={request}
            organizationName={isPreview ? memberOrg.name : undefined}
          />
          {!isPreview && liveMemberOrg && (
            <OrganizationSelect
              organization={liveMemberOrg}
              onOrganizationChange={handleOrganizationChange}
            />
          )}
          {isBlockedOnProjects && (
            <NoProjectsNotice appName={request.name} organizationName={memberOrg.name} />
          )}

          {canProceed &&
            (isProjectScopingModeEnabled ||
              isCheckingReadiness ||
              Boolean(readinessError) ||
              blockedProjects.length > 0 ||
              (!cannotGrantRequestedAccess && sslProjects.length > 0)) && (
              <div className="flex flex-col gap-2">
                {canProceed && isProjectScopingModeEnabled && (
                  <div className="flex flex-col gap-2">
                    <ProjectMultiSelect
                      onChange={setSelectedProjectRefs}
                      maxSelected={MAX_SELECTED_PROJECTS}
                      error={
                        hasNoSelection
                          ? 'Must select at least one project to authorize.'
                          : undefined
                      }
                      flaggedRefs={flaggedRefs}
                      unavailableRefs={getFailedProjects(roleFailure).map((project) => project.ref)}
                      readinessIssues={readinessIssues}
                      allProjectsSelected={allProjectsSelected}
                      onAllProjectsChange={databaseAccess ? undefined : setAllProjectsSelected}
                      onSearchChange={setSearch}
                      projects={projects ?? []}
                      selectedProjects={selectedProjects ?? []}
                      selectedProjectRefs={selectedProjectRefs}
                      onLoadMore={handleLoadMoreProjects}
                    />
                  </div>
                )}

                {isCheckingReadiness && (
                  <p role="status" className="text-xs text-foreground-light">
                    Checking database access...
                  </p>
                )}
                {readinessError && (
                  <AlertError
                    subject="Failed to check database access"
                    error={readinessError}
                    additionalActions={
                      <Button size="tiny" type="button" onClick={retryReadiness}>
                        Retry checks
                      </Button>
                    }
                  />
                )}

                {canProceed && blockedProjects.length > 0 && (
                  <DatabaseAccessProjectIssues
                    projects={blockedProjects}
                    onRemove={
                      usesSelectedProjects
                        ? (ref) =>
                            setSelectedProjectRefs((refs) =>
                              refs.filter((selected) => selected !== ref)
                            )
                        : undefined
                    }
                  />
                )}

                {canProceed && !cannotGrantRequestedAccess && sslProjects.length > 0 && (
                  <Admonition
                    type="note"
                    title="SSL enforcement will be enabled"
                    description="Any non-SSL connections will close. These clients will need to use SSL to reconnect."
                  >
                    <div
                      role="list"
                      aria-label="Projects that will require SSL"
                      className="mt-2 divide-y text-xs"
                    >
                      {sslProjects.map(({ ref, name }) => (
                        <div key={ref} role="listitem" className="py-2 font-medium text-foreground">
                          {name}
                        </div>
                      ))}
                    </div>
                  </Admonition>
                )}
              </div>
            )}

          {canProceed && !cannotGrantRequestedAccess && (
            <>
              <section className="flex flex-col gap-3">
                <div className="space-y-1">
                  <h2 className="text-sm font-medium text-foreground">Permissions requested</h2>
                  {grantKind === 'member_bound' && (
                    <p className="text-xs text-foreground-lighter">
                      The app can only use the permissions listed below, and only where your role
                      allows them.
                    </p>
                  )}
                </div>
                {preflightData?.existing_grant?.approved_scopes != null ? (
                  <ScopeGroupCardWithDiff
                    scopes={request.scopes ?? []}
                    previousScopes={preflightData.existing_grant.approved_scopes}
                    databaseAccess={databaseAccess?.mode}
                    previousDatabaseAccess={previewPreflight?.existing_grant?.databaseAccessMode}
                  />
                ) : request.scopes != null || databaseAccess ? (
                  <ScopeGroupCard
                    scopes={request.scopes ?? []}
                    databaseAccess={databaseAccess?.mode}
                  />
                ) : null}
                {(databaseAccess || request.scopes?.includes('database:write')) && (
                  <Admonition
                    type="warning"
                    title="Database permissions"
                    description={
                      <div className="space-y-1">
                        <p>These permissions allow this app to:</p>
                        <ul className="list-disc space-y-1 pl-4">
                          {databaseAccess && (
                            <li>Read rows that your access rules normally hide</li>
                          )}
                          {databaseAccess?.mode === 'write' && (
                            <li>Change data and database structure</li>
                          )}
                          {request.scopes?.includes('database:write') && (
                            <li>Run SQL as postgres and reset the database password</li>
                          )}
                        </ul>
                      </div>
                    }
                  />
                )}
              </section>
            </>
          )}
        </fieldset>

        {cannotGrantRequestedAccess && (
          <Admonition
            type="warning"
            title="You don’t have permission to authorize this application"
            description={
              preflightRoleError?.message ??
              `Your role in “${memberOrg.name}” can’t grant the requested access. Ask an admin or switch organizations.`
            }
          />
        )}

        <div className="flex flex-col gap-2">
          <ButtonTooltip
            block
            tooltip={{
              content: {
                side: 'top',
                text: hasBlockedProjects
                  ? usesSelectedProjects
                    ? 'Fix or remove the projects listed above.'
                    : 'Fix the projects listed above.'
                  : undefined,
              },
            }}
            variant={primaryActionVariant}
            loading={isSubmitting || isPendingPreflight}
            disabled={cannotSubmit}
            aria-label={primaryActionLabel}
            onClick={
              hasRoleFailure && !request.allow_partial_grants && hasFlaggedRefs
                ? handleDeselectFlagged
                : handleApprove
            }
          >
            {isSubmitting ? 'Authorizing...' : primaryActionLabel}
          </ButtonTooltip>

          {!isSubmitting && (
            <Button variant="text" block onClick={handleDeny}>
              Cancel
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t pt-6 text-center text-xs text-foreground-lighter">
          {footerMessage ? (
            <p>{footerMessage}</p>
          ) : (
            <p>
              Authorizing will redirect you to{' '}
              <span className="text-foreground">{request.redirect_uri}</span>
            </p>
          )}
        </div>
      </div>
    </InterstitialLayout>
  )
}
