import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query'
import { toast } from 'sonner'

import { del, handleError } from '@/data/fetchers'
import { storageKeys } from '@/data/storage/keys'
import type { StudioError } from '@/lib/errors/studio-errors'

type DeleteBucketObjectParams = {
  projectRef: string
  bucketId?: string
  paths: string[]
}
export const deleteBucketObject = async (
  { projectRef, bucketId, paths }: DeleteBucketObjectParams,
  signal?: AbortSignal
) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await del('/platform/storage/{ref}/buckets/{id}/objects', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: {
      paths,
    },
    signal,
  })

  if (error) handleError(error)
  return data
}

type BucketObjectDeleteData = Awaited<ReturnType<typeof deleteBucketObject>>

export const useBucketObjectDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseMutationOptions<BucketObjectDeleteData, StudioError, DeleteBucketObjectParams>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<BucketObjectDeleteData, StudioError, DeleteBucketObjectParams>({
    mutationFn: (variables) => deleteBucketObject(variables),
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
      if (onError === undefined) toast.error(`Failed to delete files: ${error.message}`)
      else onError(error, variables, context, mutationContext)
    },
    ...options,
  })
}
