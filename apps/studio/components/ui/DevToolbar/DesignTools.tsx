import { useDevToolbar } from 'dev-tools'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

import { DesignPanel } from './DesignPanel'
import { designPanelState } from './DesignPanel.state'
import { setDesignOverridesApplied } from './DesignTab.state'

/**
 * Applies the design overrides and hosts the floating design panel while the toolbar
 * is enabled. Mounted next to the toolbar rather than inside its Design tab, because
 * the toolbar unmounts tab content when closed and both must outlive it. Dismissing
 * the toolbar drops the overrides, so a stale experiment can't linger without a
 * visible way to reset it.
 */
export const DesignTools = () => {
  const { isEnabled } = useDevToolbar()
  const { isOpen } = useSnapshot(designPanelState)

  useEffect(() => {
    setDesignOverridesApplied(isEnabled)
    return () => setDesignOverridesApplied(false)
  }, [isEnabled])

  return isEnabled && isOpen ? <DesignPanel /> : null
}
