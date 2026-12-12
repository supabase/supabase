import { useTheme } from 'next-themes'
import { useCallback, useMemo, useState } from 'react'
import { cn } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { getRequesterLogo } from '../OAuthApps.utils'
import {
  CONNECT_LOGO_LIGHT_TILE_CLASSNAME,
  DestinationLogo,
  LogoBox,
} from '@/components/layouts/InterstitialLayout'
import type { OAuthAppsAuthorizeRequestData } from '@/data/oauth-apps/oauth-apps-authorize-request-query'

type LogoRequest = Pick<OAuthAppsAuthorizeRequestData, 'icon' | 'name' | 'redirect_uri'>
type ImageResult = 'loaded' | 'failed'
type ImageStatus = 'pending' | ImageResult

export const useOAuthAppLogo = (request: LogoRequest | undefined) => {
  const { resolvedTheme } = useTheme()
  const { src, isKnownClient } = getRequesterLogo({
    icon: request?.icon ?? null,
    name: request?.name,
    redirectUri: request?.redirect_uri,
    useDarkVariant: resolvedTheme === 'dark',
  })
  const [image, setImage] = useState<{ src: string; status: ImageStatus }>({
    src,
    status: 'pending',
  })

  if (image.src !== src) {
    setImage({ src, status: 'pending' })
  }

  const status = image.src === src ? image.status : 'pending'
  const onImageResult = useCallback(
    (status: ImageResult) =>
      setImage((image) => (image.src === src && image.status !== status ? { src, status } : image)),
    [src]
  )

  return useMemo(
    () => ({ src, isKnownClient, status, onImageResult }),
    [src, isKnownClient, status, onImageResult]
  )
}

export const OAuthAppLogo = ({
  name,
  src,
  isKnownClient,
  status,
  onImageResult,
}: ReturnType<typeof useOAuthAppLogo> & { name: string }) => {
  if (!src || status === 'failed') return <DestinationLogo name={name} />

  const isLoaded = status === 'loaded'

  return (
    <LogoBox className={cn(isLoaded && !isKnownClient && CONNECT_LOGO_LIGHT_TILE_CLASSNAME)}>
      {!isLoaded && <ShimmeringLoader className="size-full rounded-none py-0" />}
      <img
        key={src}
        alt={name}
        src={src}
        hidden={!isLoaded}
        className={isKnownClient ? 'size-7 object-contain' : 'size-full object-cover'}
        onLoad={() => onImageResult('loaded')}
        onError={() => onImageResult('failed')}
      />
    </LogoBox>
  )
}
