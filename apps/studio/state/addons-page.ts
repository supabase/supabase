import { useCallback, useMemo } from 'react'

import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

const { useQueryStates } = createQueryHooks('/project/$ref/settings/addons')

export const ADDONS_PANEL_KEYS_ARRAY = ['pitr', 'customDomain', 'ipv4'] as const

export type ADDONS_PANEL_KEYS = undefined | (typeof ADDONS_PANEL_KEYS_ARRAY)[number]

export function useAddonsPagePanel() {
  const [{ panel }, setPanelQuery] = useQueryStates(['panel', 'source'])

  const setPanel = useCallback(
    (nextPanel: ADDONS_PANEL_KEYS) => {
      void setPanelQuery({ panel: nextPanel })
    },
    [setPanelQuery]
  )

  const closePanel = useCallback(() => {
    // A reopen from the page would otherwise report the link's source as its origin.
    void setPanelQuery(null)
  }, [setPanelQuery])

  return useMemo(
    () => ({
      panel,
      setPanel,
      closePanel,
    }),
    [panel, setPanel, closePanel]
  )
}
