import { InlineLink } from '@/components/ui/InlineLink'
import { DOCS_URL } from '@/lib/constants'

export const ObservabilityOverviewFooter = () => {
  return (
    <div className="pt-4 pb-12 flex items-center justify-center">
      <p className="text-sm text-foreground-light">
        <InlineLink href={`${DOCS_URL}/guides/troubleshooting`}>
          View our troubleshooting guides
        </InlineLink>{' '}
        for solutions to common Supabase issues.{' '}
      </p>
    </div>
  )
}
