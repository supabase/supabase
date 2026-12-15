import { parseAsStringLiteral, useQueryState } from 'nuqs'

export const ORG_SETTINGS_PANEL_KEYS = ['subscriptionPlan', 'planUpgraded', 'costControl'] as const

export const useOrgSettingsPanel = () => {
  const [panel, setPanel] = useQueryState('panel', parseAsStringLiteral(ORG_SETTINGS_PANEL_KEYS))
  return { panel, setPanel }
}
