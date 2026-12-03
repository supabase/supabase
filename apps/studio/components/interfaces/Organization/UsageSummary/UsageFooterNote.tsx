import { InfoIcon } from 'lucide-react'

import { InlineLink } from '@/components/ui/InlineLink'
import { DOCS_URL } from '@/lib/constants'

const COVERED_DOCS_URL = `${DOCS_URL}/guides/platform/manage-your-usage`
// TODO(usage-insights): point at the usage API reference once it's published.
const USAGE_API_DOCS_URL = `${DOCS_URL}/reference/api/introduction`

export const PaidUsageFooterNote = () => (
  <aside
    aria-label="About these estimates"
    className="flex flex-col gap-3 rounded-md border bg-surface-100 px-4 py-3 md:flex-row md:items-center md:justify-between"
  >
    <p className="flex items-start gap-2 text-sm text-foreground-light">
      <InfoIcon size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
      Estimates until the invoice closes. Fixed fees, credits applied at invoice time and taxes
      appear only on your invoice.
    </p>
    <p className="flex shrink-0 gap-4 text-sm">
      <InlineLink href={COVERED_DOCS_URL}>What's covered</InlineLink>
      <InlineLink href={USAGE_API_DOCS_URL}>Get this via API</InlineLink>
    </p>
  </aside>
)

export const FreeUsageFooterNote = () => (
  <p className="text-xs text-foreground-lighter">
    Free projects pause after 1 week of inactivity. Paused projects don't use compute, but their
    database and storage still count.
  </p>
)
