import { useCallback } from 'react'

import type { ConnectMode } from './Connect.types'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

const { useSetQueryStates } = createQueryHooks('/project/$ref')

export function useOpenConnectSheet() {
  const setConnect = useSetQueryStates(['showConnect', 'connectTab', 'source'])

  return useCallback(
    (options?: { connectTab?: ConnectMode; source?: string }) => {
      void setConnect({ showConnect: true, ...options })
    },
    [setConnect]
  )
}
