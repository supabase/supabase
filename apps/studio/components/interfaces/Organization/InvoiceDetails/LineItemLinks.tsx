import { BarChart3Icon, BookOpenIcon } from 'lucide-react'
import { Button } from 'ui'

import { DynamicLink } from '@/components/ui/DynamicLink'

/** Opens a line item's docs in a new tab. */
export const DocsIconLink = ({ href, label }: { href: string; label: string }) => (
  <Button asChild variant="default" size="tiny" icon={<BookOpenIcon />}>
    <a href={href} target="_blank" rel="noreferrer" aria-label={`Docs: ${label}`} />
  </Button>
)

/** Opens a line item's meter on the single-meter page. */
export const MeterIconLink = ({ href, label }: { href: string; label: string }) => (
  <Button asChild variant="default" size="tiny" icon={<BarChart3Icon />}>
    <DynamicLink href={href} aria-label={`Meter: ${label}`} />
  </Button>
)
