import { getDeleteBucketPrefixSQL } from '@supabase/pg-meta'
import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query'
import { toast } from 'sonner'

import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { storageKeys } from '@/data/storage/keys'
import type { StudioError } from '@/lib/errors/studio-errors'

/**
 * Solely supposed to aid users to self-remediate a known issue with orphan prefixes so the condition
 * to clean the prefix from the storage.prefixes is intentionally strict here (e.g only level 1)
 *
 * We can make this a bit more loose if needed, but ideal case is that this issue is addressed at the storage level
 */

type DeleteBucketPrefixParams = {
  projectRef?: string
  connectionString?: string
  bucketId?: string
  prefix?: string
}
const deleteBucketPrefix = async (
  { projectRef, connectionString, bucketId, prefix }: DeleteBucketPrefixParams,
  signal?: AbortSignal
) => {
  if (!projectRef) throw new Error('projectRef is required')
  if (!connectionString) throw new Error('connectionString is required')
  if (!bucketId) throw new Error('bucketId is required')
  if (!prefix) throw new Error('prefix is required')

  const sql = getDeleteBucketPrefixSQL({ bucketId, prefix })

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'delete-bucket-prefix',
      sql,
      queryKey: ['delete-bucket-prefix'],
      grant: unguarded.migrating,
    },
    signal
  )

  return result
}

type BucketPrefixDeleteData = Awaited<ReturnType<typeof deleteBucketPrefix>>

export const useBucketPrefixDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseMutationOptions<BucketPrefixDeleteData, StudioError, DeleteBucketPrefixParams>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<BucketPrefixDeleteData, StudioError, DeleteBucketPrefixParams>({
    mutationFn: (variables) => deleteBucketPrefix(variables),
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
      if (onError === undefined) toast.error(`Failed to delete folder: ${error.message}`)
      else onError(error, variables, context, mutationContext)
    },
    ...options,
  })
}
