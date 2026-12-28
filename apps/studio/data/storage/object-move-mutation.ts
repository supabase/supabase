import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query'
import { toast } from 'sonner'

import { handleError, post } from '@/data/fetchers'
import { storageKeys } from '@/data/storage/keys'
import type { StudioError } from '@/lib/errors/studio-errors'

type MoveStorageObjectParams = {
  projectRef: string
  bucketId?: string
  from: string
  to: string
}
export const moveStorageObject = async ({
  projectRef,
  bucketId,
  from,
  to,
}: MoveStorageObjectParams) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await post('/platform/storage/{ref}/buckets/{id}/objects/move', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: {
      from,
      to,
    },
  })

  if (error) handleError(error)
  return data
}

type ObjectMoveData = Awaited<ReturnType<typeof moveStorageObject>>

export const useObjectMoveMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseMutationOptions<ObjectMoveData, StudioError, MoveStorageObjectParams>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<ObjectMoveData, StudioError, MoveStorageObjectParams>({
    mutationFn: moveStorageObject,
    async onSuccess(data, variables, context, mutationContext) {
      // Only marks listings stale: the storage explorer actions refetch once when the whole
      // operation is over. Refetching here would run once per parallel request, and would race
      // the pending rows and the folder placeholder that the action has yet to settle.
      await queryClient.invalidateQueries({
        queryKey: storageKeys.bucketObjects(variables.projectRef, variables.bucketId),
        refetchType: 'none',
      })
      await onSuccess?.(data, variables, context, mutationContext)
    },
    async onError(error, variables, context, mutationContext) {
      if (onError === undefined) toast.error(`Failed to move file: ${error.message}`)
      else onError(error, variables, context, mutationContext)
    },
    ...options,
  })
}
