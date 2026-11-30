import { useHotkey } from '@tanstack/react-hotkeys'
import type { FetchPreviousPageOptions } from '@tanstack/react-query'
import { CirclePauseIcon, CirclePlayIcon } from 'lucide-react'
import { useQueryStates } from 'nuqs'
import { useEffect } from 'react'
import { Button } from 'ui'

import { useDataTable } from './providers/DataTableProvider'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

const REFRESH_INTERVAL = 10_000

interface LiveButtonProps {
  searchParamsParser: any
  fetchPreviousPage?: (options?: FetchPreviousPageOptions | undefined) => Promise<unknown>
}

export function LiveButton({ fetchPreviousPage, searchParamsParser }: LiveButtonProps) {
  const [{ live, date, sort }, setSearch] = useQueryStates(searchParamsParser)
  const { table } = useDataTable()
  useHotkey(appHotkeys['data-table.toggle-live'], handleClick)

  useEffect(() => {
    if (!live) return

    let isActive = true
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    async function fetchData() {
      await fetchPreviousPage?.().catch(() => undefined)
      if (isActive) {
        timeoutId = setTimeout(fetchData, REFRESH_INTERVAL)
      }
    }

    fetchData()

    return () => {
      isActive = false
      clearTimeout(timeoutId)
    }
  }, [live, fetchPreviousPage])

  useEffect(() => {
    if ((date || sort) && live) {
      setSearch((prev) => ({ ...prev, live: null }))
    }
  }, [date, sort])

  function handleClick() {
    setSearch((prev) => ({
      ...prev,
      live: !prev.live,
      date: null,
      sort: null,
    }))
    table.getColumn('date')?.setFilterValue(undefined)
    table.resetSorting()
  }

  return (
    <ShortcutTooltip
      shortcutId={'data-table.toggle-live'}
      label={live ? 'Pause live mode' : 'Start live mode'}
      side="bottom"
    >
      <Button
        onClick={handleClick}
        variant={live ? 'primary' : 'default'}
        size="tiny"
        icon={
          live ? <CirclePauseIcon className="h-4 w-4" /> : <CirclePlayIcon className="h-4 w-4" />
        }
      >
        Live
      </Button>
    </ShortcutTooltip>
  )
}
