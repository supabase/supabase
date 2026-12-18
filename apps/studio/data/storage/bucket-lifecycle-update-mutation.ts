import { useMutation, useQueryClient } from '@tanstack/react-query'
import { components } from 'api-types'
import { toast } from 'sonner'

import type { AbortIncompleteMultipartUpload } from './bucket-lifecycle-query'
import { storageKeys } from './keys'
import { del, handleError, put } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

type UpdateBucketLifecycleBody = components['schemas']['UpdateBucketLifecycleBody']
type GeneratedRuleInput = UpdateBucketLifecycleBody['rules'][number]

// TODO(STORAGE-1101): drop once api-types are regenerated with multipart lifecycle support.
// Each rule needs at least one action; the API rejects a rule with neither.
export type BucketLifecycleRuleInput = Omit<GeneratedRuleInput, 'noncurrent_version_expiration'> & {
  noncurrent_version_expiration?: GeneratedRuleInput['noncurrent_version_expiration']
  abort_incomplete_multipart_upload?: AbortIncompleteMultipartUpload
}

export type BucketLifecycleUpdateVariables = {
  projectRef: string
  bucketId: string
  /** An empty list removes the configuration — the API has no "zero rules" body. */
  rules: BucketLifecycleRuleInput[]
}

async function updateBucketLifecycle({
  projectRef,
  bucketId,
  rules,
}: BucketLifecycleUpdateVariables) {
  if (!projectRef) throw new Error('projectRef is required')
  if (!bucketId) throw new Error('bucketId is required')

  if (rules.length === 0) {
    const { error } = await del('/platform/storage/{ref}/buckets/{id}/lifecycle', {
      params: { path: { ref: projectRef, id: bucketId } },
    })
    if (error) handleError(error)
    return null
  }

  const { data, error } = await put('/platform/storage/{ref}/buckets/{id}/lifecycle', {
    params: { path: { ref: projectRef, id: bucketId } },
    // TODO(STORAGE-1101): remove the cast with the widened rule type above.
    body: { rules } as UpdateBucketLifecycleBody,
  })

  if (error) handleError(error)
  return data
}

export type BucketLifecycleUpdateData = Awaited<ReturnType<typeof updateBucketLifecycle>>

export const useBucketLifecycleUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<BucketLifecycleUpdateData, StudioError, BucketLifecycleUpdateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<BucketLifecycleUpdateData, StudioError, BucketLifecycleUpdateVariables>({
    mutationFn: updateBucketLifecycle,
    async onSuccess(data, variables, context) {
      await queryClient.invalidateQueries({
        queryKey: storageKeys.bucketLifecycle(variables.projectRef, variables.bucketId),
      })
      await onSuccess?.(data, variables, context)
    },
    async onError(error, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to update the retention policy: ${error.message}`)
      } else {
        onError(error, variables, context)
      }
    },
    ...options,
  })
}
