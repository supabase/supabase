import { useParams } from 'common'
import type { ReactNode } from 'react'
import { Badge, Card, CardContent, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { PageSection, PageSectionTitle } from 'ui-patterns/PageSection'
import { GenericSkeletonLoader, ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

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
import { DOCS_URL } from '@/lib/constants'

export const ServiceVersionsSection = () => {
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

  const isOnLatestVersion = current_app_version === latest_app_version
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

  const hasAvailableUpgradeNotice = data?.eligible
    ? !isAwsK8s
    : hasNewerProjectImage(data) || (data?.validation_errors ?? []).length > 0

  return (
    <div id="service-versions">
      {showDatabaseUpgrades && !isInactive && isSuccessUpgradeEligibility && (
        <PageSection
          role={hasAvailableUpgradeNotice ? 'region' : undefined}
          aria-label={hasAvailableUpgradeNotice ? 'Available' : undefined}
          className="empty:hidden"
        >
          {hasAvailableUpgradeNotice && <PageSectionTitle>Available</PageSectionTitle>}
          {showDatabaseUpgrades && data && data.eligible && !isAwsK8s ? (
            hasReadReplicas ? (
              <ReadReplicasWarning latestPgVersion={latestPgVersion} />
            ) : (
              <ProjectUpgradeAlert />
            )
          ) : null}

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
                {isLoadingUpgradeEligibility && <GenericSkeletonLoader />}
                {isErrorUpgradeEligibility && (
                  <AlertError error={error} subject="Failed to retrieve Postgres version" />
                )}
                {isSuccessUpgradeEligibility && (
                  <>
                    {isErrorServiceVersions && (
                      <AlertError
                        error={serviceVersionsError}
                        subject="Failed to retrieve versions"
                      />
                    )}
                    {(isLoadingServiceVersions || isSuccessServiceVersions) && (
                      <>
                        <dl
                          aria-busy={isLoadingServiceVersions}
                          className="flex flex-col divide-y divide-border"
                        >
                          {authEnabled && (
                            <VersionRow
                              label="Auth"
                              version={serviceVersions?.gotrue}
                              isLoading={isLoadingServiceVersions}
                            />
                          )}
                          <VersionRow
                            label="PostgREST"
                            version={serviceVersions?.postgrest}
                            isLoading={isLoadingServiceVersions}
                          />
                          <VersionRow
                            label="Postgres"
                            version={currentPgVersion || serviceVersions?.['supabase-postgres']}
                            isLoading={isLoadingServiceVersions}
                          >
                            {isVisibleReleaseChannel && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <Badge variant="warning">{isVisibleReleaseChannel}</Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  This project uses a {isVisibleReleaseChannel} database version
                                  release
                                </TooltipContent>
                              </Tooltip>
                            )}
                            {isOrioleDb && <Badge variant="default">OrioleDB</Badge>}
                            {isOnLatestVersion && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <Badge variant="success">Latest</Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  This project is already on the latest version of Postgres that
                                  Supabase supports
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </VersionRow>
                        </dl>
                        {isSuccessServiceVersions && canShowLatestVersionHint && (
                          <p className="mt-3 text-sm text-foreground-light">
                            Updates will appear here when available.{' '}
                            <InlineLink href={`${DOCS_URL}/guides/platform/upgrading`}>
                              Learn more
                            </InlineLink>
                          </p>
                        )}
                      </>
                    )}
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

function VersionRow({
  label,
  version,
  isLoading,
  children,
}: {
  label: string
  version?: string | null
  isLoading: boolean
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
      <dt className="text-sm">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2 text-sm text-foreground-light">
        {isLoading ? (
          <ShimmeringLoader className="h-4 w-16 py-0" />
        ) : (
          <>
            <span>{version || 'Unavailable'}</span>
            {children}
          </>
        )}
      </dd>
    </div>
  )
}
