import { useConsentState, useFeatureFlags, useParams } from 'common'
import type { FreeProjectLimitWarningExperimentExposedEvent } from 'common/telemetry-constants'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { Card, CardContent } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { ExceedFreeProjectLimitMembers } from '@/components/ui/ExceedFreeProjectLimitMembers'
import { FreeProjectLimitActions } from '@/components/ui/FreeProjectLimitActions'
import { InlineLink } from '@/components/ui/InlineLink'
import Panel from '@/components/ui/Panel'
import { UpgradePlanButton } from '@/components/ui/UpgradePlanButton'
import type { MemberWithFreeProjectLimit } from '@/data/organizations/free-project-limit-check-query'
import { useOrganizationMembersQuery } from '@/data/organizations/organization-members-query'
import { usePHFlag } from '@/hooks/ui/useFlag'
import { DOCS_URL } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'

const EXPERIMENT_ID = 'freeProjectLimitWarning'
const FLAGS_TIMEOUT_MS = 3000

type Variant = FreeProjectLimitWarningExperimentExposedEvent['properties']['variant']

interface FreeProjectLimitWarningProps {
  membersExceededLimit: readonly MemberWithFreeProjectLimit[]
}

const ControlWarning = ({ membersExceededLimit }: FreeProjectLimitWarningProps) => {
  const { slug } = useParams()
  const { data: orgMembers } = useOrganizationMembersQuery({ slug })
  const hasMultipleMembers = (orgMembers ?? []).filter((member) => !member.invited_id).length > 1

  return (
    <Admonition
      type="default"
      title="Unable to create project under Free Plan organization"
      description={
        <div className="space-y-3">
          <p className="text-sm leading-normal">
            Owners and administrators are limited in how many active Free Plan projects they can
            have across all organizations.
          </p>

          <ExceedFreeProjectLimitMembers
            membersExceededLimit={membersExceededLimit}
            source="freeProjectLimitWarningOrgLink"
          />

          <FreeProjectLimitActions
            goal="create a free project in this organization"
            hasMultipleMembers={hasMultipleMembers}
          />

          <div className="mt-4">
            <UpgradePlanButton
              source="freeProjectLimitWarning"
              featureProposition="create more projects"
            />
          </div>
        </div>
      }
    />
  )
}

const PreviousWarning = ({ membersExceededLimit }: FreeProjectLimitWarningProps) => (
  <Admonition
    type="default"
    title="The organization has members who have exceeded their free project limits"
    description={
      <div className="space-y-3">
        <p className="text-sm leading-normal">
          The following members have reached their maximum limits for the number of active free plan
          projects within organizations where they are an administrator or owner:
        </p>
        <ul className="pl-5 list-disc">
          {membersExceededLimit.map((member, idx: number) => (
            <li key={`member-${idx}`}>
              {`${member.username || member.primary_email} (Limit: ${member.free_project_limit} free projects)`}
            </li>
          ))}
        </ul>
        <p className="text-sm leading-normal">
          These members will need to delete or pause one or more of these projects, or upgrade the
          organizations they belong to, before you're able to create a free project within this
          organization.
        </p>

        <UpgradePlanButton
          source="freeProjectLimitWarning"
          featureProposition="create more projects"
        />
      </div>
    }
  />
)

const TransferProjectOption = () => (
  <p>
    You can also{' '}
    <InlineLink href={`${DOCS_URL}/guides/platform/project-transfer`}>
      transfer a project
    </InlineLink>{' '}
    under this organization to a Free Plan organization and{' '}
    <InlineLink href={`${DOCS_URL}/guides/platform/free-project-pausing`}>pause it</InlineLink>.
  </p>
)

const UpgradeFirstWarning = ({ membersExceededLimit }: FreeProjectLimitWarningProps) => (
  <Admonition
    type="default"
    title="Free project limit reached"
    description={
      <div className="space-y-4">
        <p>
          Owners and administrators can only have a limited number of active free projects across
          all organizations.
        </p>

        <div className="space-y-3">
          <div>
            <p className="font-medium text-foreground">Upgrade this organization to Pro</p>
            <p>
              Pro starts at <span translate="no">$25/month</span> and covers one project on Micro
              compute. Every other active project in this organization costs from{' '}
              <span translate="no">$10/month</span>.
            </p>
          </div>
          <UpgradePlanButton
            source="freeProjectLimitWarning"
            featureProposition="create more projects"
          />
        </div>

        <div className="space-y-3 border-t pt-4">
          <div>
            <p className="font-medium text-foreground">Or stay on the Free Plan</p>
            <p>
              Pause or delete active projects until each listed member is under their limit, then
              come back to create a new one.
            </p>
            <TransferProjectOption />
          </div>
          <ExceedFreeProjectLimitMembers
            membersExceededLimit={membersExceededLimit}
            source="freeProjectLimitWarningOrgLink"
          />
        </div>
      </div>
    }
  />
)

const EqualChoicesWarning = ({ membersExceededLimit }: FreeProjectLimitWarningProps) => (
  <Admonition
    type="default"
    title="Free project limit reached"
    description={
      <div className="space-y-3">
        <p>Choose how to continue:</p>

        <div className="grid gap-3 md:grid-cols-2">
          <Card>
            <CardContent className="space-y-3">
              <div>
                <p className="font-medium text-foreground">Upgrade to Pro</p>
                <p>
                  From <span translate="no">$25/month</span>. Covers one project on Micro compute.
                  Other projects from <span translate="no">$10/month</span> each.
                </p>
              </div>
              <UpgradePlanButton
                source="freeProjectLimitWarning"
                featureProposition="create more projects"
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="font-medium text-foreground">Stay on Free</p>
              <p>Pause or delete active projects until each listed member is under their limit.</p>
              <TransferProjectOption />
            </CardContent>
          </Card>
        </div>

        <ExceedFreeProjectLimitMembers
          membersExceededLimit={membersExceededLimit}
          source="freeProjectLimitWarningOrgLink"
        />
      </div>
    }
  />
)

const WARNINGS: Record<Variant, ComponentType<FreeProjectLimitWarningProps>> = {
  control: ControlWarning,
  previous: PreviousWarning,
  upgrade_first: UpgradeFirstWarning,
  equal_choices: EqualChoicesWarning,
}

const isVariant = (value: unknown): value is Variant =>
  typeof value === 'string' && Object.hasOwn(WARNINGS, value)

export const FreeProjectLimitWarning = ({ membersExceededLimit }: FreeProjectLimitWarningProps) => {
  const flagValue = usePHFlag<string | false>(EXPERIMENT_ID)
  const { hasFlagsForSignedInUser } = useFeatureFlags()
  const { hasAccepted: hasAcceptedAnalytics } = useConsentState()
  const track = useTrack()

  // Held for the life of the mount: a later flag refetch must not swap the arm the user already saw.
  const [assignment, setAssignment] = useState<Variant | 'not_enrolled' | null>(null)
  if (assignment === null && hasFlagsForSignedInUser) {
    setAssignment(isVariant(flagValue) ? flagValue : 'not_enrolled')
  }

  // This warning is the only explanation for the blocked form, so stalled flags must not hide it.
  useEffect(() => {
    if (assignment !== null) return
    const timeout = setTimeout(() => setAssignment('not_enrolled'), FLAGS_TIMEOUT_MS)
    return () => clearTimeout(timeout)
  }, [assignment])

  const hasTrackedExposure = useRef(false)
  useEffect(() => {
    if (assignment === null || assignment === 'not_enrolled' || !hasAcceptedAnalytics) return
    if (hasTrackedExposure.current) return
    hasTrackedExposure.current = true
    track('free_project_limit_warning_experiment_exposed', { variant: assignment })
  }, [assignment, hasAcceptedAnalytics, track])

  if (assignment === null) return null

  const Warning = assignment === 'not_enrolled' ? ControlWarning : WARNINGS[assignment]

  return (
    <Panel.Content>
      <Warning membersExceededLimit={membersExceededLimit} />
    </Panel.Content>
  )
}
