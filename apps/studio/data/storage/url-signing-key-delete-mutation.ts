import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { storageKeys } from './keys'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

type UrlSigningKeyDeleteVariables = {
  projectRef?: string
  kid: string
}

async function deleteUrlSigningKey({ projectRef, kid }: UrlSigningKeyDeleteVariables) {
  if (!projectRef) throw new Error('projectRef is required')
  if (!kid) throw new Error('kid is required')

  const { data, error } = await del('/platform/storage/{ref}/jwks/{kid}', {
    params: { path: { ref: projectRef, kid } },
  })

  if (error) handleError(error)
  return data
}

type UrlSigningKeyDeleteData = Awaited<ReturnType<typeof deleteUrlSigningKey>>

export const useUrlSigningKeyDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<UrlSigningKeyDeleteData, StudioError, UrlSigningKeyDeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<UrlSigningKeyDeleteData, StudioError, UrlSigningKeyDeleteVariables>({
    mutationFn: (vars) => deleteUrlSigningKey(vars),
    async onSuccess(data, variables, context) {
      await queryClient.invalidateQueries({
        queryKey: storageKeys.urlSigningKeys(variables.projectRef),
      })
      await onSuccess?.(data, variables, context)
    },
    async onError(error, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete URL signing key: ${error.message}`)
      } else {
        onError(error, variables, context)
      }
    },
    ...options,
  })
}
