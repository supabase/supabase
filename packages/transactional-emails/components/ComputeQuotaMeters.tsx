import { formatHours, formatQuota, type ComputeUnit } from '../emails/shared'
import { UsageMeter, type MeterTone } from './UsageMeter'

interface ComputeQuotaMetersProps {
  usedVcpuHours: number
  includedVcpuHours: number
  usedGbHours: number
  includedGbHours: number
  /** Applied to a meter at or past `threshold`. Meters below it stay neutral. */
  tone: MeterTone
  threshold: number
}

/**
 * vCPU and memory each have their own allowance, so a quota email shows both: whichever is
 * running out is the one the reader needs to see, and it is not always vCPU.
 */
export const ComputeQuotaMeters = ({
  usedVcpuHours,
  includedVcpuHours,
  usedGbHours,
  includedGbHours,
  tone,
  threshold,
}: ComputeQuotaMetersProps) => {
  const meters: { label: string; used: number; included: number; unit: ComputeUnit }[] = [
    { label: 'vCPU', used: usedVcpuHours, included: includedVcpuHours, unit: 'vCPU-hrs' },
    { label: 'Memory', used: usedGbHours, included: includedGbHours, unit: 'GB-hrs' },
  ]

  return (
    <>
      {meters.map(({ label, used, included, unit }) => {
        const ratio = used / included
        const difference = Math.abs(included - used)
        const caption =
          used > included
            ? `${formatHours(difference, unit)} over`
            : `${formatHours(difference, unit)} remaining`

        return (
          <div key={label} style={{ marginBottom: '16px' }}>
            <UsageMeter
              label={label}
              value={formatQuota(used, included, unit)}
              ratio={ratio}
              tone={ratio >= threshold ? tone : 'neutral'}
              caption={caption}
            />
          </div>
        )
      })}
    </>
  )
}
