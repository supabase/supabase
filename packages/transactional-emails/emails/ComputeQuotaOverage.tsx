import { EmailLayout } from '../components/Layout'
import { Button, Heading, Hr, Section, Text } from '../components/Primitives'
import { ComputeQuotaMeters } from '../components/ComputeQuotaMeters'
import { CostBreakdown, ProjectUsageTable } from '../components/UsageMeter'
import { theme } from '../theme'
import {
  billingUrl,
  PREVIEW_QUOTA,
  PRICING_URL,
  usageUrl,
  type ComputeQuotaProps,
  type EmailTemplate,
} from './shared'

interface OverageLine {
  hours: string
  rate: string
  cost: string
}

interface ComputeQuotaOverageProps extends ComputeQuotaProps {
  /**
   * The overage, already costed. The billing system supplies these; a template that worked
   * them out from a rate would be a second place for the rate to be wrong. A dimension still
   * within its own allowance is `null` and gets no line.
   */
  overage: {
    vcpu: OverageLine | null
    memory: OverageLine | null
    total: string
    /** Projected total by the end of the cycle, at the current rate. */
    projectedTotal: string
  }
}

/**
 * Nothing is broken here: the spend cap is off, which is an explicit choice to pay for
 * headroom. So this is information, not an alarm — no warning colour on the primary message,
 * and no call to upgrade ahead of the number they actually want, which is the cost.
 *
 * The cost is itemised rather than quoted as a total, matching the usage page. vCPU and memory
 * are each measured against their own allowance and priced at their own rate, so either can be
 * over alone, and each line states the quantity and the rate that produced it.
 */
const ComputeQuotaOverage = (props: ComputeQuotaOverageProps) => {
  const { organizationName, organizationSlug, planName, cycleEndsOn, projects, overage } = props

  return (
    <EmailLayout
      preview={`Compute past the quota is now billed. ${overage.total} so far, about ${overage.projectedTotal} by ${cycleEndsOn}.`}
      organizationName={organizationName}
      footerNote="Sent once per billing cycle, when usage first passes the included quota."
    >
      <Section>
        <Heading>Compute is now billing overage</Heading>
        <Text muted>
          {organizationName} has gone past the Compute included in the {planName}. Instances keep
          running — usage past the included amount is billed at the overage rate.
        </Text>

        {/* Neutral: the spend cap is off by choice, so being over is not a fault. */}
        <ComputeQuotaMeters {...props} tone="neutral" threshold={1} />

        <Hr />

        <Text small muted>
          What that costs
        </Text>
        <CostBreakdown
          lines={[
            ...(overage.vcpu === null
              ? []
              : [
                  {
                    label: 'Compute over quota',
                    detail: `${overage.vcpu.hours} × ${overage.vcpu.rate}`,
                    amount: overage.vcpu.cost,
                  },
                ]),
            ...(overage.memory === null
              ? []
              : [
                  {
                    label: 'Memory over quota',
                    detail: `${overage.memory.hours} × ${overage.memory.rate}`,
                    amount: overage.memory.cost,
                  },
                ]),
            { label: 'This cycle so far', amount: overage.total, isTotal: true },
          ]}
        />
        <Text small muted>
          At the current rate, about {overage.projectedTotal} by {cycleEndsOn}.{' '}
          <a href={PRICING_URL} style={{ color: theme.foregroundLight }}>
            See pricing
          </a>
        </Text>

        <Hr />

        <Text small muted>
          Where it went
        </Text>
        <ProjectUsageTable rows={projects} />

        <Hr />

        <Button href={usageUrl(organizationSlug)}>View Compute usage</Button>
        <Text small muted>
          To stop at the quota instead of billing overage, turn on the spend cap in{' '}
          <a href={billingUrl(organizationSlug)} style={{ color: theme.foregroundLight }}>
            billing
          </a>
          . Instances stop when the quota runs out.
        </Text>
      </Section>
    </EmailLayout>
  )
}

export const computeQuotaOverage: EmailTemplate<ComputeQuotaOverageProps> = {
  id: 'compute-quota-overage',
  trigger:
    'vCPU-hours or GB-hours pass their included amount with the spend cap off, so usage continues and bills. Sent once per cycle.',
  subject: ({ organizationName }) => `${organizationName} has used its included Compute quota`,
  Template: ComputeQuotaOverage,
  previewProps: {
    ...PREVIEW_QUOTA,
    usedVcpuHours: 9.1,
    usedGbHours: 17.4,
    // Mirrors the illustrative rates the usage page shows: 0.77 vCPU-hrs over an 8.33
    // allowance and 0.73 GB-hrs over a 16.7 one, each at its own rate. Experimental, like
    // everything else about the pricing here.
    overage: {
      vcpu: { hours: '0.77 vCPU-hrs', rate: '$0.15', cost: '$0.12' },
      memory: { hours: '0.73 GB-hrs', rate: '$0.02', cost: '$0.01' },
      total: '$0.13',
      projectedTotal: '$1.20',
    },
  },
}
