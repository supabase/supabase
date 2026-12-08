import { getRouteApi, Link, useParams } from '@tanstack/react-router'
import { ExternalLinkIcon, InfoIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle, Button, InfoIcon as StatusInfoIcon } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { Markdown } from '@/components/interfaces/Markdown'
import DiskSizeConfigurationModal from '@/components/interfaces/Settings/Database/DiskSizeConfigurationModal'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DocsButton } from '@/components/ui/DocsButton'
import Panel from '@/components/ui/Panel'
import { useProjectDiskResizeMutation } from '@/data/config/project-disk-resize-mutation'
import { useDatabaseSizeQuery } from '@/data/database/database-size-query'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import {
  useIsAwsNimbusCloudProvider,
  useIsHighAvailability,
  useSelectedProjectQuery,
} from '@/hooks/misc/useSelectedProject'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { DOCS_URL } from '@/lib/constants'
import { formatBytes } from '@/lib/helpers'

export interface DiskSizeConfigurationProps {
  disabled?: boolean
}

const databaseSettingsRoute = getRouteApi('/project/$ref/database/settings')

export const DiskSizeConfiguration = ({ disabled = false }: DiskSizeConfigurationProps) => {
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const updateSearch = useUpdateSearch('/project/$ref/database/settings')
  const { data: project } = useSelectedProjectQuery()
  const { data: organization } = useSelectedOrganizationQuery()

  const isAwsNimbus = useIsAwsNimbusCloudProvider()
  const isHighAvailability = useIsHighAvailability()
  const { reportsAll } = useIsFeatureEnabled(['reports:all'])

  const showIncreaseDiskSizeModal = databaseSettingsRoute.useSearch({
    select: (search) => search.show_increase_disk_size_modal === true,
  })
  const setShowIncreaseDiskSizeModal = (value: boolean | ((prev: boolean) => boolean)) => {
    const nextOpen = typeof value === 'function' ? value(showIncreaseDiskSizeModal) : value
    void updateSearch({ show_increase_disk_size_modal: nextOpen ? true : undefined })
  }

  const { can: canUpdateDiskSizeConfig } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.INFRA_DISK_CONFIG_WRITE
  )

  const { isPending: isUpdatingDiskSize } = useProjectDiskResizeMutation({
    onSuccess: (_, variables) => {
      toast.success(`Successfully updated disk size to ${variables.volumeSize} GB`)
      setShowIncreaseDiskSizeModal(false)
    },
  })

  const { hasAccess: hasAccessToDiskSizeConfig } = useCheckEntitlements(
    'instances.disk_modifications'
  )

  const currentDiskSize = project?.volumeSizeGb ?? 0

  const { data } = useDatabaseSizeQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const databaseSizeBytesUsed = data ?? 0

  return (
    <>
      <PageSection id="disk-management">
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Disk Management</PageSectionTitle>
          </PageSectionSummary>
          <DocsButton href={`${DOCS_URL}/guides/platform/database-size#disk-management`} />
        </PageSectionMeta>
        <PageSectionContent>
          {organization?.usage_billing_enabled === true ? (
            <div className="flex flex-col gap-3">
              <Panel className="m-0!">
                <Panel.Content>
                  <div>
                    <div>
                      {currentDiskSize && (
                        <span className="text-foreground-light flex gap-2 items-baseline">
                          <h4 className="text-foreground">Current Disk Storage</h4>
                        </span>
                      )}
                      <div className="grid grid-cols-2 items-center">
                        <p className="text-sm text-lighter max-w-lg">
                          Supabase employs auto-scaling storage and allows for manual disk size
                          adjustments when necessary
                        </p>
                        {!isAwsNimbus && (
                          <ButtonTooltip
                            className="w-min ml-auto"
                            disabled={!canUpdateDiskSizeConfig || isHighAvailability || disabled}
                            onClick={() => setShowIncreaseDiskSizeModal(true)}
                            tooltip={{
                              content: {
                                side: 'bottom',
                                text: !canUpdateDiskSizeConfig
                                  ? 'You need additional permissions to increase the disk size'
                                  : isHighAvailability
                                    ? 'Disk size management is unavailable for High Availability projects'
                                    : undefined,
                              },
                            }}
                          >
                            Increase disk size
                          </ButtonTooltip>
                        )}
                      </div>

                      <div className="grid grid-cols-12 gap-2 mt-12 items-start">
                        <div className="col-span-4 grid grid-cols-2 gap-x-12 gap-y-4 items-start">
                          <div className="grid gap-2 col-span-1">
                            <h5>Space used</h5>
                            <span className="text-lg">
                              {formatBytes(databaseSizeBytesUsed, 2, 'GB')}
                            </span>
                          </div>
                          <div className="grid gap-2 col-span-1">
                            <h5>Total size</h5>
                            <span className="text-lg">{currentDiskSize} GB</span>
                          </div>

                          {reportsAll && (
                            <div className="col-span-2 mt-4">
                              <Button asChild iconRight={<ExternalLinkIcon size={14} />}>
                                <Link
                                  to="/project/$ref/observability/database"
                                  params={{ ref: projectRef }}
                                  hash="database-size-report"
                                >
                                  View detailed summary
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>

                        <div className="col-span-8">
                          <Alert>
                            <InfoIcon size={16} />
                            <AlertTitle>Importing a lot of data?</AlertTitle>
                            <AlertDescription>
                              <Markdown
                                className="max-w-full"
                                content={`
We auto-scale your disk as you need more storage, up to 4 modifications within a rolling 24-hour window.
If you upload more than 1.5x the current size of your storage, your database will go
into read-only mode. If you know how big your database is going to be, you can
manually increase the size here.

Read more about [disk management](${DOCS_URL}/guides/platform/database-size#disk-management) and how to [free up storage space](${DOCS_URL}/guides/platform/database-size#vacuum-operations).
`}
                              />
                            </AlertDescription>
                          </Alert>
                        </div>
                      </div>
                    </div>
                  </div>
                </Panel.Content>
              </Panel>
            </div>
          ) : (
            <Alert>
              <StatusInfoIcon />
              <AlertTitle>
                {hasAccessToDiskSizeConfig === false
                  ? 'Disk size configuration is not available for projects on the Free Plan'
                  : 'Disk size configuration is only available when the spend cap has been disabled'}
              </AlertTitle>
              <AlertDescription>
                {hasAccessToDiskSizeConfig === false ? (
                  <p>
                    If you are intending to use more than 500MB of disk space, then you will need to
                    upgrade to at least the Pro Plan.
                  </p>
                ) : (
                  <p>
                    If you are intending to use more than 8GB of disk space, then you will need to
                    disable your spend cap.
                  </p>
                )}
                <Button asChild className="mt-3">
                  <Link
                    to="/org/$slug/billing"
                    params={{ slug: organization?.slug ?? '_' }}
                    search={{
                      panel:
                        hasAccessToDiskSizeConfig === false ? 'subscriptionPlan' : 'costControl',
                    }}
                    target="_blank"
                  >
                    {hasAccessToDiskSizeConfig === false
                      ? 'Upgrade subscription'
                      : 'Disable spend cap'}
                  </Link>
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </PageSectionContent>
      </PageSection>

      {!isHighAvailability && (
        <DiskSizeConfigurationModal
          visible={showIncreaseDiskSizeModal}
          loading={isUpdatingDiskSize}
          hideModal={setShowIncreaseDiskSizeModal}
        />
      )}
    </>
  )
}
