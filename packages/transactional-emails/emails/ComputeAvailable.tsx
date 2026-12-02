import { EmailLayout } from '../components/Layout'
import { Button, Heading, Hr, Mono, Section, Text } from '../components/Primitives'
import { dashboardUrl, formatHours, type EmailTemplate } from './shared'

interface ComputeAvailableProps {
  organizationName: string
  organizationSlug: string
  planName: string
  includedVcpuHours: number
  includedGbHours: number
  concurrentInstances: number
}

/**
 * The one onboarding email worth sending. "You deployed your first instance" is a notification
 * about something the developer just watched happen in their own terminal; this is the only
 * moment where the inbox knows something the dashboard has not already said.
 *
 * It states the two limits up front on purpose. A quota met as a surprise is a support
 * ticket; a quota read on day one is a design constraint.
 */
const ComputeAvailable = ({
  organizationName,
  organizationSlug,
  planName,
  includedVcpuHours,
  includedGbHours,
  concurrentInstances,
}: ComputeAvailableProps) => (
  <EmailLayout
    preview={`${formatHours(includedVcpuHours)} a month and ${concurrentInstances} concurrent instances per project`}
    organizationName={organizationName}
  >
    <Section>
      <Heading>Compute is available on {organizationName}</Heading>
      <Text muted>
        Deploy an instance from the CLI with <Mono>supabase compute new</Mono>, then{' '}
        <Mono>supabase compute deploy</Mono>. Instances suspend when idle, so nothing accrues
        between requests.
      </Text>

      <Hr />

      <Text small muted>
        What the {planName} includes
      </Text>
      <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
        <tbody>
          <tr>
            <td style={{ padding: '6px 0', fontSize: '14px' }}>vCPU</td>
            <td align="right" style={{ padding: '6px 0', fontSize: '14px' }}>
              {formatHours(includedVcpuHours)} a month
            </td>
          </tr>
          <tr>
            <td style={{ padding: '6px 0', fontSize: '14px' }}>Memory</td>
            <td align="right" style={{ padding: '6px 0', fontSize: '14px' }}>
              {formatHours(includedGbHours, 'GB-hrs')} a month
            </td>
          </tr>
          <tr>
            <td style={{ padding: '6px 0', fontSize: '14px' }}>Concurrent instances</td>
            <td align="right" style={{ padding: '6px 0', fontSize: '14px' }}>
              {concurrentInstances} per project
            </td>
          </tr>
        </tbody>
      </table>

      <Hr />

      <Text small muted>
        A vCPU-hour is one hour of one vCPU, and a GB-hour one hour of 1 GB of memory. A running
        instance is billed every hour, busy or idle, for what it actually uses: idle, it drops to a
        quarter of its size; under load, it scales up to its full size. Suspended instances use
        none.
      </Text>

      <Button href={dashboardUrl(`/org/${organizationSlug}/usage#compute-services`)}>
        View Compute usage
      </Button>
    </Section>
  </EmailLayout>
)

export const computeAvailable: EmailTemplate<ComputeAvailableProps> = {
  id: 'compute-available',
  trigger: 'Compute is enabled for the organization. Sent once.',
  subject: ({ organizationName }) => `Compute is available on ${organizationName}`,
  Template: ComputeAvailable,
  previewProps: {
    organizationName: '[orgName]',
    organizationSlug: '[orgSlug]',
    planName: '[planName]',
    includedVcpuHours: 500 / 60,
    includedGbHours: (500 / 60) * 2,
    concurrentInstances: 10,
  },
}
