import { clientSdkIds } from '~/content/navigation.references'

export const isActiveHref = (href: string | undefined, pathname: string): boolean => {
  if (!href?.startsWith('/')) return false
  const sectionPrefix = href.split('/').slice(0, 3).join('/')
  return pathname === sectionPrefix || pathname.startsWith(`${sectionPrefix}/`)
}

export const isReferencePath = (pathname: string): boolean => isActiveHref('/reference', pathname)

// the proxy serves every section url of these references with the library path html, so server and browser pathnames differ
export const isSharedReferencePath = (pathname: string): boolean => {
  const [, section, library = ''] = pathname.split('/')
  return (
    section === 'reference' &&
    (library === 'cli' || library.startsWith('self-hosting-') || clientSdkIds.includes(library))
  )
}
