import { useFlag } from 'common'
import { PropsWithChildren } from 'react'

import { OrganizationResourceBanner } from '../Organization/HeaderBanner'
import { SHOW_PROJECT_UPDATES_PREVIEW } from '@/components/interfaces/ProjectUpdates/preview'
import { ProjectUpdateBanner } from '@/components/interfaces/ProjectUpdates/ProjectUpdateBanner'
import { ClockSkewBanner } from '@/components/layouts/AppLayout/ClockSkewBanner'
import { NoticeBanner } from '@/components/layouts/AppLayout/NoticeBanner'
import { StatusBanner } from '@/components/layouts/AppLayout/StatusBanner'
import { TermsDpaUpdateBannerRegistration } from '@/components/ui/BannerStack/Banners/BannerTermsDpaUpdate'

export const AppBannerWrapper = ({
  children,
  signedOut = false,
}: PropsWithChildren<{ signedOut?: boolean }>) => {
  const showNoticeBanner = useFlag('showNoticeBanner')
  const clockSkewBanner = useFlag('clockSkewBanner')

  return (
    <div className="flex flex-col">
      {!signedOut && <TermsDpaUpdateBannerRegistration />}
      <div className="shrink-0">
        <StatusBanner
          signedOut={signedOut}
          fallback={SHOW_PROJECT_UPDATES_PREVIEW && !signedOut ? <ProjectUpdateBanner /> : null}
        />
        {showNoticeBanner && <NoticeBanner />}
        <OrganizationResourceBanner />
        {clockSkewBanner && <ClockSkewBanner />}
      </div>
      {children}
    </div>
  )
}
