import { createContext, useContext } from 'react'

interface InboxBannerSlot {
  onCollapse: () => void
}

const InboxBannerSlotContext = createContext<InboxBannerSlot | undefined>(undefined)

export const InboxBannerSlotProvider = InboxBannerSlotContext.Provider

/** Set for a banner card shown as a notification, where closing it sends it to the inbox. */
export const useInboxBannerSlot = () => useContext(InboxBannerSlotContext)
