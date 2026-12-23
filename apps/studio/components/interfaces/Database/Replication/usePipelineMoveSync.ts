import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { subscribeToPipelineMoves } from '@/data/replication/pipeline-move-sync'

/** Refreshes the other clusters' data when a pipeline move starts or finishes. Mount once. */
export const usePipelineMoveSync = () => {
  const queryClient = useQueryClient()

  useEffect(() => subscribeToPipelineMoves(queryClient), [queryClient])
}
