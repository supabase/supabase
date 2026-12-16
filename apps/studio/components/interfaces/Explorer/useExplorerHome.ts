import { useParams } from 'common'

import { useExplorerPreferences } from '@/components/interfaces/Account/Preferences/useExplorerPreferences'
import { useContentCountQuery } from '@/data/content/content-count-query'

/**
 * Where Explorer opens in the current project: the user's choice if they made one,
 * otherwise a SQL query when the project already has snippets, so people coming from the
 * SQL Editor land somewhere familiar.
 */
export const useExplorerHome = () => {
  const { ref } = useParams()
  const preferences = useExplorerPreferences()
  const hasChosenHome = preferences.home !== undefined

  const {
    data: snippetCount,
    isSuccess,
    isError,
  } = useContentCountQuery(
    { projectRef: ref, type: 'sql' },
    { enabled: preferences.isReady && !hasChosenHome }
  )

  // Outside a project there are no snippets to check, so the start page is the default
  const isReady =
    preferences.isReady && (hasChosenHome || ref === undefined || isSuccess || isError)
  const hasSnippets = isSuccess && snippetCount.private + snippetCount.shared > 0
  const home = preferences.home ?? (hasSnippets ? 'query' : 'home')

  return {
    home,
    isReady,
    hasCompletedOnboarding: preferences.hasCompletedOnboarding,
    setHome: preferences.setHome,
  }
}
