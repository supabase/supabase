import { useHotkey } from '@tanstack/react-hotkeys'
import { Dispatch, RefObject, SetStateAction } from 'react'

import { STORAGE_BUCKET_SORT } from '../Storage.constants'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

interface UseFilesBucketsShortcutsParams {
  searchInputRef: RefObject<HTMLInputElement | null>
  setFilterString: Dispatch<SetStateAction<string>>
  sortBucket: STORAGE_BUCKET_SORT
  setSortBucket: (value: STORAGE_BUCKET_SORT) => void
  setCreateVisible: (value: boolean) => void
  onRefresh: () => void
}

export function useFilesBucketsShortcuts({
  searchInputRef,
  setFilterString,
  sortBucket,
  setSortBucket,
  setCreateVisible,
  onRefresh,
}: UseFilesBucketsShortcutsParams) {
  const { can: canCreateBuckets } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.STORAGE_WRITE
  )

  useHotkey(
    appHotkeys['list-page.focus-search'],
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { meta: { name: 'Search buckets' } }
  )

  useHotkey(appHotkeys['list-page.new-item'], () => setCreateVisible(true), {
    enabled: canCreateBuckets,
    meta: { name: 'Create new bucket' },
  })

  useHotkey(appHotkeys['list-page.reset-filters'], () => {
    setFilterString('')
  })

  useHotkey(appHotkeys['storage-buckets.refresh'], onRefresh)

  useHotkey(
    appHotkeys['storage-buckets.clear-sort'],
    () => setSortBucket(STORAGE_BUCKET_SORT.CREATED_AT),
    { enabled: sortBucket !== STORAGE_BUCKET_SORT.CREATED_AT }
  )
}
