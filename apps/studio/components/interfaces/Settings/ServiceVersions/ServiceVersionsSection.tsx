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
import { PageSection, PageSectionTitle } from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { ReadReplicasWarning, ValidationErrorsWarning } from '../Infrastructure/UpgradeWarnings'
import { ProjectUpgradeAlert } from './ProjectUpgradeAlert'
import { hasNewerProjectImage } from './ServiceVersions.utils'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import { useProjectUpgradeEligibilityQuery } from '@/data/config/project-upgrade-eligibility-query'
import { useProjectServiceVersionsQuery } from '@/data/projects/project-service-versions'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import {
  useIsAwsK8sCloudProvider,
  useIsOrioleDb,
  useSelectedProjectQuery,
} from '@/hooks/misc/useSelectedProject'
import { DOCS_URL, PROJECT_STATUS } from '@/lib/constants'

export const ServiceVersionsSection = ({ projectRef }: { projectRef: string }) => {
  const {
    data: project,
    error: projectError,
    errorUpdatedAt: projectErrorUpdatedAt,
  } = useSelectedProjectQuery()
  const isAwsK8s = useIsAwsK8sCloudProvider()
  const isActive = project?.status === PROJECT_STATUS.ACTIVE_HEALTHY
  const isInactive = project?.status === PROJECT_STATUS.INACTIVE

  const { projectAuthAll: authEnabled, projectSettingsDatabaseUpgrades: showDatabaseUpgrades } =
    useIsFeatureEnabled([
      'project_auth:all',
      'project_settings:database_upgrades',
      'database:replication',
    ])

  const {
    data,
    error,
    isError: isErrorUpgradeEligibility,
    isSuccess: isSuccessUpgradeEligibility,
  } = useProjectUpgradeEligibilityQuery({
    projectRef,
  })

  const {
    data: serviceVersions,
    error: serviceVersionsError,
    isPending: isLoadingServiceVersions,
    isError: isErrorServiceVersions,
    isSuccess: isSuccessServiceVersions,
  } = useProjectServiceVersionsQuery({ projectRef }, { enabled: !!project && !isInactive })

  const {
    data: databases,
    isSuccess: isSuccessReplicas,
    isFetching: isFetchingReplicas,
    isError: isReplicaCheckError,
    error: replicaCheckError,
  } = useReadReplicasQuery(
    { projectRef },
    { enabled: showDatabaseUpgrades && isActive && !!data?.eligible && !isAwsK8s }
  )
  const { current_app_version, current_app_version_release_channel, latest_app_version } =
    data || {}

  const isOnLatestVersion =
    isActive &&
    isSuccessUpgradeEligibility &&
    !!current_app_version &&
    current_app_version === latest_app_version &&
    !data?.eligible &&
    (data?.validation_errors ?? []).length === 0 &&
    (data?.warnings ?? []).length === 0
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

  const hasReadReplicas = (databases ?? []).length > 1
  const hasRequiredUpgradeMetadata =
    !!current_app_version &&
    !!latest_app_version &&
    (data?.target_upgrade_versions?.length ?? 0) > 0

  const hasUpgradeAlertOrWarning =
    !!data?.eligible ||
    (data?.validation_errors ?? []).length > 0 ||
    (data?.warnings ?? []).length > 0
  const canShowLatestVersionHint =
    isOnLatestVersion && showDatabaseUpgrades && !isAwsK8s && !hasUpgradeAlertOrWarning

  const hasAvailableUpgradeNotice = data?.eligible
    ? !isAwsK8s && hasRequiredUpgradeMetadata && isSuccessReplicas && !isFetchingReplicas
    : hasNewerProjectImage(data) || (data?.validation_errors ?? []).length > 0

  // Keep the failure visible if the error UI mounts another project-query observer.
  if (!project && projectErrorUpdatedAt > 0) {
    return (
      <PageSection>
        <AlertError
          error={projectError}
          projectRef={projectRef}
          subject="Failed to retrieve project details"
          showInstructions={false}
          showErrorPrefix={false}
        />
      </PageSection>
    )
  }

  return (
    <div id="service-versions">
      {showDatabaseUpgrades && isActive && isSuccessUpgradeEligibility && (
        <PageSection
          role={hasAvailableUpgradeNotice ? 'region' : undefined}
          aria-label={hasAvailableUpgradeNotice ? 'Available' : undefined}
          className="empty:hidden"
        >
          {hasAvailableUpgradeNotice && <PageSectionTitle>Available</PageSectionTitle>}
          {showDatabaseUpgrades &&
          data &&
          data.eligible &&
          !isAwsK8s &&
          hasRequiredUpgradeMetadata &&
          isSuccessReplicas &&
          !isFetchingReplicas ? (
            hasReadReplicas ? (
              <ReadReplicasWarning latestPgVersion={latestPgVersion} />
            ) : (
              <ProjectUpgradeAlert />
            )
          ) : null}

          {data?.eligible && !isAwsK8s && isReplicaCheckError && (
            <AlertError
              error={replicaCheckError}
              projectRef={projectRef}
              subject="Failed to check read replicas"
              showInstructions={false}
              showErrorPrefix={false}
            />
          )}
          {data?.validation_errors.length === 0 &&
            (!current_app_version ||
              !latest_app_version ||
              (data?.eligible && !hasRequiredUpgradeMetadata)) && (
              <Admonition
                type="note"
                title="Unable to check for project upgrades"
                description="Refresh the page to check again."
              />
            )}

          {showDatabaseUpgrades && data && !data.eligible && (
            <ValidationErrorsWarning
              targetPgVersion={hasNewerProjectImage(data) ? latestPgVersion : undefined}
              validationErrors={data.validation_errors}
            />
          )}

          {!data?.eligible &&
            hasNewerProjectImage(data) &&
            data?.validation_errors.length === 0 && (
              <Admonition
                type="note"
                title="A newer version of Postgres is available"
                description={
                  <>
                    Postgres {latestPgVersion} is available. Review the upgrade guide for
                    requirements and version-specific changes.{' '}
                    <InlineLink href={`${DOCS_URL}/guides/platform/upgrading`}>
                      Read upgrade guide
                    </InlineLink>
                  </>
                }
              />
            )}
        </PageSection>
      )}
      {!isInactive && isErrorUpgradeEligibility && (
        <PageSection>
          <AlertError
            error={error}
            projectRef={projectRef}
            subject="Failed to check for Postgres upgrades"
            showInstructions={false}
            showErrorPrefix={false}
          />
        </PageSection>
      )}
      <PageSection>
        <PageSectionTitle>Installed</PageSectionTitle>
        <Card>
          <CardContent className="flex flex-col gap-6">
            {isInactive ? (
              <Admonition
                type="note"
                showIcon={false}
                title="Service versions cannot be retrieved while project is paused"
                description="Restoring the project will update Postgres to the newest version"
              />
            ) : (
              <>
                {isLoadingServiceVersions && (
                  <div role="status" aria-label="Loading service versions">
                    <GenericSkeletonLoader />
                  </div>
                )}
                {isErrorServiceVersions && (
                  <AlertError
                    error={serviceVersionsError}
                    projectRef={projectRef}
                    subject="Failed to retrieve versions"
                    showInstructions={false}
                    showErrorPrefix={false}
                  />
                )}
                {isSuccessServiceVersions && (
                  <>
                    {authEnabled && (
                      <FormItemLayout label="Auth version" layout="vertical" isReactForm={false}>
                        <Input readOnly disabled value={serviceVersions?.gotrue ?? ''} />
                      </FormItemLayout>
                    )}
                    <FormItemLayout label="PostgREST version" layout="vertical" isReactForm={false}>
                      <Input readOnly disabled value={serviceVersions?.postgrest ?? ''} />
                    </FormItemLayout>
                    <FormItemLayout
                      label="Postgres version"
                      layout="vertical"
                      isReactForm={false}
                      description={
                        canShowLatestVersionHint ? (
                          <>
                            This project is already on the latest version of Postgres that Supabase
                            supports. Updates will appear here when available.{' '}
                            <InlineLink href={`${DOCS_URL}/guides/platform/upgrading`}>
                              Learn more
                            </InlineLink>
                          </>
                        ) : undefined
                      }
                    >
                      <InputGroup>
                        <InputGroupInput
                          readOnly
                          disabled
                          value={
                            (isSuccessUpgradeEligibility && currentPgVersion) ||
                            serviceVersions?.['supabase-postgres'] ||
                            ''
                          }
                        />
                        <InputGroupAddon align="inline-end">
                          {[
                            isSuccessUpgradeEligibility && isVisibleReleaseChannel && (
                              <Tooltip key="release-channel">
                                <TooltipTrigger>
                                  <Badge variant="warning" className="mr-1">
                                    {isVisibleReleaseChannel}
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="w-44 text-center">
                                  This project uses a {isVisibleReleaseChannel} database version
                                  release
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
                            isOnLatestVersion && showDatabaseUpgrades && (
                              <Tooltip key="latest-version">
                                <TooltipTrigger>
                                  <Badge variant="success" className="mr-1">
                                    Latest
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="w-52 text-center">
                                  Project is on the latest version of Postgres that Supabase
                                  supports
                                </TooltipContent>
                              </Tooltip>
                            ),
                          ]}
                        </InputGroupAddon>
                      </InputGroup>
                    </FormItemLayout>
                  </>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </PageSection>
    </div>
  )
}
