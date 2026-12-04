import { useFlag } from 'common'
import { PropsWithChildren } from 'react'

import { OrganizationResourceBanner } from '../Organization/OrganizationResourceBanner'
import { InboxNotices } from '@/components/interfaces/Inbox/InboxNotices'
import { ClockSkewBanner } from '@/components/layouts/AppLayout/ClockSkewBanner'
import { NoticeBanner } from '@/components/layouts/AppLayout/NoticeBanner'
import { StatusBanner } from '@/components/layouts/AppLayout/StatusBanner'
import { LaunchWeek16BannerRegistration } from '@/components/ui/BannerStack/Banners/BannerLaunchWeek16'

export const AppBannerWrapper = ({
  children,
  signedOut = false,
}: PropsWithChildren<{ signedOut?: boolean }>) => {
  const showNoticeBanner = useFlag('showNoticeBanner')
  const clockSkewBanner = useFlag('clockSkewBanner')

  return (
    <div className="flex flex-col">
      {!signedOut && <LaunchWeek16BannerRegistration />}
      <div className="shrink-0">
        <StatusBanner signedOut={signedOut} />
        {showNoticeBanner && <NoticeBanner />}
        <OrganizationResourceBanner />
        {clockSkewBanner && <ClockSkewBanner />}
        {!signedOut && <InboxNotices />}
      </div>
      {children}
    </div>
  )
}
