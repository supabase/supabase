import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

export const BANNER_ID = {
  INDEX_ADVISOR: 'index-advisor-banner',
  TABLE_EDITOR_QUEUE_OPERATIONS: 'table-editor-queue-operations-banner',
  RLS_EVENT_TRIGGER: 'rls-event-trigger-banner',
  FREE_MICRO_UPGRADE: 'free-micro-upgrade-banner',
  EXPLORER: 'explorer-banner',
  STORAGE_VERSIONING: 'storage-versioning-banner',
  ONBOARDING_SURVEY_FOLLOW_UP: 'onboarding-survey-follow-up-banner',
  LAUNCH_WEEK_16: 'launch-week-16-banner',
} as const

export type BannerId = (typeof BANNER_ID)[keyof typeof BANNER_ID]

/** How each banner reads as a row in the inbox, where its card is not shown. */
export const BANNER_SUMMARY: Record<BannerId, { title: string; description: string }> = {
  [BANNER_ID.INDEX_ADVISOR]: {
    title: 'Enable Index Advisor',
    description: 'Recommends indexes to improve query performance.',
  },
  [BANNER_ID.TABLE_EDITOR_QUEUE_OPERATIONS]: {
    title: 'Queue row edits in Table Editor',
    description: 'Batch multiple row edits and review them before saving to your database.',
  },
  [BANNER_ID.RLS_EVENT_TRIGGER]: {
    title: 'Enable RLS on new tables',
    description: 'Turn on Row Level Security automatically when a table is created.',
  },
  [BANNER_ID.FREE_MICRO_UPGRADE]: {
    title: 'Compute upgrade available',
    description: 'Your plan includes an upgrade from Nano to Micro compute at no additional cost.',
  },
  [BANNER_ID.EXPLORER]: {
    title: 'Explorer & Notebooks',
    description: 'New unified workspace for querying data and chatting with Assistant.',
  },
  [BANNER_ID.STORAGE_VERSIONING]: {
    title: 'Storage object versioning and lifecycle policies',
    description: 'Retain versions of files and automatically expire them with lifecycle policies.',
  },
  [BANNER_ID.ONBOARDING_SURVEY_FOLLOW_UP]: {
    title: 'Help improve Supabase',
    description: 'Answer a few optional questions about your new organization.',
  },
  [BANNER_ID.LAUNCH_WEEK_16]: {
    title: 'Launch Week 16',
    description: 'Join us December 7–11 for a week of daily launches.',
  },
}

export interface Banner {
  id: BannerId
  content: React.ReactNode
  isDismissed: boolean
  priority?: number
  onDismiss?: () => void
}

interface BannerStackContextType {
  banners: Banner[]
  addBanner: (banner: Banner) => void
  dismissBanner: (id: BannerId) => void
}

const BannerStackContext = createContext<BannerStackContextType | undefined>(undefined)

export const BannerStackProvider = ({ children }: { children: React.ReactNode }) => {
  const [banners, setBanners] = useState<Banner[]>([])
  const removalTimeouts = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const timeouts = removalTimeouts.current
    return () => {
      timeouts.forEach(clearTimeout)
      timeouts.clear()
    }
  }, [])

  const addBanner = useCallback((banner: Banner) => {
    setBanners((prev) => {
      const existingIndex = prev.findIndex((b) => b.id === banner.id)
      if (existingIndex !== -1) {
        if (!prev[existingIndex].isDismissed) return prev
        const revived = [...prev]
        revived[existingIndex] = banner
        return revived.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
      }
      const newBanners = [...prev, banner]
      return newBanners.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
    })
  }, [])

  const dismissBanner = useCallback((id: string) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, isDismissed: true } : b)))
    const timeout = setTimeout(() => {
      removalTimeouts.current.delete(timeout)
      // A later addBanner can revive this id before the exit animation
      // finishes. Drop it only if it is still dismissed.
      setBanners((prev) => prev.filter((b) => b.id !== id || !b.isDismissed))
    }, 300)
    removalTimeouts.current.add(timeout)
  }, [])

  return (
    <BannerStackContext.Provider value={{ banners, addBanner, dismissBanner }}>
      {children}
    </BannerStackContext.Provider>
  )
}

export const useBannerStack = () => {
  const context = useContext(BannerStackContext)
  if (!context) throw new Error('useBannerStack must be used within BannerStackProvider')
  return context
}
