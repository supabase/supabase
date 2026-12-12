import { useFlag } from 'common'
import { PropsWithChildren } from 'react'

import { OrganizationResourceBanner } from '../Organization/HeaderBanner'
import { ClockSkewBanner } from '@/components/layouts/AppLayout/ClockSkewBanner'
import { NoticeBanner } from '@/components/layouts/AppLayout/NoticeBanner'
import { StatusBanner } from '@/components/layouts/AppLayout/StatusBanner'
import { LaunchWeek16BannerRegistration } from '@/components/ui/BannerStack/Banners/BannerLaunchWeek16'
import { TermsDpaUpdateBannerRegistration } from '@/components/ui/BannerStack/Banners/BannerTermsDpaUpdate'

export const AppBannerWrapper = ({
  children,
  signedOut = false,
}: PropsWithChildren<{ signedOut?: boolean }>) => {
  const showNoticeBanner = useFlag('showNoticeBanner')
  const clockSkewBanner = useFlag('clockSkewBanner')

  return (
    <div className="flex flex-col">
      {!signedOut && <LaunchWeek16BannerRegistration />}
      {!signedOut && <TermsDpaUpdateBannerRegistration />}
      <div className="shrink-0">
        <StatusBanner signedOut={signedOut} />
        {showNoticeBanner && <NoticeBanner />}
        <OrganizationResourceBanner />
        {clockSkewBanner && <ClockSkewBanner />}
      </div>
      {children}
    </div>
  )
}
