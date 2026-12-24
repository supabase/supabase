import { parseAsStringLiteral, useQueryState } from 'nuqs'

export const ADDONS_PANEL_KEYS_ARRAY = ['pitr', 'customDomain', 'ipv4'] as const

export type ADDONS_PANEL_KEYS = undefined | (typeof ADDONS_PANEL_KEYS_ARRAY)[number]

export function useAddonsPagePanel() {
  const [panelParam, setPanelParam] = useQueryState(
    'panel',
    parseAsStringLiteral(ADDONS_PANEL_KEYS_ARRAY).withOptions({ history: 'replace' })
  )

  const [, setSource] = useQueryState('source')

  const panel = panelParam ?? undefined

  const setPanel = (panel: ADDONS_PANEL_KEYS) => {
    setPanelParam(panel ?? null)
  }

  const closePanel = () => {
    setPanelParam(null)
    // A reopen from the page would otherwise report the link's source as its origin.
    setSource(null)
  }

  return {
    panel,
    setPanel,
    closePanel,
  }
}
