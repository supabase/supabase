import type { FetchPreviousPageOptions } from '@tanstack/react-query'
import { CirclePauseIcon, CirclePlayIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from 'ui'

import { useDataTable } from './providers/DataTableProvider'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useQueryStates } = createQueryHooks()

const REFRESH_INTERVAL = 10_000

interface LiveButtonProps {
  fetchPreviousPage?: (options?: FetchPreviousPageOptions | undefined) => Promise<unknown>
}

export function LiveButton({ fetchPreviousPage }: LiveButtonProps) {
  const [{ live, date, sort }, setLiveMode] = useQueryStates(['live', 'date', 'sort'])
  const hasDate = Boolean(date)
  const hasSort = Boolean(sort)
  const { table } = useDataTable()
  useShortcut(SHORTCUT_IDS.DATA_TABLE_TOGGLE_LIVE, handleClick, { registerInCommandMenu: false })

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
    if ((hasDate || hasSort) && live) {
      void setLiveMode({ live: false })
    }
  }, [hasDate, hasSort, live, setLiveMode])

  function handleClick() {
    void setLiveMode((prev) => ({
      live: !prev.live,
      date: undefined,
      sort: undefined,
    }))
    table.getColumn('date')?.setFilterValue(undefined)
    table.resetSorting()
  }

  return (
    <ShortcutTooltip
      shortcutId={SHORTCUT_IDS.DATA_TABLE_TOGGLE_LIVE}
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
