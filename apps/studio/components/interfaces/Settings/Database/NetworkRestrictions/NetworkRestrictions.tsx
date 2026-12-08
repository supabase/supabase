import { useParams } from 'common'
import { AlertCircleIcon, ChevronDownIcon, LockIcon } from 'lucide-react'
import { useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import {
  PageSection,
  PageSectionAside,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { AddRestrictionModal } from './AddRestrictionModal'
import AllowAllModal from './AllowAllModal'
import DisallowAllModal from './DisallowAllModal'
import { InvalidRestrictionsNotice } from './InvalidRestrictionsNotice'
import { getRestrictionIssues, isApplyingRestrictions } from './NetworkRestrictions.utils'
import { NetworkRestrictionsReview } from './NetworkRestrictionsReview'
import RemoveRestrictionModal from './RemoveRestrictionModal'
import { RestrictionRow } from './RestrictionRow'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DocsButton } from '@/components/ui/DocsButton'
import {
  getUnsupportedCapabilityTitle,
  UnsupportedCapabilityNotice,
} from '@/components/ui/ProjectCapability/UnsupportedCapabilityNotice'
import { useNetworkRestrictionsQuery } from '@/data/network-restrictions/network-restrictions-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useIsAwsK8sCloudProvider, useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { DOCS_URL } from '@/lib/constants'

const AWS_K8S_DISABLED_TITLE = 'Network restrictions are not yet supported on this project'

interface AccessButtonProps {
  disabled: boolean
  disabledTooltip?: string
  onClick: (value: boolean) => void
}

const getDisabledTooltip = (disabled: boolean, disabledTooltip?: string) =>
  disabled ? disabledTooltip : undefined

const AllowAllAccessButton = ({ disabled, disabledTooltip, onClick }: AccessButtonProps) => (
  <ButtonTooltip
    disabled={disabled}
    onClick={() => onClick(true)}
    tooltip={{
      content: {
        side: 'bottom',
        text: getDisabledTooltip(disabled, disabledTooltip),
      },
    }}
  >
    Allow all access
  </ButtonTooltip>
)

const DisallowAllAccessButton = ({ disabled, disabledTooltip, onClick }: AccessButtonProps) => (
  <ButtonTooltip
    disabled={disabled}
    onClick={() => onClick(true)}
    tooltip={{
      content: {
        side: 'bottom',
        text: getDisabledTooltip(disabled, disabledTooltip),
      },
    }}
  >
    Restrict all access
  </ButtonTooltip>
)

export const NetworkRestrictions = () => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const { isSupported: isNetworkRestrictionsSupported } =
    useProjectCapability('networkRestrictions')
  const { projectType } = useSelectedProjectType()
  const isUnsupportedType = !isNetworkRestrictionsSupported
  const isAwsK8s = useIsAwsK8sCloudProvider()
  const [isAddingAddress, setIsAddingAddress] = useState<undefined | 'IPv4' | 'IPv6'>()
  const [isAllowingAll, setIsAllowingAll] = useState(false)
  const [isDisallowingAll, setIsDisallowingAll] = useState(false)
  const [selectedRestrictionToRemove, setSelectedRestrictionToRemove] = useState<string>()

  const { data, isPending: isLoading } = useNetworkRestrictionsQuery(
    { projectRef: ref },
    {
      enabled: Boolean(project),
      refetchInterval: (query) =>
        query.state.data !== undefined && isApplyingRestrictions(query.state.data) ? 3000 : false,
    }
  )
  const { can: canUpdateNetworkRestrictions } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_NETWORK_RESTRICTIONS_WRITE
  )

  const isSectionDisabled = isUnsupportedType || isAwsK8s || !canUpdateNetworkRestrictions
  const sectionDisabledReason = isUnsupportedType
    ? getUnsupportedCapabilityTitle(projectType.unavailableOn, 'Network restrictions')
    : isAwsK8s
      ? AWS_K8S_DISABLED_TITLE
      : 'You need additional permissions to update network restrictions'

  const hasAccessToRestrictions = data?.entitlement === 'allowed'
  const ipv4Restrictions = data?.config?.dbAllowedCidrs ?? []
  const ipv6Restrictions = data?.config?.dbAllowedCidrsV6 ?? []
  const restrictedIps = ipv4Restrictions.concat(ipv6Restrictions)
  const restrictionStatus = data?.status ?? ''

  const isApplying = data !== undefined && isApplyingRestrictions(data)
  const hasApplyError = restrictionStatus === 'stored' && !isApplying
  const isUninitialized = restrictedIps.length === 0 && restrictionStatus.length === 0
  const isAllowedAll = restrictedIps.includes('0.0.0.0/0') && restrictedIps.includes('::/0')
  const isDisallowedAll = restrictedIps.length === 0

  const pendingConfig = data?.pending_config
  const pendingRequestedAt = data?.pending_requested_at
  const restrictionIssues = getRestrictionIssues(restrictedIps)
  const hasInvalidRestrictions = restrictionIssues.some((issue) => issue !== undefined)
  const canShowRestrictions = !isUnsupportedType && !isAwsK8s && !isLoading

  // A change in review has to be applied or discarded before the list can be edited
  const getAddDisabledReason = () => {
    if (isSectionDisabled) return sectionDisabledReason
    if (pendingConfig !== undefined) return 'Apply or discard the change in review first'
    if (hasInvalidRestrictions) return 'Fix the invalid entries first'
    return undefined
  }
  const addDisabledReason = getAddDisabledReason()

  if (!hasAccessToRestrictions) return null

  return (
    <>
      <PageSection id="network-restrictions">
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Network restrictions</PageSectionTitle>
          </PageSectionSummary>
          <PageSectionAside className="flex items-center gap-x-2">
            <DocsButton href={`${DOCS_URL}/guides/platform/network-restrictions`} />
            {addDisabledReason !== undefined ? (
              <ButtonTooltip
                disabled
                variant="primary"
                tooltip={{
                  content: {
                    side: 'bottom',
                    text: addDisabledReason,
                  },
                }}
              >
                Add restriction
              </ButtonTooltip>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="primary"
                    disabled={isSectionDisabled}
                    iconRight={<ChevronDownIcon size={14} />}
                  >
                    Add restriction
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom" className="w-48">
                  <DropdownMenuItem
                    key="IPv4"
                    disabled={isLoading}
                    onClick={() => setIsAddingAddress('IPv4')}
                  >
                    <p className="block text-foreground">Add IPv4 restriction</p>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    key="IPv6"
                    disabled={isLoading}
                    onClick={() => setIsAddingAddress('IPv6')}
                  >
                    <p className="block text-foreground">Add IPv6 restriction</p>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </PageSectionAside>
        </PageSectionMeta>
        <PageSectionContent>
          {isUnsupportedType && (
            <div className="mb-4">
              <UnsupportedCapabilityNotice
                capability="networkRestrictions"
                feature="Network restrictions"
              />
            </div>
          )}
          {!isUnsupportedType && isAwsK8s && (
            <div className="mb-4">
              <Admonition type="default" title={AWS_K8S_DISABLED_TITLE} />
            </div>
          )}
          {!isUnsupportedType && !isAwsK8s && isLoading && (
            <Card>
              <CardContent>
                <div className="space-y-2">
                  <ShimmeringLoader />
                  <ShimmeringLoader className="w-[70%]" />
                  <ShimmeringLoader className="w-[50%]" />
                </div>
              </CardContent>
            </Card>
          )}
          {canShowRestrictions &&
            pendingConfig !== undefined &&
            pendingRequestedAt !== undefined &&
            ref !== undefined && (
              <NetworkRestrictionsReview
                projectRef={ref}
                enforced={{ ipv4: ipv4Restrictions, ipv6: ipv6Restrictions }}
                pending={{
                  ipv4: pendingConfig.dbAllowedCidrs ?? [],
                  ipv6: pendingConfig.dbAllowedCidrsV6 ?? [],
                }}
                requestedAt={pendingRequestedAt}
                disabledReason={getDisabledTooltip(isSectionDisabled, sectionDisabledReason)}
              />
            )}
          {canShowRestrictions && pendingConfig === undefined && hasApplyError && (
            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <AlertCircleIcon
                        size={20}
                        strokeWidth={1.5}
                        className="text-foreground-light"
                      />
                      <p className="text-sm">
                        Your network restrictions were not applied correctly
                      </p>
                    </div>
                    <p className="text-sm text-foreground-light">
                      Please try to add your network restrictions again
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AllowAllAccessButton
                      disabled={isSectionDisabled}
                      disabledTooltip={sectionDisabledReason}
                      onClick={setIsAllowingAll}
                    />
                    <DisallowAllAccessButton
                      disabled={isSectionDisabled}
                      disabledTooltip={sectionDisabledReason}
                      onClick={setIsDisallowingAll}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          {canShowRestrictions && pendingConfig === undefined && !hasApplyError && (
            <>
              {isApplying && (
                <div className="mb-4">
                  <Admonition
                    type="default"
                    title="Applying network restrictions"
                    description="Your database enforces the list below once it's applied, usually within a few seconds."
                  />
                </div>
              )}
              {hasInvalidRestrictions && ref !== undefined && (
                <div className="mb-4">
                  <InvalidRestrictionsNotice
                    projectRef={ref}
                    ipv4={ipv4Restrictions}
                    ipv6={ipv6Restrictions}
                    disabledReason={getDisabledTooltip(isSectionDisabled, sectionDisabledReason)}
                  />
                </div>
              )}
              <Card>
                {isUninitialized || isAllowedAll ? (
                  <CardContent className="flex items-center justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="space-y-0.5">
                        <p className="text-foreground text-sm">
                          Your database can be accessed by all IP addresses
                        </p>
                        <p className="text-foreground-light text-sm">
                          You may start limiting access to your database by adding a network
                          restriction.
                        </p>
                      </div>
                    </div>
                    <div>
                      <DisallowAllAccessButton
                        disabled={isSectionDisabled}
                        disabledTooltip={sectionDisabledReason}
                        onClick={setIsDisallowingAll}
                      />
                    </div>
                  </CardContent>
                ) : isDisallowedAll ? (
                  <CardContent className="flex items-center justify-between">
                    <div className="flex items-start space-x-4">
                      <LockIcon size={20} className="text-foreground-light" strokeWidth={1.5} />
                      <div className="space-y-1">
                        <p className="text-foreground-light text-sm">
                          Your database <span className="text-amber-900 opacity-80">cannot</span> be
                          accessed externally
                        </p>
                        <p className="text-foreground-light text-sm">
                          All external IP addresses have been disallowed from accessing your
                          project's database.
                        </p>
                        <p className="text-foreground-light text-sm">
                          Note: Restrictions only apply to your database, and not to Supabase
                          services
                        </p>
                      </div>
                    </div>
                    <div>
                      <AllowAllAccessButton
                        disabled={isSectionDisabled}
                        disabledTooltip={sectionDisabledReason}
                        onClick={setIsAllowingAll}
                      />
                    </div>
                  </CardContent>
                ) : (
                  <>
                    <CardHeader className="md:flex-row md:items-center justify-between">
                      <CardDescription className="text-foreground-light">
                        <p>Only the following IP addresses have access to your database.</p>
                        <p>
                          You may remove all of them to allow all IP addresses to have access to
                          your database.
                        </p>
                        <p>
                          Note: Restrictions only apply to your database, and not to Supabase
                          services
                        </p>
                      </CardDescription>
                      <div className="flex items-center space-x-2">
                        <AllowAllAccessButton
                          disabled={isSectionDisabled}
                          disabledTooltip={sectionDisabledReason}
                          onClick={setIsAllowingAll}
                        />
                        <DisallowAllAccessButton
                          disabled={isSectionDisabled}
                          disabledTooltip={sectionDisabledReason}
                          onClick={setIsDisallowingAll}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="py-0">
                      <div className="divide-y">
                        {restrictedIps.map((ip, index) => (
                          <RestrictionRow
                            key={`${ip}-${index}`}
                            entry={ip}
                            type={ipv4Restrictions.includes(ip) ? 'IPv4' : 'IPv6'}
                            issue={restrictionIssues[index]}
                            actions={
                              <ButtonTooltip
                                disabled={isSectionDisabled}
                                onClick={() => setSelectedRestrictionToRemove(ip)}
                                tooltip={{
                                  content: {
                                    side: 'bottom',
                                    text: getDisabledTooltip(
                                      isSectionDisabled,
                                      sectionDisabledReason
                                    ),
                                  },
                                }}
                              >
                                Remove
                              </ButtonTooltip>
                            }
                          />
                        ))}
                      </div>
                    </CardContent>
                  </>
                )}
              </Card>
            </>
          )}
        </PageSectionContent>
      </PageSection>

      <AllowAllModal visible={isAllowingAll} onClose={() => setIsAllowingAll(false)} />
      <DisallowAllModal visible={isDisallowingAll} onClose={() => setIsDisallowingAll(false)} />

      <AddRestrictionModal
        type={isAddingAddress}
        hasOverachingRestriction={isAllowedAll || isDisallowedAll}
        onClose={() => setIsAddingAddress(undefined)}
      />
      <RemoveRestrictionModal
        visible={selectedRestrictionToRemove !== undefined}
        selectedRestriction={selectedRestrictionToRemove}
        onClose={() => setSelectedRestrictionToRemove(undefined)}
      />
    </>
  )
}
