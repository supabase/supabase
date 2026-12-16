import { LOCAL_STORAGE_KEYS, useParams } from 'common'
import { useEffect } from 'react'

import { useLocalStorageQuery } from './useLocalStorage'

/**
 * Temporary - should be removed once fully rolled out
 */
export function useSiwclaudeQueryParamOptIn() {
  const { siwclaudeEnabled } = useParams()
  const [, setClaudeLocalStorageEnabled] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.SIGN_IN_CLAUDE_ENABLED,
    false
  )

  useEffect(() => {
    if (siwclaudeEnabled === '1') {
      setClaudeLocalStorageEnabled(true)
    }
  }, [siwclaudeEnabled, setClaudeLocalStorageEnabled])
}
