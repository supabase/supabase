import { useFlag } from 'common'
import { PropsWithChildren } from 'react'

import { OrganizationResourceBanner } from '../Organization/OrganizationResourceBanner'
import { ClockSkewBanner } from '@/components/layouts/AppLayout/ClockSkewBanner'
import { NoticeBanner } from '@/components/layouts/AppLayout/NoticeBanner'
import { StatusBanner } from '@/components/layouts/AppLayout/StatusBanner'
import { TermsDpaUpdateBannerRegistration } from '@/components/ui/BannerStack/Banners/BannerTermsDpaUpdate'
import { useOptionalOrganizationSlug, useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { useEmergencyIncidentOverride } from '@/hooks/misc/useEmergencyIncidentOverride'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const AppBannerWrapper = ({
  children,
  signedOut = false,
}: PropsWithChildren<{ signedOut?: boolean }>) => {
  const showNoticeBanner = useFlag('showNoticeBanner')
  const clockSkewBanner = useFlag('clockSkewBanner')
  const isOverallIncident = useEmergencyIncidentOverride()
  const ref = useOptionalProjectRef()
  const slug = useOptionalOrganizationSlug()
  const { data: organization, isFetched: isOrganizationFetched } = useSelectedOrganizationQuery()
  const { data: project, isFetched: isProjectFetched } = useSelectedProjectQuery()
  // isPending is true again when a banner mounts and retries a failed request, which hides the banner in a loop
  const isHeaderLoading = !isOrganizationFetched || (Boolean(ref) && !isProjectFetched)
  // the header badges carry the notices, but a header that failed to load has no badge
  const hasHeaderBadge = Boolean(ref || slug) && (isHeaderLoading || Boolean(organization))
  // the production badge needs only its project
  const hasStatusBadge = ref ? !isProjectFetched || Boolean(project) : hasHeaderBadge

  return (
    <div className="flex flex-col">
      {!signedOut && <TermsDpaUpdateBannerRegistration />}
      <div className="shrink-0">
        {hasStatusBadge && !isOverallIncident ? null : <StatusBanner signedOut={signedOut} />}
        {showNoticeBanner && <NoticeBanner />}
        <OrganizationResourceBanner hasHeaderBadge={hasHeaderBadge} />
        {clockSkewBanner && <ClockSkewBanner />}
      </div>
      {children}
    </div>
  )
}
