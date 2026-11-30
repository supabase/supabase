import { SupportCategories } from '@supabase/shared-types/out/constants'
import { Link } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'
import {
  CpuIcon,
  GlobeIcon,
  HistoryIcon,
  LinkIcon,
  CopyIcon,
  HardDriveIcon,
  MessageSquareLockIcon,
  ScrollTextIcon,
  WorkflowIcon,
} from 'lucide-react'
import { Fragment, ReactElement } from 'react'
import { Alert, AlertDescription, AlertTitle, Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { AddonCategory, AddonRow } from './AddonRow'
import {
  countReadReplicas,
  getActiveCountLabel,
  getAdvancedDiskDetail,
  getCustomDomainDisabledReason,
  getIPv4DisabledReason,
  getLowestPaidPrice,
  isPipelinesNotConfiguredError,
  getPitrAlertState,
  getPitrDisabledReason,
  isAdvancedDiskEnabled,
  isComputeAddonEnabled,
  LOG_DRAIN_PRICE_LABEL,
  PIPELINES_PRICE_LABEL,
  SMS_MFA_PRICE_LABEL,
} from './Addons.utils'
import CustomDomainSidePanel from './CustomDomainSidePanel'
import IPv4SidePanel from './IPv4SidePanel'
import PITRSidePanel from './PITRSidePanel'
import {
  getAddons,
  subscriptionHasHipaaAddon,
} from '@/components/interfaces/Billing/Subscription/Subscription.utils'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { HighAvailabilityDisabledSectionNotice } from '@/components/ui/HighAvailability/HighAvailabilityDisabledSectionNotice'
import { InlineLink } from '@/components/ui/InlineLink'
import { ResourceList } from '@/components/ui/Resource/ResourceList'
import { HorizontalShimmerWithIcon } from '@/components/ui/Shimmers'
import { UpgradeToPro } from '@/components/ui/UpgradeToPro'
import { useAuthConfigQuery } from '@/data/auth/auth-config-query'
import { useDiskAttributesQuery } from '@/data/config/disk-attributes-query'
import { useProjectSettingsV2Query } from '@/data/config/project-settings-v2-query'
import { useLogDrainsQuery } from '@/data/log-drains/log-drains-query'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useReplicationPipelinesQuery } from '@/data/replication/pipelines-query'
import { useOrgSubscriptionQuery } from '@/data/subscriptions/org-subscription-query'
import { useProjectAddonsQuery } from '@/data/subscriptions/project-addons-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import {
  useIsAwsCloudProvider,
  useIsHighAvailability,
  useIsOrioleDbInAws,
  useIsProjectActive,
  useSelectedProjectQuery,
} from '@/hooks/misc/useSelectedProject'
import { getComputeCpuLabel, getComputeSizeLabel } from '@/lib/compute-labels'
import { DOCS_URL } from '@/lib/constants'
import { formatCurrency, getDatabaseMajorVersion, getSemanticVersion } from '@/lib/helpers'
import { useAddonsPagePanel } from '@/state/addons-page'

const ADDON_GROUPS = ['Networking', 'Database', 'Observability', 'Auth'] as const

type AddonEntry = {
  id: string
  group: (typeof ADDON_GROUPS)[number]
  isEnabled: boolean
  render: () => ReactElement
}

const PanelActionButton = ({
  label,
  disabledReason,
  onClick,
}: {
  label: string
  disabledReason?: string
  onClick: () => void
}) => (
  <ButtonTooltip
    size="tiny"
    disabled={!!disabledReason}
    onClick={onClick}
    tooltip={{ content: { side: 'bottom', text: disabledReason } }}
  >
    {label}
  </ButtonTooltip>
)

/** Maps a query to the loading/error props of an AddonRow. Failed reads without cached data are errors, not empty results */
const getReadState = (query: { isPending: boolean; isError: boolean; data: unknown }) => ({
  isLoading: query.isPending,
  isError: query.isError && query.data === undefined,
})

/** Monthly price line for an add-on that isn't enabled. Undefined when no paid variant exists, so no placeholder price renders */
const getLowestPriceDetail = (lowestPrice: number | undefined, prefix = '') =>
  lowestPrice !== undefined && lowestPrice > 0
    ? `${prefix}${formatCurrency(lowestPrice)} / month`
    : undefined

const FREE_PLAN_REASON = 'Upgrade to Pro to configure add-ons'

/** Link-style action button that renders as a disabled button when the add-on can't be configured */
const ActionLinkButton = ({
  isDisabled,
  children,
}: {
  isDisabled: boolean
  children: ReactElement
}) => {
  if (isDisabled) {
    return (
      <ButtonTooltip
        size="tiny"
        disabled
        tooltip={{ content: { side: 'bottom', text: FREE_PLAN_REASON } }}
      >
        Configure
      </ButtonTooltip>
    )
  }

  return (
    <Button asChild size="tiny">
      {children}
    </Button>
  )
}

export const Addons = () => {
  const { ref: projectRef } = useParams()
  const { setPanel } = useAddonsPagePanel()
  const isAws = useIsAwsCloudProvider()
  const isProjectActive = useIsProjectActive()
  const isOrioleDbInAws = useIsOrioleDbInAws() === true
  const isHighAvailability = useIsHighAvailability()

  const {
    projectSettingsCustomDomains,
    projectAddonsDedicatedIpv4Address,
    projectSettingsLogDrains,
    databaseReplication,
    infrastructureReadReplicas,
  } = useIsFeatureEnabled([
    'project_settings:custom_domains',
    'project_addons:dedicated_ipv4_address',
    'project_settings:log_drains',
    'database:replication',
    'infrastructure:read_replicas',
  ])

  const { data: selectedOrg } = useSelectedOrganizationQuery()
  const { data: selectedProject } = useSelectedProjectQuery()
  const isBranch = selectedProject?.parent_project_ref
  const isFreePlan = selectedOrg?.plan?.id === 'free'

  const { data: settings } = useProjectSettingsV2Query({ projectRef })
  const { data: subscription } = useOrgSubscriptionQuery({ orgSlug: selectedOrg?.slug })

  const projectUpdateDisabled = useFlag('disableProjectCreationAndUpdate')
  const hasHipaaAddon = subscriptionHasHipaaAddon(subscription) && settings?.is_sensitive === true

  // Only projects of version greater than supabase-postgrest-14.1.0.44 can use PITR
  const sufficientPgVersion =
    // introduced as generatedSemantic version could be < 141044 even if actual version is indeed past it
    // eg. 15.1.1.2 leads to 15112
    getDatabaseMajorVersion(selectedProject?.dbVersion ?? '') > 14 ||
    getSemanticVersion(selectedProject?.dbVersion ?? '') >= 141044

  const {
    data: addons,
    error,
    isPending: isLoading,
    isError,
    isSuccess,
  } = useProjectAddonsQuery({ projectRef })

  const selectedAddons = addons?.selected_addons ?? []
  const { pitr, customDomain, ipv4, computeInstance } = getAddons(selectedAddons)

  // These add-ons are configured on their own pages, so we only read their state here
  const logDrainsQuery = useLogDrainsQuery(
    { ref: projectRef },
    { enabled: projectSettingsLogDrains }
  )
  const pipelinesQuery = useReplicationPipelinesQuery(
    { projectRef },
    // No retries: a project without Pipelines set up errors, which should read as inactive
    { enabled: databaseReplication, retry: false }
  )
  const replicasQuery = useReadReplicasQuery(
    { projectRef },
    { enabled: infrastructureReadReplicas }
  )
  const diskQuery = useDiskAttributesQuery({ projectRef }, { enabled: isAws })
  const authConfigQuery = useAuthConfigQuery({ projectRef })

  const { data: logDrains } = logDrainsQuery
  const { data: pipelinesData } = pipelinesQuery
  const { data: databases } = replicasQuery
  const { data: diskData } = diskQuery
  const { data: authConfig } = authConfigQuery

  // Only the known "Pipelines not configured" response reads as inactive; other failures surface a retry
  const isPipelinesNotConfigured =
    pipelinesQuery.isError && isPipelinesNotConfiguredError(pipelinesQuery.error)
  const pipelinesReadState = isPipelinesNotConfigured
    ? { isLoading: false, isError: false }
    : getReadState(pipelinesQuery)

  const advancedDiskEnabled = isAdvancedDiskEnabled(diskData?.attributes)
  const replicaCount = countReadReplicas(databases ?? [], projectRef)
  const logDrainCount = logDrains?.length ?? 0
  const pipelineCount = pipelinesData?.pipelines.length ?? 0
  const computeSize = computeInstance?.variant.identifier
  const computeEnabled = isComputeAddonEnabled(computeSize)
  const availableAddons = addons?.available_addons ?? []
  const lowestIpv4Price = getLowestPaidPrice(availableAddons, 'ipv4')
  const lowestCustomDomainPrice = getLowestPaidPrice(availableAddons, 'custom_domain')
  const lowestPitrPrice = getLowestPaidPrice(availableAddons, 'pitr')
  const computeMeta = availableAddons
    .find((addon) => addon.type === 'compute_instance')
    ?.variants.find((variant) => variant.identifier === computeSize)?.meta
  const computeDetail = computeEnabled
    ? [
        computeSize ? getComputeCpuLabel(computeSize, computeMeta?.cpu_cores) : undefined,
        computeMeta?.memory_gb ? `${computeMeta.memory_gb} GB` : undefined,
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Provision based'
  const smsMfaEnabled =
    authConfig?.MFA_PHONE_ENROLL_ENABLED === true || authConfig?.MFA_PHONE_VERIFY_ENABLED === true

  const canUpdateIPv4 = settings?.db_ip_addr_config === 'ipv6'

  const ipv4Enabled = ipv4 !== undefined
  const pitrEnabled = pitr !== undefined
  const customDomainEnabled = customDomain !== undefined

  const canOpenIPv4 =
    isAws &&
    isProjectActive &&
    !projectUpdateDisabled &&
    (canUpdateIPv4 || ipv4Enabled) &&
    !isHighAvailability
  // HIPAA projects must have 28-day PITR. Once enabled it is locked; until then it can be enabled.
  const hasHipaaCompliantPitr = pitr?.variant.identifier === 'pitr_28'
  const isPitrLockedByHipaa = hasHipaaAddon && hasHipaaCompliantPitr
  const canOpenPITR =
    isProjectActive &&
    !projectUpdateDisabled &&
    sufficientPgVersion &&
    !isPitrLockedByHipaa &&
    !isOrioleDbInAws &&
    !isHighAvailability
  const canOpenCustomDomain = isProjectActive && !projectUpdateDisabled && !isHighAvailability

  const ipv4DisabledReason = getIPv4DisabledReason({
    isAws,
    isProjectActive,
    projectUpdateDisabled,
    canUpdateIPv4,
    ipv4Enabled,
    isHighAvailability,
  })

  const pitrDisabledReason = getPitrDisabledReason({
    isProjectActive,
    projectUpdateDisabled,
    hasHipaaAddon: isPitrLockedByHipaa,
    sufficientPgVersion,
    isOrioleDbInAws,
    isHighAvailability,
  })

  const customDomainDisabledReason = getCustomDomainDisabledReason({
    isProjectActive,
    projectUpdateDisabled,
    isHighAvailability,
  })
  const pitrAlertState = getPitrAlertState({
    hasHipaaAddon,
    hasHipaaCompliantPitr,
    sufficientPgVersion,
    isOrioleDbInAws,
  })

  const getDisabledReason = (reason?: string) => (isFreePlan ? FREE_PLAN_REASON : reason)

  let pitrAlert = null

  if (pitrAlertState === 'hipaa') {
    pitrAlert = (
      <Alert className="rounded-none border-0 border-b px-6">
        <AlertTitle>PITR cannot be changed with HIPAA</AlertTitle>
        <AlertDescription>
          All projects should have PITR enabled by default and cannot be changed with HIPAA enabled.
        </AlertDescription>
      </Alert>
    )
  } else if (pitrAlertState === 'hipaa-non-compliant') {
    pitrAlert = (
      <Alert variant="warning" className="rounded-none border-0 border-b px-6">
        <AlertTitle>Project is not HIPAA compliant</AlertTitle>
        <AlertDescription>
          Projects with HIPAA enabled must have 28 days of PITR. Enable the 28-day PITR add-on to
          make this project compliant.
        </AlertDescription>
        <div className="mt-4">
          <Button onClick={() => setPanel('pitr')} disabled={!canOpenPITR}>
            Enable 28-day PITR
          </Button>
        </div>
      </Alert>
    )
  } else if (pitrAlertState === 'legacy-project') {
    pitrAlert = (
      <Alert className="rounded-none border-0 border-b px-6">
        <AlertTitle>Your project is too old to enable PITR</AlertTitle>
        <AlertDescription>
          <p className="text-sm leading-normal mb-2">
            Reach out to us via support if you're interested
          </p>
          <Button asChild>
            <SupportLink
              queryParams={{
                projectRef,
                category: SupportCategories.SALES_ENQUIRY,
                subject: 'Project too old old for PITR',
              }}
            >
              Contact support
            </SupportLink>
          </Button>
        </AlertDescription>
      </Alert>
    )
  } else if (pitrAlertState === 'orioledb') {
    pitrAlert = (
      <Alert className="rounded-none border-0 border-b px-6">
        <AlertTitle>PITR not supported</AlertTitle>
        <AlertDescription>Point in time recovery is not supported with OrioleDB</AlertDescription>
      </Alert>
    )
  }

  const allEntries: (AddonEntry | false)[] = [
    projectAddonsDedicatedIpv4Address && {
      id: 'ipv4',
      group: 'Networking',
      isEnabled: ipv4Enabled,
      render: () => (
        <AddonRow
          icon={<GlobeIcon size={16} strokeWidth={1.5} />}
          title="Dedicated IPv4 address"
          description="Reserve a dedicated IPv4 address for your project."
          docsUrl={`${DOCS_URL}/guides/platform/ipv4-address`}
          isEnabled={ipv4Enabled}
          status={ipv4Enabled ? 'Enabled' : undefined}
          detail={
            ipv4Enabled
              ? `${formatCurrency(ipv4.variant.price)} / month`
              : getLowestPriceDetail(lowestIpv4Price, 'from ')
          }
          action={
            <PanelActionButton
              label="Configure"
              disabledReason={getDisabledReason(canOpenIPv4 ? undefined : ipv4DisabledReason)}
              onClick={() => setPanel('ipv4')}
            />
          }
        />
      ),
    },
    projectSettingsCustomDomains && {
      id: 'custom-domain',
      group: 'Networking',
      isEnabled: customDomainEnabled,
      render: () => (
        <AddonRow
          icon={<LinkIcon size={16} strokeWidth={1.5} />}
          title="Custom domain"
          description="Serve your project on your own domain name."
          docsUrl={`${DOCS_URL}/guides/platform/custom-domains`}
          isEnabled={customDomainEnabled}
          status={customDomainEnabled ? 'Enabled' : undefined}
          detail={
            customDomainEnabled
              ? `${formatCurrency(customDomain.variant.price)} / month`
              : getLowestPriceDetail(lowestCustomDomainPrice)
          }
          action={
            <PanelActionButton
              label="Configure"
              disabledReason={getDisabledReason(
                canOpenCustomDomain ? undefined : customDomainDisabledReason
              )}
              onClick={() => setPanel('customDomain')}
            />
          }
        />
      ),
    },
    {
      id: 'compute',
      group: 'Database',
      isEnabled: computeEnabled,
      render: () => (
        <AddonRow
          icon={<CpuIcon size={16} strokeWidth={1.5} />}
          title="Compute size"
          description="Choose the CPU and memory available to your database."
          docsUrl={`${DOCS_URL}/guides/platform/compute-and-disk`}
          isEnabled={computeEnabled}
          status={computeEnabled ? (getComputeSizeLabel(computeSize) ?? 'Enabled') : undefined}
          detail={computeDetail}
          action={
            <ActionLinkButton isDisabled={isFreePlan}>
              <Link
                to="/project/$ref/settings/infrastructure"
                params={{ ref: projectRef ?? '' }}
                hash="compute"
              >
                Configure
              </Link>
            </ActionLinkButton>
          }
        />
      ),
    },
    infrastructureReadReplicas && {
      id: 'read-replicas',
      group: 'Database',
      isEnabled: replicaCount > 0,
      render: () => (
        <AddonRow
          icon={<CopyIcon size={16} strokeWidth={1.5} />}
          title="Read replicas"
          description="Deploy read-only copies of your database across regions."
          docsUrl={`${DOCS_URL}/guides/platform/read-replicas`}
          isEnabled={replicaCount > 0}
          {...getReadState(replicasQuery)}
          status={replicaCount > 0 ? getActiveCountLabel(replicaCount) : undefined}
          detail="Billed per replica"
          action={
            <ActionLinkButton isDisabled={isFreePlan}>
              <Link
                to="/project/$ref/settings/infrastructure"
                params={{ ref: projectRef ?? '' }}
                hash="read-replicas"
              >
                Configure
              </Link>
            </ActionLinkButton>
          }
        />
      ),
    },
    {
      id: 'pitr',
      group: 'Database',
      isEnabled: pitrEnabled,
      render: () => (
        <>
          <AddonRow
            icon={<HistoryIcon size={16} strokeWidth={1.5} />}
            title="Point in time recovery"
            description="Restore your database to a specific moment in the past."
            docsUrl={`${DOCS_URL}/guides/platform/backups#point-in-time-recovery`}
            isEnabled={pitrEnabled}
            status={pitrEnabled ? 'Enabled' : undefined}
            detail={
              pitrEnabled
                ? `${formatCurrency(pitr.variant.price)} / month`
                : getLowestPriceDetail(lowestPitrPrice, 'from ')
            }
            action={
              <PanelActionButton
                label="Configure"
                disabledReason={getDisabledReason(canOpenPITR ? undefined : pitrDisabledReason)}
                onClick={() => setPanel('pitr')}
              />
            }
          />
          {pitrAlert}
        </>
      ),
    },
    isAws && {
      id: 'advanced-disk',
      group: 'Database',
      isEnabled: advancedDiskEnabled,
      render: () => (
        <AddonRow
          icon={<HardDriveIcon size={16} strokeWidth={1.5} />}
          title="Advanced Disk"
          description="Provision IOPS and throughput, or configure a high-performance disk."
          docsUrl={`${DOCS_URL}/guides/platform/compute-and-disk#disk`}
          isEnabled={advancedDiskEnabled}
          {...getReadState(diskQuery)}
          status={advancedDiskEnabled ? 'Enabled' : undefined}
          detail={getAdvancedDiskDetail(diskData?.attributes)}
          action={
            <ActionLinkButton isDisabled={isFreePlan}>
              <Link
                to="/project/$ref/settings/infrastructure"
                params={{ ref: projectRef ?? '' }}
                hash="advanced"
              >
                Configure
              </Link>
            </ActionLinkButton>
          }
        />
      ),
    },
    databaseReplication && {
      id: 'pipelines',
      group: 'Database',
      isEnabled: pipelineCount > 0,
      render: () => (
        <AddonRow
          icon={<WorkflowIcon size={16} strokeWidth={1.5} />}
          title="Pipelines"
          description="Replicate database changes to external destinations."
          docsUrl={`${DOCS_URL}/guides/database/replication/pipelines`}
          isEnabled={pipelineCount > 0}
          {...pipelinesReadState}
          status={pipelineCount > 0 ? getActiveCountLabel(pipelineCount) : undefined}
          detail={PIPELINES_PRICE_LABEL}
          action={
            <ActionLinkButton isDisabled={isFreePlan}>
              <Link to="/project/$ref/database/pipelines" params={{ ref: projectRef ?? '' }}>
                Configure
              </Link>
            </ActionLinkButton>
          }
        />
      ),
    },
    projectSettingsLogDrains && {
      id: 'log-drains',
      group: 'Observability',
      isEnabled: logDrainCount > 0,
      render: () => (
        <AddonRow
          icon={<ScrollTextIcon size={16} strokeWidth={1.5} />}
          title="Log drains"
          description="Send your project logs to external destinations."
          docsUrl={`${DOCS_URL}/guides/telemetry/log-drains`}
          isEnabled={logDrainCount > 0}
          {...getReadState(logDrainsQuery)}
          status={logDrainCount > 0 ? getActiveCountLabel(logDrainCount) : undefined}
          detail={LOG_DRAIN_PRICE_LABEL}
          action={
            <ActionLinkButton isDisabled={isFreePlan}>
              <Link to="/project/$ref/settings/log-drains" params={{ ref: projectRef ?? '' }}>
                Configure
              </Link>
            </ActionLinkButton>
          }
        />
      ),
    },
    {
      id: 'sms-mfa',
      group: 'Auth',
      isEnabled: smsMfaEnabled,
      render: () => (
        <AddonRow
          icon={<MessageSquareLockIcon size={16} strokeWidth={1.5} />}
          title="Advanced Multi-Factor Auth - SMS"
          description="Let users verify sign-ins with a code sent by SMS."
          docsUrl={`${DOCS_URL}/guides/auth/auth-mfa/phone`}
          isEnabled={smsMfaEnabled}
          {...getReadState(authConfigQuery)}
          status={smsMfaEnabled ? 'Enabled' : undefined}
          detail={SMS_MFA_PRICE_LABEL}
          action={
            <ActionLinkButton isDisabled={isFreePlan}>
              <Link to="/project/$ref/auth/mfa" params={{ ref: projectRef ?? '' }} hash="sms-mfa">
                Configure
              </Link>
            </ActionLinkButton>
          }
        />
      ),
    },
  ]
  const entries = allEntries.filter((entry) => entry !== false)
  const activeEntries = entries.filter((entry) => entry.isEnabled)
  const availableGroups = ADDON_GROUPS.map((group) => ({
    group,
    entries: entries.filter((entry) => entry.group === group && !entry.isEnabled),
  })).filter(({ entries: groupEntries }) => groupEntries.length > 0)

  return (
    <PageContainer size="default">
      <div className="grid pb-16 @4xl:grid-cols-[minmax(0,1fr)_15rem] @4xl:gap-x-12">
        <div className="min-w-0">
          <div className="flex flex-col gap-4 pt-12 empty:hidden">
            {isFreePlan && (
              <UpgradeToPro
                primaryText="Upgrade to Pro to use add-ons"
                secondaryText="Add-ons aren't available on the Free plan. Upgrade to configure compute, backups, networking and more."
                source="addons"
              />
            )}
            <HighAvailabilityDisabledSectionNotice
              title="Add-ons unavailable on High Availability projects"
              description="We're working to bring add-ons to High Availability projects. Contact support if this is blocking your work."
            />
            {isBranch && (
              <Admonition
                type="default"
                title="You are currently on a preview branch of your project"
              >
                Updating add-ons here will only apply to this preview branch. To manage add-ons for
                your main branch, please visit the{' '}
                <InlineLink href={`/project/${selectedProject.parent_project_ref}/settings/addons`}>
                  main branch
                </InlineLink>
                .
              </Admonition>
            )}
          </div>

          {/* Always mounted so screen readers register the region before its text changes */}
          <div role="status" aria-live="polite" className="sr-only">
            {isSuccess &&
              `Add-ons loaded. ${activeEntries.length} ${activeEntries.length === 1 ? 'add-on' : 'add-ons'} active.`}
          </div>

          {isLoading && (
            <PageSection>
              <PageSectionContent>
                <ResourceList>
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
                    >
                      <div className="shimmering-loader size-8 shrink-0 rounded-lg" />
                      <div className="flex-1">
                        <HorizontalShimmerWithIcon />
                      </div>
                    </div>
                  ))}
                </ResourceList>
              </PageSectionContent>
            </PageSection>
          )}

          {isError && (
            <PageSection>
              <PageSectionContent>
                <AlertError error={error} subject="Failed to retrieve project add-ons" />
              </PageSectionContent>
            </PageSection>
          )}

          {isSuccess && activeEntries.length > 0 && (
            <PageSection>
              <PageSectionMeta>
                <PageSectionSummary>
                  <PageSectionTitle>Active</PageSectionTitle>
                </PageSectionSummary>
              </PageSectionMeta>
              <PageSectionContent>
                <ResourceList>
                  {activeEntries.map((entry) => (
                    <Fragment key={entry.id}>{entry.render()}</Fragment>
                  ))}
                </ResourceList>
              </PageSectionContent>
            </PageSection>
          )}

          {isSuccess && availableGroups.length > 0 && (
            <PageSection>
              <PageSectionMeta>
                <PageSectionSummary>
                  <PageSectionTitle>Available</PageSectionTitle>
                </PageSectionSummary>
              </PageSectionMeta>
              <PageSectionContent className="flex flex-col gap-4">
                {availableGroups.map(({ group, entries: groupEntries }) => (
                  <AddonCategory key={group} label={group}>
                    {groupEntries.map((entry) => (
                      <Fragment key={entry.id}>{entry.render()}</Fragment>
                    ))}
                  </AddonCategory>
                ))}
              </PageSectionContent>
            </PageSection>
          )}
        </div>

        <aside aria-label="Billing" className="flex flex-col gap-3 @4xl:pt-12">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm text-foreground">Billed by the hour</h2>
            <p className="text-sm text-foreground-light">
              Add-ons are charged with your plan at the end of each billing cycle. Remove one and
              you stop paying for it.
            </p>
          </div>
          {/* The upcoming invoice breakdown only renders for paid plans */}
          {isFreePlan ? (
            <Link
              to="/org/$slug/billing"
              params={{ slug: selectedOrg?.slug ?? '_' }}
              className="text-link self-start text-sm"
            >
              Organization billing
            </Link>
          ) : (
            <Link
              to="/org/$slug/billing"
              params={{ slug: selectedOrg?.slug ?? '_' }}
              hash="breakdown"
              className="text-link self-start text-sm"
            >
              View upcoming invoice
            </Link>
          )}
        </aside>
      </div>

      {!isHighAvailability && (
        <>
          <PITRSidePanel />
          <CustomDomainSidePanel />
          <IPv4SidePanel />
        </>
      )}
    </PageContainer>
  )
}
