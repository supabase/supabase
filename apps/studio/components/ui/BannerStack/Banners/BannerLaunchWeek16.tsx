import { IS_PLATFORM } from 'common'
import { useEffect, useState } from 'react'
import { Button } from 'ui'
import { LaunchWeek16Stickers } from 'ui-patterns/Banners/LaunchWeek16Stickers'

import { BannerCard } from '../BannerCard'
import { BANNER_ID, useBannerStack } from '../BannerStackProvider'
import {
  LAUNCH_WEEK_16_DISMISSAL_KEY,
  LAUNCH_WEEK_16_EXPIRES_AT,
  shouldShowLaunchWeek16Banner,
} from './BannerLaunchWeek16.utils'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

export const BannerLaunchWeek16 = () => {
  const { dismissBanner } = useBannerStack()
  const [, setIsDismissed] = useLocalStorageQuery(LAUNCH_WEEK_16_DISMISSAL_KEY, false)

  const handleDismiss = () => {
    setIsDismissed(true)
    dismissBanner(BANNER_ID.LAUNCH_WEEK_16)
  }

  return (
    <BannerCard
      className="w-72 bg-alternative"
      background={
        <LaunchWeek16Stickers
          spots={[
            '-top-2 left-5 -rotate-12',
            '-top-3 left-24 rotate-12',
            'top-10 left-14 rotate-6',
            'top-9 left-40 -rotate-12',
            'top-2 left-44 rotate-16',
          ]}
        />
      }
      dismissButtonClassName="bg-alternative/50 hover:bg-foreground/10"
      onDismiss={handleDismiss}
    >
      <div className="flex flex-col gap-y-2">
        <div className="h-14" aria-hidden="true" />
        <div className="mb-2 flex flex-col gap-y-1">
          <p className="text-sm font-medium text-foreground text-balance">
            <span className="text-foreground-lighter">LW16 #1 /</span> Storage: Versioning
          </p>
          <p className="text-xs text-foreground-lighter text-balance">
            Restore a file after a delete or an overwrite.
          </p>
        </div>
        <Button
          asChild
          variant="default"
          size="tiny"
          className="group w-min space-x-1"
          iconRight={
            <svg
              viewBox="0 0 10 10"
              fill="none"
              aria-hidden="true"
              className="relative -top-0.5 size-2! transition-transform duration-160 ease-out group-hover:translate-x-px group-hover:-translate-y-px group-focus-visible:translate-x-px group-focus-visible:-translate-y-px motion-reduce:transition-none"
            >
              <path
                d="M2 8 8 2M3.5 2H8v4.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          <a
            href="https://supabase.com/blog/storage-versioning"
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleDismiss}
          >
            Read blog post
          </a>
        </Button>
      </div>
    </BannerCard>
  )
}

export const LaunchWeek16BannerRegistration = () => {
  const { addBanner, dismissBanner } = useBannerStack()
  const [isDismissed, , { isSuccess: isDismissalLoaded }] = useLocalStorageQuery(
    LAUNCH_WEEK_16_DISMISSAL_KEY,
    false
  )
  const [now, setNow] = useState<number>()

  useEffect(() => {
    const syncClock = () => setNow(Date.now())
    syncClock()
    const timeout = setTimeout(syncClock, Math.max(0, LAUNCH_WEEK_16_EXPIRES_AT - Date.now()))
    window.addEventListener('focus', syncClock)
    window.addEventListener('pageshow', syncClock)
    document.addEventListener('visibilitychange', syncClock)

    return () => {
      clearTimeout(timeout)
      window.removeEventListener('focus', syncClock)
      window.removeEventListener('pageshow', syncClock)
      document.removeEventListener('visibilitychange', syncClock)
    }
  }, [])

  useEffect(() => {
    if (now === undefined || !isDismissalLoaded) return

    if (
      shouldShowLaunchWeek16Banner({ isPlatform: IS_PLATFORM, isDismissalLoaded, isDismissed, now })
    ) {
      addBanner({
        id: BANNER_ID.LAUNCH_WEEK_16,
        isDismissed: false,
        priority: Number.POSITIVE_INFINITY,
        content: <BannerLaunchWeek16 />,
      })
    } else {
      dismissBanner(BANNER_ID.LAUNCH_WEEK_16)
    }
  }, [addBanner, dismissBanner, isDismissalLoaded, isDismissed, now])

  useEffect(() => () => dismissBanner(BANNER_ID.LAUNCH_WEEK_16), [dismissBanner])

  return null
}
