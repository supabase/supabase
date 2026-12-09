import { useBreakpoint, useFlag } from 'common'
import { PropsWithChildren } from 'react'

import { OrganizationResourceBanner } from '../Organization/HeaderBanner'
import { ClockSkewBanner } from '@/components/layouts/AppLayout/ClockSkewBanner'
import { NoticeBanner } from '@/components/layouts/AppLayout/NoticeBanner'
import { StatusBanner } from '@/components/layouts/AppLayout/StatusBanner'
import { LaunchWeek16BannerRegistration } from '@/components/ui/BannerStack/Banners/BannerLaunchWeek16'
import { useIsSystemStatusBadgeEnabled } from '@/components/ui/SystemStatus/useIsSystemStatusBadgeEnabled'

export const AppBannerWrapper = ({
  children,
  signedOut = false,
}: PropsWithChildren<{ signedOut?: boolean }>) => {
  const showNoticeBanner = useFlag('showNoticeBanner')
  const clockSkewBanner = useFlag('clockSkewBanner')
  const isSystemStatusBadgeEnabled = useIsSystemStatusBadgeEnabled()
  // The header (and with it the status badge) is hidden below `md`, so keep the full
  // banner there. Signed-out pages have no header either.
  const isMobile = useBreakpoint('md')
  const isSystemStatusBadgeVisible = isSystemStatusBadgeEnabled && !isMobile && !signedOut

  return (
    <div className="flex flex-col">
      {!signedOut && <LaunchWeek16BannerRegistration />}
      <div className="shrink-0">
        <StatusBanner signedOut={signedOut} hideActiveItems={isSystemStatusBadgeVisible} />
        {showNoticeBanner && <NoticeBanner />}
        <OrganizationResourceBanner />
        {clockSkewBanner && <ClockSkewBanner />}
      </div>
      {children}
    </div>
  )
}
