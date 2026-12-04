import { LOCAL_STORAGE_KEYS } from 'common'
import { useSnapshot } from 'valtio'

import {
  addStoredId,
  addStoredIds,
  buildInboxItems,
  EMPTY_INBOX_STORAGE,
  type InboxStorage,
} from './Inbox.utils'
import { BANNER_SUMMARY, useBannerStack } from '@/components/ui/BannerStack/BannerStackProvider'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { inboxState } from '@/state/inbox-state'

/**
 * Everything the inbox lists: notices from across the dashboard and the announcement banners.
 * New items show as notifications in the top right corner until the user sends them to it.
 */
export function useInbox() {
  const { notices } = useSnapshot(inboxState)
  const { banners } = useBannerStack()
  const [storage, setStorage, { isSuccess: isStorageLoaded }] = useLocalStorageQuery<InboxStorage>(
    LOCAL_STORAGE_KEYS.INBOX_STATE,
    EMPTY_INBOX_STORAGE
  )

  const items = buildInboxItems({
    notices: Object.values(notices),
    banners: banners
      .filter((banner) => !banner.isDismissed)
      .map((banner) => ({ ...banner, ...BANNER_SUMMARY[banner.id] })),
    storage,
  })

  // Waiting for storage keeps collapsed notifications from flashing open on load.
  const newItems = isStorageLoaded ? items.filter((item) => !item.isCollapsed) : []

  const collapse = (id: string) => {
    setStorage((prev) => ({ ...prev, collapsed: addStoredId(prev.collapsed, id) }))
    inboxState.collapseCount += 1
  }

  const reopen = (id: string) => {
    setStorage((prev) => ({ ...prev, collapsed: prev.collapsed.filter((x) => x !== id) }))
  }

  const remove = (id: string) => {
    items.find((item) => item.id === id)?.onDismiss?.()
    setStorage((prev) => ({ ...prev, archived: addStoredId(prev.archived, id) }))
  }

  const markAllSeen = () => {
    const unseenIds = items.filter((item) => item.isUnseen).map((item) => item.id)
    if (unseenIds.length === 0) return
    setStorage((prev) => ({ ...prev, seen: addStoredIds(prev.seen, unseenIds) }))
  }

  // Prototype only: brings every item back as a notification so the flow can be replayed.
  const reset = () => setStorage(EMPTY_INBOX_STORAGE)

  return {
    items,
    newItems,
    collapse,
    reopen,
    remove,
    markAllSeen,
    reset,
  }
}
