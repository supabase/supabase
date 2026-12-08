import { zodResolver } from '@hookform/resolvers/zod'
import { acceptUntrustedSql, joinSqlFragments, untrustedSql } from '@supabase/pg-meta'
import { Link, useNavigate } from '@tanstack/react-router'
import { useFeatureFlags, useFlag, useParams } from 'common'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useFormState } from 'react-hook-form'
import { type CloudProvider } from 'shared-data'
import { toast } from 'sonner'
import { Button, cn, Form, useWatch } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'
import { z } from 'zod'

import { AdvancedConfiguration } from './AdvancedConfiguration'
import { ComputeSizeSelector } from './ComputeSizeSelector'
import { DatabasePasswordInput, updatePasswordStrength } from './DatabasePasswordInput'
import { DataSeeding } from './DataSeeding'
import { DisabledWarningDueToIncident } from './DisabledWarningDueToIncident'
import { FreeProjectLimitWarning } from './FreeProjectLimitWarning'
import { HighAvailabilityInput } from './HighAvailabilityInput'
import { InternalOnlyConfiguration } from './InternalOnlyConfiguration'
import { OrganizationSelector } from './OrganizationSelector'
import {
  HIGH_AVAILABILITY_POSTGRES_ENGINE,
  HIGH_AVAILABILITY_RELEASE_CHANNEL,
  sizes,
} from './ProjectCreation.constants'
import { FormSchema } from './ProjectCreation.schema'
import {
  AUTO_REGION_VALUE,
  canOverrideKubernetesCluster,
  getAvailableRegions,
  getFreeTierGeneralRegionExperimentVariant,
  getHighAvailabilityRegionCode,
  getRegionSelectionType,
  instanceLabel,
  monthlyInstancePrice,
  resolveDefaultDbRegion,
  resolvePostgresVersion,
  smartRegionToExactRegion,
} from './ProjectCreation.utils'
import { ProjectCreationFooter } from './ProjectCreationFooter'
import { ProjectNameInput } from './ProjectNameInput'
import { RegionSelector } from './RegionSelector'
import { getRegionRestrictionMessage } from './RegionSelector.utils'
import { SecurityOptions } from './SecurityOptions'
import { useOrgSparkProjectCount } from './useOrgSparkProjectCount'
import { useRegionRestriction } from './useRegionRestriction'
import { AUTO_ENABLE_RLS_EVENT_TRIGGER_SQL } from '@/components/interfaces/Database/Triggers/EventTriggersList/EventTriggers.constants'
import {
  GitHubRepositoryField,
  useGitHubRepositoryOptions,
} from '@/components/interfaces/Settings/Integrations/GithubIntegration/GitHubRepositoryField'
import { InlineLink } from '@/components/ui/InlineLink'
import Panel from '@/components/ui/Panel'
import { useAvailableOrioleImageVersion } from '@/data/config/project-creation-postgres-versions-query'
import { useOverdueInvoicesQuery } from '@/data/invoices/invoices-overdue-query'
import { useDefaultRegionQuery } from '@/data/misc/get-default-region-query'
import { useAuthorizedAppsQuery } from '@/data/oauth/authorized-apps-query'
import { useFreeProjectLimitCheckQuery } from '@/data/organizations/free-project-limit-check-query'
import { useOrganizationAvailableRegionsQuery } from '@/data/organizations/organization-available-regions-query'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import { DesiredInstanceSize } from '@/data/projects/new-project.constants'
import {
  OrgProject,
  useOrgProjectsInfiniteQuery,
} from '@/data/projects/org-projects-infinite-query'
import {
  ProjectCreateVariables,
  useProjectCreateMutation,
} from '@/data/projects/project-create-mutation'
import { useCustomContent } from '@/hooks/custom-content/useCustomContent'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import {
  isInDataApiRevokeTreatment,
  useDataApiRevokeOnCreateDefaultEnabled,
} from '@/hooks/misc/useDataApiRevokeOnCreateDefault'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useIsV3AdvancedDeploymentEnabled } from '@/hooks/misc/useIsV3AdvancedDeploymentEnabled'
import { useLastVisitedOrganization } from '@/hooks/misc/useLastVisitedOrganization'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedOrganizationCreatedAtQuery } from '@/hooks/misc/useSelectedOrganizationCreatedAt'
import { usePHFlag } from '@/hooks/ui/useFlag'
import { DOCS_URL, PROJECT_STATUS, PROVIDERS, useDefaultProvider } from '@/lib/constants'
import { getInitialMigrationSQLFromGitHubRepo } from '@/lib/integration-utils'
import { useProfile } from '@/lib/profile'
import { generateStrongPassword } from '@/lib/project'
import {
  getSparkProjectCost,
  SPARK_FREE_PROJECTS,
  SPARK_SIZE,
} from '@/lib/project-types/project-types'
import { trimSafeSqlFragment } from '@/lib/sql'
import { classifyApiError, classifyValidationError } from '@/lib/telemetry/funnel-errors'
import { useTrack } from '@/lib/telemetry/track'
import { useTrackFunnelError } from '@/lib/telemetry/use-track-funnel-error'
import { markAsSpark } from '@/state/spark-projects-mock'

const sizesWithNoCostConfirmationRequired: DesiredInstanceSize[] = ['micro', 'small']

interface ProjectCreationFormProps {
  isVercelIntegrationFlow?: boolean
  onCreateSuccess?: (ref: string) => void
  /** PROTOTYPE: starts on shared compute (Spark), the smallest size, instead of an instance */
  defaultToSharedCompute?: boolean
}

/**
 * [Joshen] JFYI am only adding the `isVercelIntegrationFlow` flag to keep the existing
 * behaviour for project creation via Vercel integration as similar to keep current state
 * for now, what it controls if `true`:
 * - Disables organization selection
 * - Hides the following:
 *  - "Internal configuration" section
 *  - "GitHub repository" field
 *  - "Free project info" at the bottom
 * - Cancel closes the popup window instead of navigating into Studio
 * - Shows the following:
 *  - "Data seeding" section
 * - When embedded in the Vercel interstitial, flattens Panel chrome so the shared
 *   form fields sit inside InterstitialLayout without a nested card
 * Eventually we could looking into reducing the differences more, e.g having data seeding
 * for both ways, and showing GitHub repository field for Vercel integration
 */
export const ProjectCreationForm = ({
  isVercelIntegrationFlow = false,
  onCreateSuccess,
  defaultToSharedCompute = false,
}: ProjectCreationFormProps) => {
  const track = useTrack()
  const navigate = useNavigate()
  const { profile } = useProfile()
  const { slug, projectName, externalId } = useParams()
  const trackFunnelError = useTrackFunnelError()
  const defaultProviderFromHook = useDefaultProvider()
  const { infraCloudProviders: validCloudProviders } = useCustomContent(['infra:cloud_providers'])
  // On staging, ~50% of new projects default to v3 (AWS_K8S). Rolled once per mount; the
  // internal-only "Cloud provider" selector can still override it.
  const [defaultProvider] = useState<CloudProvider>(() => {
    const canDefaultToV3 =
      process.env.NEXT_PUBLIC_ENVIRONMENT === 'staging' &&
      (validCloudProviders?.includes('AWS_K8S') ?? true)
    return canDefaultToV3 && Math.random() < 0.5 ? 'AWS_K8S' : PROVIDERS[defaultProviderFromHook].id
  })

  const surface = isVercelIntegrationFlow ? 'vercel' : 'main'

  const { data: currentOrg } = useSelectedOrganizationQuery()
  const hasSelectedOrganization = currentOrg !== undefined
  const isFreePlan = currentOrg?.plan?.id === 'free'
  const canChooseInstanceSize = !isFreePlan
  // PROTOTYPE: the Vercel flow keeps today's sizes, without the smallest Spark size
  const canChooseSharedCompute = !isVercelIntegrationFlow

  const { lastVisitedOrganization } = useLastVisitedOrganization()
  const { can: isAdmin } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.ORGANIZATION.PROJECTS_CREATE)
  const { can: canCreateGitHubConnection } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.CONFIG_WRITE
  )
  const showAdvancedConfig = useIsFeatureEnabled('project_creation:show_advanced_config')
  const { hasAccess: hasAccessToGitHubIntegration } = useCheckEntitlements(
    'integrations.github_connections'
  )

  const { hasLoaded: flagsLoaded, isConfigCatStale } = useFeatureFlags()
  const projectCreationDisabled = useFlag('disableProjectCreationAndUpdate')
  const internalOnlyConfigurationEnabled = useFlag('newProjectInternalOnlyConfiguration')
  const isV3AdvancedDeploymentEnabled = useIsV3AdvancedDeploymentEnabled(slug)
  const showInternalOnlyConfiguration =
    (internalOnlyConfigurationEnabled || isV3AdvancedDeploymentEnabled) && !isVercelIntegrationFlow
  const { getRegionRestriction } = useRegionRestriction()

  // Read the raw flag for telemetry — coerce-undefined-to-false would record false for
  // users whose flags haven't loaded yet. The raw value preserves undefined (omitted from
  // PostHog) so we only record an actual value (boolean true/false, or a variant string
  // like 'test'/'control' post-multivariate migration) once the flag has resolved.
  const dataApiRevokeOnCreateDefaultFlag = usePHFlag<boolean | string>(
    'dataApiRevokeOnCreateDefault'
  )
  const isDataApiRevokeOnCreateDefault = useDataApiRevokeOnCreateDefaultEnabled()

  const isNotOnHigherPlan = !['team', 'enterprise', 'platform'].includes(currentOrg?.plan.id ?? '')

  const [allProjects, setAllProjects] = useState<OrgProject[] | undefined>(undefined)
  const [isComputeCostsConfirmationModalVisible, setIsComputeCostsConfirmationModalVisible] =
    useState(false)
  const [projectCreationError, setProjectCreationError] = useState<string>()

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onChange',
    defaultValues: {
      organization: slug,
      projectName: projectName || '',
      highAvailability: false,
      postgresVersion: '',
      instanceType: '',
      kubernetesClusterId: '',
      kubernetesClusterForce: false,
      cloudProvider: defaultProvider,
      dbPass: '',
      dbPassStrength: 0,
      dbPassStrengthMessage: '',
      dbRegion: '',
      githubRepositoryId: '',
      githubInstallationId: undefined,
      githubRepositoryName: '',
      instanceSize: canChooseInstanceSize ? sizes[0] : undefined,
      isSharedCompute: canChooseSharedCompute && defaultToSharedCompute,
      dataApi: true,
      dataApiDefaultPrivileges: !isDataApiRevokeOnCreateDefault,
      enableRlsEventTrigger: false,
      postgresVersionSelection: '',
      useOrioleDb: false,
      shouldRunMigrations: true,
    },
  })
  const { getFieldState, resetField, setError, setValue } = form
  const {
    instanceSize: watchedInstanceSize,
    isSharedCompute = false,
    cloudProvider,
    dbRegion,
    githubRepositoryName,
    organization,
    projectName: watchedProjectName,
    highAvailability,
    kubernetesClusterId: watchedKubernetesClusterId,
    kubernetesClusterForce: watchedKubernetesClusterForce,
  } = useWatch({ control: form.control })
  const { dirtyFields } = useFormState(form)
  const isDbRegionDirty = dirtyFields.dbRegion
  const smartRegionEnabled = cloudProvider !== 'AWS_NIMBUS'
  const highAvailabilityRegionCode = getHighAvailabilityRegionCode()

  const { isPending: isPendingOrganizationCreatedAt } = useSelectedOrganizationCreatedAtQuery()
  const isResolvingFreeTierGeneralRegionExperiment =
    isFreePlan &&
    smartRegionEnabled &&
    (!flagsLoaded || isPendingOrganizationCreatedAt || isConfigCatStale === true)
  const freeTierGeneralRegionEnrollment = useFlag('freeTierGeneralRegionEnrollment')
  const freeTierGeneralRegionSelection = useFlag('freeTierGeneralRegionSelection')
  const freeTierGeneralRegionExperimentVariant = getFreeTierGeneralRegionExperimentVariant({
    isFreePlan,
    smartRegionEnabled,
    enrollmentFlag: freeTierGeneralRegionEnrollment,
    selectionFlag: freeTierGeneralRegionSelection,
  })

  // Read dirty state during render rather than depending on form.formState in the
  // effect — form.formState is a Proxy that gets a new reference every render, which
  // would re-fire this effect after each setValue and trigger an infinite loop.
  const isDataApiDefaultPrivilegesDirty = getFieldState(
    'dataApiDefaultPrivileges',
    form.formState
  ).isDirty

  // [Charis] Since the form is updated in a useEffect, there is an edge case
  // when switching from free to paid, where canChooseInstanceSize is true for
  // an in-between render, but watchedInstanceSize is still undefined from the
  // form state carried over from the free plan. To avoid this, we set a
  // default instance size in this case.
  const instanceSize = canChooseInstanceSize ? (watchedInstanceSize ?? sizes[0]) : undefined
  const { data: membersExceededLimit = [], isLoading: isLoadingFreeProjectLimit } =
    useFreeProjectLimitCheckQuery({ slug }, { enabled: isFreePlan })
  const hasMembersExceedingFreeTierLimit = membersExceededLimit.length > 0
  const freePlanWithExceedingLimits = isFreePlan && hasMembersExceedingFreeTierLimit

  const { data: organizations = [], isSuccess: isOrganizationsSuccess } = useOrganizationsQuery()
  const isEmptyOrganizations = isOrganizationsSuccess && organizations.length <= 0

  const { data: approvedOAuthApps = [] } = useAuthorizedAppsQuery(
    { slug },
    { enabled: !isFreePlan && slug !== '_' }
  )
  const hasOAuthApps = approvedOAuthApps.length > 0

  const { data: allOverdueInvoices = [] } = useOverdueInvoicesQuery({
    enabled: isNotOnHigherPlan,
  })
  const overdueInvoices = allOverdueInvoices.filter((x) => x.organization_id === currentOrg?.id)
  const hasOutstandingInvoices = isNotOnHigherPlan && overdueInvoices.length > 0

  const { data: orgProjectsFromApi } = useOrgProjectsInfiniteQuery({ slug: currentOrg?.slug })
  const allOrgProjects = useMemo(
    () => orgProjectsFromApi?.pages.flatMap((page) => page.projects),
    [orgProjectsFromApi?.pages]
  )
  const organizationProjects =
    allProjects?.filter((project) => project.status !== PROJECT_STATUS.INACTIVE) ?? []
  const availableComputeCredits = organizationProjects.length === 0 ? 10 : 0
  const additionalMonthlySpend = isFreePlan
    ? 0
    : monthlyInstancePrice(instanceSize) - availableComputeCredits

  const selectedCloudProvider = cloudProvider as CloudProvider
  const { data: autoDefaultRegion, error: defaultRegionError } = useDefaultRegionQuery(
    {
      cloudProvider: selectedCloudProvider,
    },
    {
      enabled: flagsLoaded && !smartRegionEnabled,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchInterval: false,
      refetchOnReconnect: false,
      retry: false,
    }
  )

  const {
    data: availableRegionsData,
    error: availableRegionsError,
    isFetching: isFetchingAvailableRegions,
  } = useOrganizationAvailableRegionsQuery(
    {
      slug: slug,
      cloudProvider: PROVIDERS[cloudProvider as CloudProvider].id,
      desiredInstanceSize: instanceSize as DesiredInstanceSize,
      highAvailability,
    },
    {
      enabled: flagsLoaded && smartRegionEnabled && hasSelectedOrganization,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchInterval: false,
      refetchOnReconnect: false,
    }
  )

  const highAvailabilityRegion =
    highAvailability && highAvailabilityRegionCode !== undefined
      ? availableRegionsData?.all.specific.find(
          (region) => region.code === highAvailabilityRegionCode
        )
      : undefined
  const recommendedSmartRegion = smartRegionEnabled
    ? availableRegionsData?.recommendations.smartGroup?.name
    : ''

  const firstAvailableSmartRegion = highAvailability
    ? undefined
    : availableRegionsData?.all.smartGroup[0]?.name
  const isAutoRegionAvailable =
    smartRegionEnabled && !highAvailability && availableRegionsData?.all.auto !== undefined

  const fixedDefaultRegion = PROVIDERS[selectedCloudProvider].default_region.displayName
  const regionError = smartRegionEnabled ? availableRegionsError : defaultRegionError
  const defaultRegion = resolveDefaultDbRegion({
    cloudProvider: selectedCloudProvider,
    isHighAvailabilityRestricted:
      highAvailability === true && highAvailabilityRegionCode !== undefined,
    highAvailabilityRegionName: highAvailabilityRegion?.name,
    isSmartRegionEnabled: smartRegionEnabled,
    isAutoRegionAvailable,
    recommendedSmartRegion,
    firstAvailableSmartRegion,
    autoDefaultRegion,
    fixedDefaultRegion,
  })

  const canCreateProject = isAdmin && !freePlanWithExceedingLimits && !hasOutstandingInvoices
  const hasAvailableRegions =
    !smartRegionEnabled || (availableRegionsData !== undefined && !availableRegionsError)
  const canSubmitProject = canCreateProject && hasAvailableRegions
  const canConfigureGitHubOnCreate =
    canCreateProject && hasAccessToGitHubIntegration && canCreateGitHubConnection

  const dbRegionExact = smartRegionToExactRegion(dbRegion ?? '')

  const availableOrioleVersion = useAvailableOrioleImageVersion(
    {
      cloudProvider: cloudProvider as CloudProvider,
      dbRegion: smartRegionEnabled ? dbRegionExact : (dbRegion ?? ''),
      organizationSlug: organization,
      highAvailability,
    },
    { enabled: currentOrg !== null }
  )

  const userPrimaryEmail = profile?.primary_email?.toLowerCase()
  const isUserAtFreeProjectLimit = userPrimaryEmail
    ? membersExceededLimit.some(
        (member) => member.primary_email?.toLowerCase() === userPrimaryEmail
      )
    : false
  const shouldShowFreeProjectInfo =
    !!currentOrg && !isFreePlan && !isUserAtFreeProjectLimit && !isVercelIntegrationFlow
  const {
    gitHubAuthorization,
    githubRepos,
    hasPartialResponseDueToSSO,
    isLoading: isLoadingRepositoryOptions,
    refetch: refetchRepositoryOptions,
  } = useGitHubRepositoryOptions()

  const {
    mutate: createProject,
    isPending: isCreatingNewProject,
    isSuccess: isSuccessNewProject,
  } = useProjectCreateMutation({
    onSuccess: (res) => {
      setProjectCreationError(undefined)
      const regionSelectionType = smartRegionEnabled
        ? getRegionSelectionType({
            dbRegion: form.getValues('dbRegion'),
            availableRegions: availableRegionsData?.all,
          })
        : undefined
      track(
        'project_creation_simple_version_submitted',
        {
          surface,
          instanceSize: form.getValues('instanceSize'),
          enableRlsEventTrigger: form.getValues('enableRlsEventTrigger'),
          dataApiEnabled: form.getValues('dataApi'),
          dataApiDefaultPrivilegesGranted: form.getValues('dataApiDefaultPrivileges'),
          useOrioleDb: form.getValues('useOrioleDb'),
          ...(dataApiRevokeOnCreateDefaultFlag !== undefined && {
            dataApiRevokeOnCreateDefaultEnabled: dataApiRevokeOnCreateDefaultFlag,
          }),
          ...(freeTierGeneralRegionExperimentVariant !== undefined && {
            freeTierGeneralRegionExperiment: freeTierGeneralRegionExperimentVariant,
          }),
          ...(regionSelectionType !== undefined && { regionSelectionType }),
          regionCode: res.region,
        },
        {
          project: res.ref,
          organization: res.organization_slug,
        }
      )
      if (isSharedCompute) markAsSpark(res.ref)
      onCreateSuccess?.(res.ref)
      if (surface === 'main') navigate({ to: '/project/$ref', params: { ref: res.ref } })
    },
    onError: (error) => {
      if (isVercelIntegrationFlow) {
        setProjectCreationError(`Failed to create new project: ${error.message}`)
        trackFunnelError('project_creation', classifyApiError('project_creation', error), 'form')
        return
      }
      const toastId = toast.error(`Failed to create new project: ${error.message}`)
      trackFunnelError(
        'project_creation',
        classifyApiError('project_creation', error),
        'toast',
        toastId
      )
    },
  })

  const onSubmitWithComputeCostsConfirmation = async (values: z.infer<typeof FormSchema>) => {
    const launchingLargerInstance =
      values.instanceSize &&
      !sizesWithNoCostConfirmationRequired.includes(values.instanceSize as DesiredInstanceSize)

    // High availability projects are free during Alpha, so the forced large compute
    // doesn't incur the usual compute costs.
    const requiresCostConfirmation =
      !values.isSharedCompute &&
      !values.highAvailability &&
      additionalMonthlySpend > 0 &&
      (hasOAuthApps || launchingLargerInstance)

    if (requiresCostConfirmation) {
      track('project_creation_simple_version_confirm_modal_opened', {
        instanceSize: values.instanceSize,
      })
      setIsComputeCostsConfirmationModalVisible(true)
    } else {
      await onSubmit(values)
    }
  }

  const onSubmit = async (values: z.infer<typeof FormSchema>) => {
    if (!currentOrg) return console.error('Unable to retrieve current organization')
    setProjectCreationError(undefined)

    const {
      cloudProvider,
      projectName,
      highAvailability,
      dbPass,
      dbRegion,
      postgresVersion,
      instanceType,
      kubernetesClusterId,
      kubernetesClusterForce,
      instanceSize,
      dataApi,
      dataApiDefaultPrivileges,
      enableRlsEventTrigger,
      postgresVersionSelection,
      useOrioleDb,
      githubInstallationId,
      githubRepositoryId,
      shouldRunMigrations,
    } = values

    // HA projects never take a custom version — the API resolves the image from
    // postgresEngine + releaseChannel.
    const customPostgresVersion = highAvailability ? undefined : postgresVersion

    if (customPostgresVersion && !customPostgresVersion.match(/1[2-9]\..*/)) {
      const message =
        'Invalid Postgres version, should start with a number between 12-19, a dot and additional characters, i.e. 15.2 or 15.2.0-3'
      if (isVercelIntegrationFlow) {
        setProjectCreationError(message)
        return
      }
      return toast.error(message)
    }

    if (useOrioleDb && !availableOrioleVersion) {
      const message = 'No available OrioleDB image found, only Postgres is available'
      if (isVercelIntegrationFlow) {
        setProjectCreationError(message)
        trackFunnelError(
          'project_creation',
          { errorCategory: 'validation', errorReason: 'oriole_unavailable' },
          'form'
        )
        return
      }
      const toastId = toast.error(message)
      trackFunnelError(
        'project_creation',
        { errorCategory: 'validation', errorReason: 'oriole_unavailable' },
        'toast',
        toastId
      )
      return
    }

    const { postgresEngine, releaseChannel } = resolvePostgresVersion({
      postgresVersionSelection,
      useOrioleDb,
      availableOrioleVersion,
    })

    const { auto, smartGroup = [], specific = [] } = availableRegionsData?.all ?? {}
    const selectedExplicitRegion =
      smartGroup.find((x) => x.name === dbRegion) ?? specific.find((x) => x.name === dbRegion)
    const selectedSmartRegion = dbRegion === AUTO_REGION_VALUE ? auto : selectedExplicitRegion
    const selectedRegion = smartRegionEnabled ? selectedSmartRegion : undefined

    if (highAvailability && highAvailabilityRegionCode !== undefined && !selectedRegion) {
      return toast.error(
        `High Availability projects are not available in the required region (${highAvailabilityRegionCode})`
      )
    }

    const isRegionSelectionUnavailable =
      smartRegionEnabled &&
      (!selectedRegion || !!availableRegionsError || isFetchingAvailableRegions)
    if (isRegionSelectionUnavailable) {
      setError(
        'dbRegion',
        { type: 'manual', message: 'Please select an available region.' },
        { shouldFocus: true }
      )
      return
    }

    const selectedSpecificRegion = specific.find((x) => x.name === dbRegion)
    const selectedStaticRegion = smartRegionEnabled
      ? undefined
      : Object.values(getAvailableRegions(cloudProvider as CloudProvider)).find(
          (region) => region.displayName === dbRegion
        )
    const selectedRegionRestriction = getRegionRestriction(
      selectedSpecificRegion ?? selectedStaticRegion
    )
    if (selectedRegionRestriction !== undefined) {
      setError(
        'dbRegion',
        { type: 'manual', message: getRegionRestrictionMessage(selectedRegionRestriction) },
        { shouldFocus: true }
      )
      trackFunnelError(
        'project_creation',
        { errorCategory: 'validation', errorReason: 'region_unavailable' },
        'form'
      )
      return
    }
    const parsedGitHubRepositoryId =
      githubRepositoryId.length > 0 ? Number(githubRepositoryId) : undefined
    const shouldIncludeGitHubFields =
      githubInstallationId !== undefined && Number.isFinite(parsedGitHubRepositoryId)

    let dbSql = enableRlsEventTrigger ? AUTO_ENABLE_RLS_EVENT_TRIGGER_SQL : undefined
    if (isVercelIntegrationFlow && shouldRunMigrations && !!externalId) {
      const id = toast.loading(`Fetching initial migrations from GitHub repository...`)

      try {
        const migrationSql = await getInitialMigrationSQLFromGitHubRepo(externalId)
        if (migrationSql) {
          const safeMigrationSql = trimSafeSqlFragment(
            acceptUntrustedSql(untrustedSql(migrationSql))
          )
          dbSql = dbSql
            ? joinSqlFragments([trimSafeSqlFragment(dbSql), safeMigrationSql], ';\n')
            : safeMigrationSql
          toast.loading(`Migrations fetched! Creating project...`, { id })
        } else {
          toast.loading('No migrations found, creating project...')
        }
      } catch (error) {
        toast.loading(
          `Failed to fetch migrations: ${error instanceof Error ? error.message : ''}. Proceeding to create project...`,
          { id }
        )
      }
    }

    const data: ProjectCreateVariables = {
      dbSql,
      dbPass,
      cloudProvider,
      organizationSlug: currentOrg.slug,
      name: projectName,
      highAvailability,
      // gets ignored due to org billing subscription anyway
      dbPricingTierId: 'tier_free',
      // only set the compute size on pro+ plans. Free plans always use micro (nano in the future) size.
      dbInstanceSize: isFreePlan ? undefined : (instanceSize as DesiredInstanceSize),
      dataApiExposedSchemas: !dataApi ? [] : undefined,
      dataApiUseApiSchema: false,
      dataApiRevokeDefaultPrivileges: dataApi && !dataApiDefaultPrivileges,
      postgresEngine: highAvailability ? HIGH_AVAILABILITY_POSTGRES_ENGINE : postgresEngine,
      releaseChannel: highAvailability ? HIGH_AVAILABILITY_RELEASE_CHANNEL : releaseChannel,
      ...(smartRegionEnabled ? { regionSelection: selectedRegion } : { dbRegion }),
      ...(shouldIncludeGitHubFields
        ? {
            githubInstallationId,
            githubRepositoryId: parsedGitHubRepositoryId,
          }
        : {}),
    }

    const canOverrideCluster =
      showInternalOnlyConfiguration &&
      canOverrideKubernetesCluster(cloudProvider, isV3AdvancedDeploymentEnabled)
    const allowedClusterId = canOverrideCluster ? kubernetesClusterId : undefined

    if (customPostgresVersion || instanceType || allowedClusterId) {
      data['customSupabaseRequest'] = {
        ...((customPostgresVersion || instanceType) && {
          ami: {
            ...(customPostgresVersion && {
              search_tags: { 'tag:postgresVersion': customPostgresVersion },
            }),
            ...(instanceType && { instance_type: instanceType }),
          },
        }),
        ...(allowedClusterId && { kubernetes_cluster_id: allowedClusterId }),
        ...(allowedClusterId &&
          kubernetesClusterForce && { kubernetes_cluster_force: kubernetesClusterForce }),
      }
    }

    createProject(data)
  }

  const hasTrackedFormExposed = useRef(false)

  useEffect(() => {
    if (hasTrackedFormExposed.current) return
    if (!isOrganizationsSuccess || !canCreateProject || !currentOrg) return
    hasTrackedFormExposed.current = true
    track('project_creation_form_exposed', { surface })
  }, [isOrganizationsSuccess, canCreateProject, currentOrg, track, surface])

  const freeTierGeneralRegionExposedSlug = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (!slug || freeTierGeneralRegionExposedSlug.current === slug) return
    if (isResolvingFreeTierGeneralRegionExperiment) return
    if (freeTierGeneralRegionExperimentVariant === undefined) return
    if (!canCreateProject || projectCreationDisabled || isLoadingFreeProjectLimit) return
    freeTierGeneralRegionExposedSlug.current = slug
    track(
      'free_tier_general_region_experiment_exposed',
      {
        variant: freeTierGeneralRegionExperimentVariant,
      },
      {
        organization: slug,
      }
    )
  }, [
    slug,
    isResolvingFreeTierGeneralRegionExperiment,
    freeTierGeneralRegionExperimentVariant,
    canCreateProject,
    projectCreationDisabled,
    isLoadingFreeProjectLimit,
    track,
  ])

  useEffect(() => {
    // Only set once to ensure compute credits dont change while project is being created
    if (allOrgProjects && allOrgProjects.length > 0 && !allProjects) {
      setAllProjects(allOrgProjects)
    }
  }, [allOrgProjects, allProjects, setAllProjects])

  useEffect(() => {
    // Handle no org: redirect to new org route
    if (isEmptyOrganizations && !isVercelIntegrationFlow) {
      navigate({ to: '/new' })
    }
  }, [isEmptyOrganizations, isVercelIntegrationFlow, navigate])

  useEffect(() => {
    // [Joshen] Cause slug depends on router which doesnt load immediately on render
    // While the form data does load immediately
    if (slug && slug !== '_') setValue('organization', slug)
    if (projectName) setValue('projectName', projectName || '')
  }, [slug, setValue, projectName])

  useEffect(() => {
    if (!isDbRegionDirty && defaultRegion) {
      setValue('dbRegion', defaultRegion)
    }
  }, [defaultRegion, isDbRegionDirty, setValue])

  useEffect(() => {
    if (!smartRegionEnabled && regionError && fixedDefaultRegion) {
      resetField('dbRegion', { defaultValue: fixedDefaultRegion })
    }
  }, [smartRegionEnabled, regionError, resetField, fixedDefaultRegion])

  useEffect(() => {
    if (watchedInstanceSize !== instanceSize) {
      setValue('instanceSize', instanceSize, {
        shouldDirty: false,
        shouldValidate: false,
        shouldTouch: false,
      })
    }
  }, [instanceSize, watchedInstanceSize, setValue])

  useEffect(() => {
    const isK8sProvider = cloudProvider === 'AWS_K8S' || cloudProvider === 'AWS_NIMBUS'
    if (!isK8sProvider && watchedKubernetesClusterId) {
      setValue('kubernetesClusterId', '', { shouldDirty: false, shouldValidate: false })
    }
    if ((!isK8sProvider || !watchedKubernetesClusterId) && watchedKubernetesClusterForce) {
      setValue('kubernetesClusterForce', false, { shouldDirty: false, shouldValidate: false })
    }
  }, [cloudProvider, watchedKubernetesClusterId, watchedKubernetesClusterForce, setValue])

  const sparkPasswordRef = useRef(false)
  useEffect(() => {
    // Shared compute projects connect through the Data API, so nobody picks a database password
    if (!isSharedCompute || sparkPasswordRef.current) return
    sparkPasswordRef.current = true
    const password = generateStrongPassword()
    setValue('dbPass', password)
    void updatePasswordStrength(form, password)
  }, [isSharedCompute, setValue, form])

  useEffect(() => {
    if (!githubRepositoryName) return
    if ((watchedProjectName ?? '').trim().length > 0) return

    const repoName = githubRepositoryName.split('/').at(-1) ?? githubRepositoryName
    setValue('projectName', repoName.trim(), {
      shouldValidate: true,
    })
  }, [githubRepositoryName, watchedProjectName, setValue])

  useEffect(() => {
    if (dataApiRevokeOnCreateDefaultFlag === undefined) return
    if (isDataApiDefaultPrivilegesDirty) return
    setValue(
      'dataApiDefaultPrivileges',
      !isInDataApiRevokeTreatment(dataApiRevokeOnCreateDefaultFlag),
      {
        shouldDirty: false,
      }
    )
  }, [dataApiRevokeOnCreateDefaultFlag, isDataApiDefaultPrivilegesDirty, setValue])

  useEffect(() => {
    // This is to make the database.new redirect work correctly. The database.new redirect should be set to supabase.com/dashboard/new/last-visited-org
    if (slug === 'last-visited-org') {
      if (lastVisitedOrganization) {
        navigate({ to: '/new/$slug', params: { slug: lastVisitedOrganization }, replace: true })
      } else {
        navigate({ to: '/new/$slug', params: { slug: '_' }, replace: true })
      }
    }
  }, [slug, lastVisitedOrganization, navigate])

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmitWithComputeCostsConfirmation, (errors) =>
          trackFunnelError(
            'project_creation',
            classifyValidationError('project_creation', errors),
            'form'
          )
        )}
      >
        <Panel
          loading={!isOrganizationsSuccess}
          noMargin={isVercelIntegrationFlow}
          className={cn(
            isVercelIntegrationFlow && 'border-0 shadow-none rounded-none bg-transparent'
          )}
          footer={
            <ProjectCreationFooter
              form={form}
              canCreateProject={canSubmitProject}
              instanceSize={instanceSize}
              highAvailability={highAvailability}
              organizationProjects={organizationProjects}
              isCreatingNewProject={isCreatingNewProject}
              isSuccessNewProject={isSuccessNewProject}
              isLoadingAvailableRegions={isFetchingAvailableRegions}
              cancelAction={isVercelIntegrationFlow ? 'close' : 'studio'}
              hideComputeCosts={isSharedCompute}
              costSummary={
                isSharedCompute ? <SparkCostSummary slug={currentOrg?.slug} /> : undefined
              }
            />
          }
        >
          <>
            {projectCreationDisabled ? (
              <DisabledWarningDueToIncident title="Project creation is currently disabled" />
            ) : (
              <div className="divide-y">
                <OrganizationSelector
                  form={form}
                  disableOrganizationSelection={isVercelIntegrationFlow}
                />

                {canCreateProject && (
                  <>
                    {!isVercelIntegrationFlow && canConfigureGitHubOnCreate && (
                      <Panel.Content>
                        <GitHubRepositoryField
                          form={form}
                          name="githubRepositoryId"
                          installationIdField="githubInstallationId"
                          repositoryNameField="githubRepositoryName"
                          label="GitHub (optional)"
                          description={
                            <>
                              Ideal for agent-first workflows. Update your schema in code and push
                              it to GitHub. Supabase deploys the changes.{' '}
                              <a
                                href="https://supabase.com/docs/guides/deployment/branching/github-integration"
                                target="_blank"
                                rel="noreferrer noopener"
                                className="text-link"
                              >
                                Learn more
                              </a>
                            </>
                          }
                          disabled={isCreatingNewProject}
                          repositories={githubRepos}
                          gitHubAuthorization={gitHubAuthorization}
                          hasPartialResponseDueToSSO={hasPartialResponseDueToSSO}
                          isLoading={isLoadingRepositoryOptions}
                          refetch={refetchRepositoryOptions}
                          onConnectClick={() => track('project_creation_github_connect_clicked')}
                        />
                      </Panel.Content>
                    )}
                    <ProjectNameInput form={form} />

                    {(canChooseInstanceSize || canChooseSharedCompute) && (
                      <ComputeSizeSelector
                        form={form}
                        canChooseInstanceSize={canChooseInstanceSize}
                        canChooseSharedCompute={canChooseSharedCompute}
                      />
                    )}

                    {!isSharedCompute && (
                      <>
                        {/* Under the compute size, so picking Spark doesn't move the selector */}
                        <HighAvailabilityInput
                          form={form}
                          highAvailabilityRegionName={highAvailabilityRegion?.name}
                        />

                        <DatabasePasswordInput form={form} />

                        <RegionSelector
                          form={form}
                          hasSelectedOrganization={hasSelectedOrganization}
                          instanceSize={instanceSize as DesiredInstanceSize}
                          showGeneralRegionsOnly={freeTierGeneralRegionExperimentVariant === 'test'}
                          isLoading={isResolvingFreeTierGeneralRegionExperiment}
                          isFreePlan={isFreePlan}
                        />
                      </>
                    )}

                    {isVercelIntegrationFlow && !!externalId && <DataSeeding form={form} />}

                    {!isSharedCompute && <SecurityOptions form={form} surface={surface} />}

                    {showAdvancedConfig &&
                      !isSharedCompute &&
                      !!availableOrioleVersion &&
                      highAvailability !== true && <AdvancedConfiguration form={form} />}

                    {showInternalOnlyConfiguration && !isSharedCompute && (
                      <InternalOnlyConfiguration
                        form={form}
                        isV3AdvancedDeploymentEnabled={isV3AdvancedDeploymentEnabled}
                      />
                    )}

                    {shouldShowFreeProjectInfo && !isSharedCompute ? (
                      <Admonition
                        className="rounded-none border-0"
                        type="note"
                        title="Need a free project?"
                        description={
                          <p>
                            You can have up to 2 free projects across all organizations.{' '}
                            <Link className="underline text-foreground" to="/new">
                              Create a free organization
                            </Link>{' '}
                            to use them.
                          </p>
                        }
                      />
                    ) : null}
                  </>
                )}

                {freePlanWithExceedingLimits ? (
                  isAdmin &&
                  slug && (
                    <FreeProjectLimitWarning membersExceededLimit={membersExceededLimit || []} />
                  )
                ) : hasOutstandingInvoices ? (
                  <Panel.Content>
                    <Admonition
                      type="default"
                      title="Your organization has overdue invoices"
                      description={
                        <div className="space-y-3">
                          <p className="text-sm leading-normal">
                            Please resolve all outstanding invoices first before creating a new
                            project
                          </p>

                          <div>
                            <Button asChild>
                              <Link
                                to="/org/$slug/billing"
                                params={{ slug: slug ?? '_' }}
                                hash="invoices"
                              >
                                View invoices
                              </Link>
                            </Button>
                          </div>
                        </div>
                      }
                    />
                  </Panel.Content>
                ) : null}
              </div>
            )}
            {projectCreationError && (
              <Panel.Content>
                <p role="alert" className="text-sm text-destructive">
                  {projectCreationError}
                </p>
              </Panel.Content>
            )}
          </>
        </Panel>

        <ConfirmationModal
          size="large"
          variant="warning"
          loading={isCreatingNewProject}
          visible={isComputeCostsConfirmationModalVisible}
          title="Confirm compute costs"
          confirmLabel="I understand"
          onCancel={() => setIsComputeCostsConfirmationModalVisible(false)}
          onConfirm={async () => {
            const values = form.getValues()
            await onSubmit(values)
            setIsComputeCostsConfirmationModalVisible(false)
          }}
        >
          <div className="text-sm text-foreground-light space-y-1">
            <p>
              Launching a project on compute size "{instanceLabel(instanceSize)}" increases your
              monthly costs by ${additionalMonthlySpend}, independent of how actively you use it. By
              clicking "I understand", you agree to the additional costs.{' '}
              <InlineLink href={`${DOCS_URL}/guides/platform/manage-your-usage/compute`}>
                Compute Costs
              </InlineLink>{' '}
              are non-refundable.
            </p>
          </div>
        </ConfirmationModal>
      </form>
    </Form>
  )
}

/** What a shared compute project costs, in the footer where instances show compute costs */
const SparkCostSummary = ({ slug }: { slug?: string }) => {
  const sparkProjectCount = useOrgSparkProjectCount(slug)
  const cost = getSparkProjectCost(sparkProjectCount)

  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className="text-base text-foreground">Cost</span>
        <span
          role="status"
          className={cn(
            'text-base font-mono font-medium',
            cost.isFree ? 'text-brand' : 'text-warning'
          )}
          translate="no"
        >
          {cost.isFree ? 'Free' : `+$${cost.monthlyPrice}/mo`}
        </span>
      </div>
      <p className="mt-1 text-sm text-foreground-light">
        {cost.isFree
          ? `${cost.freeRemaining} of ${SPARK_FREE_PROJECTS} free ${SPARK_SIZE} projects left`
          : `All ${SPARK_FREE_PROJECTS} free ${SPARK_SIZE} projects used`}
      </p>
    </div>
  )
}
