import { useDevToolbar } from 'dev-tools'
import { useEffect } from 'react'

import { setDesignOverridesApplied } from './DesignTab.state'

/**
 * Keeps the Design tab's overrides applied while the toolbar is enabled. Mounted next
 * to the toolbar rather than inside the tab, because the toolbar unmounts tab content
 * when closed and overrides must keep applying (and survive reloads) while it is.
 * Dismissing the toolbar drops them, so a stale experiment can't linger without a
 * visible way to reset it.
 */
export const DesignOverridesApplier = () => {
  const { isEnabled } = useDevToolbar()

  useEffect(() => {
    setDesignOverridesApplied(isEnabled)
    return () => setDesignOverridesApplied(false)
  }, [isEnabled])

  return null
}
