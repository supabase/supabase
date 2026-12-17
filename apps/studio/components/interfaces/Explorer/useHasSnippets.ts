import { useParams } from 'common'
import { useMemo } from 'react'

import { useContentCountQuery } from '@/data/content/content-count-query'

/**
 * Whether the current project already has SQL snippets. Explorer steers new work to
 * notebooks, so snippets only appear for projects that have some to come back to.
 * `hasSnippets` stays false until the count is known; wait on `isSettled` where that matters.
 */
export const useHasSnippets = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const { ref } = useParams()
  const { data, isSuccess, isFetched } = useContentCountQuery(
    { projectRef: ref, type: 'sql' },
    { enabled }
  )
  const snippetCount = isSuccess ? data.private + data.shared : undefined

  return useMemo(
    () => ({
      snippetCount,
      hasSnippets: snippetCount !== undefined && snippetCount > 0,
      // Stays true while a failed count is retried, so a surface waiting on it can't flip
      // back to loading and remount whatever triggered the retry
      isSettled: isFetched,
    }),
    [snippetCount, isFetched]
  )
}
