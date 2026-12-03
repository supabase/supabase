import { Badge } from 'ui'

import type { UsageMeterView } from './UsageMeter.utils'
import { DocsButton } from '@/components/ui/DocsButton'

interface UsageMeterHeaderProps {
  view: UsageMeterView
}

export const UsageMeterHeader = ({ view }: UsageMeterHeaderProps) => {
  const { meter } = view

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="text-2xl text-foreground">{view.title}</h1>
        <p className="text-sm text-foreground-light">{meter.description}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">{`Unit: ${meter.display_unit}`}</Badge>
          {meter.breakdown && view.breakdown && (
            <Badge variant="default">{`Breakdown: ${view.breakdown.label.toLowerCase()}`}</Badge>
          )}
          {meter.skus.length > 1 && !view.narrowedSku && (
            <Badge variant="default">{`${meter.skus.length} variants`}</Badge>
          )}
          <Badge variant="default">{meter.freshness}</Badge>
        </div>
      </div>

      {/* The meter's usage docs: what's billed and how to reduce it */}
      <DocsButton
        href={meter.docs_url}
        topic={`${meter.display_name} usage`}
        className="shrink-0"
      />
    </header>
  )
}
