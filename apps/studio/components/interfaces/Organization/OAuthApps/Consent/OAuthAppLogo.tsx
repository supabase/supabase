import { useTheme } from 'next-themes'
import { useState } from 'react'
import { cn } from 'ui'

import { getRequesterLogo } from '../OAuthApps.utils'
import {
  CONNECT_LOGO_LIGHT_TILE_CLASSNAME,
  DestinationLogo,
  LogoBox,
} from '@/components/layouts/InterstitialLayout'
import { OAuthAppsAuthorizeRequestData } from '@/data/oauth-apps/oauth-apps-authorize-request-query'

/**
 * The requesting app's mark for the scoped consent screens. Falls back to the
 * app's initial when there is no logo or it fails to load.
 */
export const OAuthAppLogo = ({
  request,
}: {
  request: Pick<OAuthAppsAuthorizeRequestData, 'icon' | 'name' | 'redirect_uri'>
}) => {
  const { resolvedTheme } = useTheme()
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const logo = getRequesterLogo({
    icon: request.icon ?? null,
    name: request.name,
    redirectUri: request.redirect_uri,
    useDarkVariant: resolvedTheme === 'dark',
  })

  if (!logo.src || failedSrc === logo.src) return <DestinationLogo name={request.name} />

  return (
    <LogoBox className={cn(!logo.isKnownClient && CONNECT_LOGO_LIGHT_TILE_CLASSNAME)}>
      <img
        alt={request.name}
        src={logo.src}
        className={logo.isKnownClient ? 'size-7 object-contain' : 'size-full object-cover'}
        onError={() => setFailedSrc(logo.src)}
      />
    </LogoBox>
  )
}
