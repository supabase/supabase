import { EmailLayout } from '../components/Layout'
import { Button, Heading, Hr, Section, Text } from '../components/Primitives'
import { ComputeQuotaMeters } from '../components/ComputeQuotaMeters'
import { ProjectUsageTable } from '../components/UsageMeter'
import { theme } from '../theme'
import {
  billingUrl,
  formatHours,
  formatQuota,
  leadingAllowance,
  PREVIEW_QUOTA,
  usageUrl,
  type ComputeQuotaProps,
  type EmailTemplate,
} from './shared'

/**
 * Fires on whichever allowance crosses 80% first. Both meters are shown so the reader can see
 * which one it was — memory can run out ahead of vCPU, since it does not drop as far at idle.
 */
const ComputeQuotaWarning = (props: ComputeQuotaProps) => {
  const { organizationName, organizationSlug, planName, cycleEndsOn, projects } = props
  const lead = leadingAllowance(props)
  const remaining = Math.max(lead.included - lead.used, 0)

  return (
    <EmailLayout
      preview={`${formatHours(remaining, lead.unit)} left until ${cycleEndsOn}`}
      organizationName={organizationName}
      footerNote="Sent once per billing cycle, the first time usage passes 80%."
    >
      <Section>
        <Heading>Compute is approaching its included amount</Heading>
        <Text muted>
          {organizationName} has used {formatQuota(lead.used, lead.included, lead.unit)} included in
          the {planName}. The cycle ends on {cycleEndsOn}.
        </Text>

        <ComputeQuotaMeters {...props} tone="warning" threshold={0.8} />

        <Hr />

        <Text small muted>
          Where it went
        </Text>
        <ProjectUsageTable rows={projects} />

        <Hr />

        <Text>Going past either included amount bills the overage. Nothing stops running.</Text>
        <Button href={usageUrl(organizationSlug)}>View Compute usage</Button>
        <Text small muted>
          Or{' '}
          <a href={billingUrl(organizationSlug)} style={{ color: theme.foregroundLight }}>
            review billing
          </a>{' '}
          to change the plan or the spend cap.
        </Text>
      </Section>
    </EmailLayout>
  )
}

export const computeQuotaWarning: EmailTemplate<ComputeQuotaProps> = {
  id: 'compute-quota-warning',
  trigger:
    'Org-wide vCPU-hours or GB-hours cross 80% of their included amount, whichever is first. Once per cycle.',
  subject: ({ organizationName }) => `${organizationName} has used 80% of its Compute quota`,
  Template: ComputeQuotaWarning,
  previewProps: PREVIEW_QUOTA,
}
