import { LOCAL_STORAGE_KEYS, useParams } from 'common'

import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

/**
 * Prototype only: pretends the open project is being upgraded, so the project state banner
 * can be seen without a real upgrade. The project's own upgrade progress should decide this.
 */
export function useDemoProjectUpgrade() {
  const { ref } = useParams()
  const [isUpgrading, setIsUpgrading] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.DEMO_PROJECT_UPGRADE(ref ?? ''),
    false
  )

  return {
    isUpgrading: ref !== undefined && isUpgrading,
    toggle: () => setIsUpgrading((prev) => !prev),
  }
}
