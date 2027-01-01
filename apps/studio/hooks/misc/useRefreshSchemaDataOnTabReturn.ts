import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { refreshSchemaDataOnTabReturn } from '@/data/database/schema-data-invalidation'

export const useRefreshSchemaDataOnTabReturn = (projectRef: string | undefined) => {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!projectRef) return
    return refreshSchemaDataOnTabReturn(queryClient, projectRef)
  }, [queryClient, projectRef])
}
