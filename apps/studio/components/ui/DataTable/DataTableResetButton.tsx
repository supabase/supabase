import { useHotkey } from '@tanstack/react-hotkeys'
import { RotateCwIcon } from 'lucide-react'
import { Button } from 'ui'

import { useDataTable } from './providers/DataTableProvider'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

export interface DataTableResetButtonProps {
  /** Called alongside `table.resetColumnFilters()` — for filters that live outside TanStack Table's columnFilters state (e.g. a cross-cutting URL param). */
  onReset?: () => void
}

export function DataTableResetButton({ onReset }: DataTableResetButtonProps) {
  const { table } = useDataTable()
  const reset = () => {
    table.resetColumnFilters()
    onReset?.()
  }

  useHotkey(appHotkeys['data-table.reset-filters'], reset)

  return (
    <ShortcutTooltip
      shortcutId={'data-table.reset-filters'}
      label="Reset filters and views"
      side="bottom"
    >
      <Button
        size="tiny"
        variant="outline"
        className="size-7 shrink-0 px-0"
        onClick={reset}
        aria-label="Reset filters and views"
        icon={<RotateCwIcon />}
      />
    </ShortcutTooltip>
  )
}
