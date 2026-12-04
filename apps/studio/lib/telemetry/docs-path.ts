import { DOCS_URL } from '@/lib/constants'

export const getDocsPath = (href: string) => {
  if (!href.startsWith(DOCS_URL)) return undefined

  const pathWithoutQuery = href.slice(DOCS_URL.length).replace(/\?[^#]*/, '')
  return pathWithoutQuery || '/'
}
