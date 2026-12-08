import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const addonsRouteApi = getRouteApi('/project/$ref/settings/addons')

export const ADDONS_PANEL_KEYS_ARRAY = ['pitr', 'customDomain', 'ipv4'] as const

export type ADDONS_PANEL_KEYS = undefined | (typeof ADDONS_PANEL_KEYS_ARRAY)[number]

export function useAddonsPagePanel() {
  const updateSearch = useUpdateSearch('/project/$ref/settings/addons')
  const panel = addonsRouteApi.useSearch({ select: (search) => search.panel })

  const setPanel = useCallback(
    (nextPanel: ADDONS_PANEL_KEYS) => {
      void updateSearch({ panel: nextPanel })
    },
    [updateSearch]
  )

  const closePanel = useCallback(() => {
    void updateSearch({ panel: undefined })
  }, [updateSearch])

  return useMemo(
    () => ({
      panel,
      setPanel,
      closePanel,
    }),
    [panel, setPanel, closePanel]
  )
}
