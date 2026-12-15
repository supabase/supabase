import { useParams } from 'common'
import { type ReactNode } from 'react'
import {
  Badge,
  Card,
  CardContent,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import {
  ReadReplicasWarning,
  ValidationErrorsWarning,
  ValidationWarningsAdmonition,
} from '../../Infrastructure/UpgradeWarnings'
import { type MajorUpgradeState, ProjectUpgradeAlert } from '../Infrastructure/ProjectUpgradeAlert'
import { previewPostgresMajorUpgrade } from '@/components/interfaces/ProjectUpdates/preview'
import { PreviewPostgresUpgrade } from '@/components/interfaces/ProjectUpdates/PreviewPostgresUpgrade'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import { useProjectUpgradeEligibilityQuery } from '@/data/config/project-upgrade-eligibility-query'
import {
  type ProjectServiceVersionsData,
  useProjectServiceVersionsQuery,
} from '@/data/projects/project-service-versions'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import {
  useIsAwsK8sCloudProvider,
  useIsOrioleDb,
  useSelectedProjectQuery,
} from '@/hooks/misc/useSelectedProject'
import { DOCS_URL } from '@/lib/constants'

export const ServiceVersionsSection = ({
  installed = false,
  showPreviewUpgrade = false,
  majorUpgradeState,
}: {
  installed?: boolean
  showPreviewUpgrade?: boolean
  majorUpgradeState?: MajorUpgradeState
}) => {
  return (
    <PageSection
      className={installed ? 'gap-3' : undefined}
      id={installed ? 'installed' : 'service-versions'}
    >
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>{installed ? 'Installed' : 'Service versions'}</PageSectionTitle>
          <PageSectionDescription>Current versions and available upgrades.</PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent className="flex flex-col gap-3">
        {showPreviewUpgrade ? (
          <>
            <PreviewPostgresUpgrade state={majorUpgradeState} />
            <PreviewServiceVersions installed={installed} />
          </>
        ) : (
          <LiveServiceVersions installed={installed} majorUpgradeState={majorUpgradeState} />
        )}
      </PageSectionContent>
    </PageSection>
  )
}

type VersionContentProps = {
  installed: boolean
  majorUpgradeState?: MajorUpgradeState
}

function PreviewServiceVersions({ installed }: Pick<VersionContentProps, 'installed'>) {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const { projectAuthAll: authEnabled } = useIsFeatureEnabled(['project_auth:all'])
  const isPaused = project?.status === 'INACTIVE'
  const versions = useProjectServiceVersionsQuery({ projectRef: ref }, { enabled: !isPaused })

  return (
    <Card>
      <CardContent className="flex flex-col gap-6">
        {!isPaused && versions.isPending && <GenericSkeletonLoader />}
        {!isPaused && versions.isError && (
          <AlertError error={versions.error} subject="Failed to retrieve versions" />
        )}
        <div className={installed ? 'divide-y' : 'flex flex-col gap-6'}>
          {!isPaused && versions.isSuccess && (
            <ServiceApiVersions
              installed={installed}
              authEnabled={authEnabled}
              versions={versions.data}
            />
          )}
          <ServiceVersionRow
            installed={installed}
            name="Postgres"
            value={previewPostgresMajorUpgrade.from}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function LiveServiceVersions({ installed, majorUpgradeState }: VersionContentProps) {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const isAwsK8s = useIsAwsK8sCloudProvider()

  const { projectAuthAll: authEnabled, projectSettingsDatabaseUpgrades: showDatabaseUpgrades } =
    useIsFeatureEnabled([
      'project_auth:all',
      'project_settings:database_upgrades',
      'database:replication',
    ])

  const {
    data,
    error,
    isPending: isLoadingUpgradeEligibility,
    isError: isErrorUpgradeEligibility,
    isSuccess: isSuccessUpgradeEligibility,
  } = useProjectUpgradeEligibilityQuery({
    projectRef: ref,
  })

  const {
    data: serviceVersions,
    error: serviceVersionsError,
    isPending: isLoadingServiceVersions,
    isError: isErrorServiceVersions,
    isSuccess: isSuccessServiceVersions,
  } = useProjectServiceVersionsQuery({ projectRef: ref })

  const { data: databases } = useReadReplicasQuery({ projectRef: ref })
  const { current_app_version, current_app_version_release_channel, latest_app_version } =
    data || {}

  const isOnLatestVersion = !!current_app_version && current_app_version === latest_app_version
  const currentPgVersion = (current_app_version ?? '')
    .split('supabase-postgres-')[1]
    ?.replace('-orioledb', '')
  const isVisibleReleaseChannel =
    current_app_version_release_channel &&
    !['ga', 'withdrawn'].includes(current_app_version_release_channel)
      ? current_app_version_release_channel
      : undefined
  const isOrioleDb = useIsOrioleDb()
  const latestPgVersion = (latest_app_version ?? '').split('supabase-postgres-')[1]

  const isInactive = project?.status === 'INACTIVE'
  const hasReadReplicas = (databases ?? []).length > 1

  const hasUpgradeAlertOrWarning =
    !!data?.eligible ||
    (data?.validation_errors ?? []).length > 0 ||
    (data?.warnings ?? []).length > 0
  const canShowLatestVersionHint =
    isOnLatestVersion && showDatabaseUpgrades && !isAwsK8s && !hasUpgradeAlertOrWarning

  const canOfferUpgrade = showDatabaseUpgrades && data?.eligible && !isAwsK8s
  let upgradeNotice: ReactNode
  if (canOfferUpgrade) {
    upgradeNotice = hasReadReplicas ? (
      <ReadReplicasWarning latestPgVersion={latestPgVersion} />
    ) : (
      <ProjectUpgradeAlert
        layout={installed ? 'compact' : 'alert'}
        majorUpgradeState={majorUpgradeState}
      />
    )
  }

  if (isInactive) {
    return (
      <Admonition
        type="note"
        showIcon={false}
        title="Service versions cannot be retrieved while project is paused"
        description="Restoring the project will update Postgres to the newest version"
      />
    )
  }
  if (isLoadingUpgradeEligibility) return <GenericSkeletonLoader />
  if (isErrorUpgradeEligibility) {
    return <AlertError error={error} subject="Failed to retrieve Postgres version" />
  }
  if (!isSuccessUpgradeEligibility) return null

  return (
    <>
      {upgradeNotice}

      {showDatabaseUpgrades && data && !data.eligible && (
        <ValidationErrorsWarning validationErrors={data.validation_errors} />
      )}

      {showDatabaseUpgrades && data && data.warnings && (
        <ValidationWarningsAdmonition warnings={data.warnings} />
      )}
      <Card>
        <CardContent className="flex flex-col gap-6">
          {isLoadingServiceVersions && <GenericSkeletonLoader />}
          {isErrorServiceVersions && (
            <AlertError error={serviceVersionsError} subject="Failed to retrieve versions" />
          )}
          {(isSuccessServiceVersions || installed) && (
            <div className={installed ? 'divide-y' : 'flex flex-col gap-5'}>
              {isSuccessServiceVersions && (
                <ServiceApiVersions
                  installed={installed}
                  authEnabled={authEnabled}
                  versions={serviceVersions}
                />
              )}
              <ServiceVersionRow
                installed={installed}
                name="Postgres"
                value={currentPgVersion || serviceVersions?.['supabase-postgres']}
                description={
                  !installed &&
                  canShowLatestVersionHint && (
                    <>
                      This project is already on the latest version of Postgres that Supabase
                      supports. Updates will appear here when available.{' '}
                      <InlineLink href={`${DOCS_URL}/guides/platform/upgrading`}>
                        Learn more
                      </InlineLink>
                    </>
                  )
                }
              >
                {[
                  isVisibleReleaseChannel && (
                    <Tooltip key="release-channel">
                      <TooltipTrigger>
                        <Badge variant="warning" className="mr-1">
                          {isVisibleReleaseChannel}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="w-44 text-center">
                        This project uses a {isVisibleReleaseChannel} database version release
                      </TooltipContent>
                    </Tooltip>
                  ),
                  isOrioleDb && (
                    <Tooltip key="orioledb">
                      <TooltipTrigger>
                        <Badge variant="default" className="mr-1">
                          OrioleDB
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="w-44 text-center">
                        This project uses OrioleDB
                      </TooltipContent>
                    </Tooltip>
                  ),
                  isOnLatestVersion && (
                    <Tooltip key="latest-version">
                      <TooltipTrigger>
                        <Badge variant="success" className="mr-1">
                          Latest
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="w-52 text-center">
                        Project is on the latest version of Postgres that Supabase supports
                      </TooltipContent>
                    </Tooltip>
                  ),
                ]}
              </ServiceVersionRow>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}

function ServiceApiVersions({
  installed,
  authEnabled,
  versions,
}: {
  installed: boolean
  authEnabled: boolean
  versions: ProjectServiceVersionsData
}) {
  return (
    <>
      {authEnabled && (
        <ServiceVersionRow installed={installed} name="Auth" value={versions?.gotrue} />
      )}
      <ServiceVersionRow installed={installed} name="PostgREST" value={versions?.postgrest} />
    </>
  )
}

function ServiceVersionRow({
  installed,
  name,
  value,
  children,
  description,
}: {
  installed: boolean
  name: string
  value?: string | null
  children?: ReactNode
  description?: ReactNode
}) {
  if (installed) {
    return (
      <div className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
        <dl className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <dt>{name}</dt>
          <dd className="flex flex-wrap items-center gap-2 text-foreground-lighter">
            <span>{value || 'Unavailable'}</span>
            {children}
          </dd>
        </dl>
      </div>
    )
  }
  return (
    <FormItemLayout
      label={`${name} version`}
      layout="vertical"
      isReactForm={false}
      description={description}
    >
      {children ? (
        <InputGroup>
          <InputGroupInput readOnly disabled value={value ?? ''} />
          <InputGroupAddon align="inline-end">{children}</InputGroupAddon>
        </InputGroup>
      ) : (
        <Input readOnly disabled value={value ?? ''} />
      )}
    </FormItemLayout>
  )
}
