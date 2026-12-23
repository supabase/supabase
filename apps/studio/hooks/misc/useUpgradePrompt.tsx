import { useEffect, useState } from 'react'

import { useCheckEntitlements } from './useCheckEntitlements'
import { isStartOutsideRetention } from '@/components/interfaces/Settings/Logs/Logs.utils'

export const useUpgradePrompt = (from: string) => {
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false)
  const { getEntitlementNumericValue } = useCheckEntitlements('log.retention_days')
  const entitledToAuditLogDays = getEntitlementNumericValue()

  const shouldShowUpgradePrompt = isStartOutsideRetention(from, entitledToAuditLogDays)

  useEffect(() => {
    if (shouldShowUpgradePrompt) {
      setShowUpgradePrompt(true)
    }
  }, [from, shouldShowUpgradePrompt])

  return { showUpgradePrompt, setShowUpgradePrompt, shouldShowUpgradePrompt }
}
