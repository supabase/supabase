import { EmailLayout } from '../components/Layout'
import { Button, Heading, Hr, Mono, Section, Text } from '../components/Primitives'
import { ComputeQuotaMeters } from '../components/ComputeQuotaMeters'
import { Callout, ProjectUsageTable } from '../components/UsageMeter'
import { theme } from '../theme'
import {
  billingUrl,
  formatHours,
  leadingAllowance,
  PREVIEW_QUOTA,
  usageUrl,
  type ComputeQuotaProps,
  type EmailTemplate,
} from './shared'

interface ComputeQuotaStoppedProps extends ComputeQuotaProps {
  stoppedInstances: number
  /** Formatted date the next cycle starts and instances resume. */
  resumesOn: string
}

/**
 * The only Compute email that describes something already broken. Spend cap on means the
 * quota is a hard stop, so this is an outage notice, not a usage notice — it leads with what
 * stopped and what restores it, and the usage detail comes after.
 */
const ComputeQuotaStopped = (props: ComputeQuotaStoppedProps) => {
  const { organizationName, organizationSlug, planName, projects, stoppedInstances, resumesOn } =
    props
  const lead = leadingAllowance(props)

  return (
    <EmailLayout
      preview={`${stoppedInstances} instances stopped. Raise the spend cap or upgrade to start them again.`}
      organizationName={organizationName}
      footerNote="Sent once, when instances stop."
    >
      <Section>
        <Heading>Compute instances have stopped</Heading>
        <Text muted>
          {organizationName} used all {formatHours(lead.included, lead.unit)} included in the{' '}
          {planName}. The spend cap is on, so Compute stops at the included amount rather than
          billing the overage.
        </Text>

        <Callout tone="destructive">
          <strong>{stoppedInstances} instances are not running.</strong> Requests to them fail until
          the quota resets on {resumesOn}, the spend cap is turned off, or the plan changes.
        </Callout>

        <Button href={billingUrl(organizationSlug)}>Review billing</Button>
        <Text small muted>
          Turning the spend cap off starts the instances again and bills Compute past the quota at
          the overage rate.
        </Text>

        <Hr />

        <ComputeQuotaMeters {...props} tone="destructive" threshold={1} />

        <Hr />

        <Text small muted>
          Where it went
        </Text>
        <ProjectUsageTable rows={projects} />

        <Text small muted>
          Instances that never suspend consume the quota continuously. Check whether anything is
          running as a <Mono>private</Mono> instance that does not need to be, and see the{' '}
          <a href={usageUrl(organizationSlug)} style={{ color: theme.foregroundLight }}>
            usage breakdown
          </a>{' '}
          for the full picture.
        </Text>
      </Section>
    </EmailLayout>
  )
}

export const computeQuotaStopped: EmailTemplate<ComputeQuotaStoppedProps> = {
  id: 'compute-quota-stopped',
  trigger:
    'vCPU-hours or GB-hours reach their included amount with the spend cap on, so instances are suspended. Sent immediately, once.',
  subject: ({ organizationName }) => `Compute instances stopped on ${organizationName}`,
  Template: ComputeQuotaStopped,
  previewProps: {
    ...PREVIEW_QUOTA,
    usedVcpuHours: 500 / 60,
    usedGbHours: 12.4,
    stoppedInstances: 6,
    resumesOn: '[cycleEndDate]',
  },
}
