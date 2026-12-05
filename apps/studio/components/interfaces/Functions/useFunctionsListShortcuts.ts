import { useHotkey } from '@tanstack/react-hotkeys'
import { Dispatch, RefObject, SetStateAction } from 'react'

import type { EdgeFunctionsSort } from '@/components/interfaces/EdgeFunctions/EdgeFunctionsSortDropdown'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

const DEFAULT_SORT: EdgeFunctionsSort = 'name:asc'

interface UseFunctionsListShortcutsParams {
  searchInputRef: RefObject<HTMLInputElement | null>
  setSearch: Dispatch<SetStateAction<string>> | ((value: string) => void)
  sort: EdgeFunctionsSort
  setSort: (value: EdgeFunctionsSort) => void
  canCreateNew: boolean
  onCreateNew: () => void
  onRefresh: () => void
}

export function useFunctionsListShortcuts({
  searchInputRef,
  setSearch,
  sort,
  setSort,
  canCreateNew,
  onCreateNew,
  onRefresh,
}: UseFunctionsListShortcutsParams) {
  useHotkey(
    appHotkeys['list-page.focus-search'],
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { meta: { name: 'Search functions' } }
  )

  useHotkey(appHotkeys['list-page.new-item'], onCreateNew, {
    enabled: canCreateNew,
    meta: { name: 'Deploy a new function' },
  })

  useHotkey(appHotkeys['list-page.reset-filters'], () => {
    setSearch('')
  })

  useHotkey(appHotkeys['functions-list.refresh'], onRefresh)

  useHotkey(appHotkeys['functions-list.clear-sort'], () => setSort(DEFAULT_SORT), {
    enabled: sort !== DEFAULT_SORT,
  })
}
