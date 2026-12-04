import { DOCS_URL } from '@/lib/constants'

export const getDocsPath = (href: string) => {
  if (!href.startsWith(DOCS_URL)) return undefined

  const afterDocsRoot = href.slice(DOCS_URL.length)
  const isSiblingPath = !/^([/?#]|$)/.test(afterDocsRoot)
  if (isSiblingPath) return undefined

  const withoutQuery = afterDocsRoot.replace(/^([^?#]*)\?[^#]*/, '$1')
  return withoutQuery || '/'
}
