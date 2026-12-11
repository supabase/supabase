import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import type { AccessTokensData } from './access-tokens-query'
import { accessTokenKeys } from './keys'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type AccessTokenDeleteVariables = {
  id: number
}

export async function deleteAccessToken({ id }: AccessTokenDeleteVariables) {
  const { data, error } = await del('/platform/profile/access-tokens/{id}', {
    params: { path: { id } },
  })

  if (error) handleError(error)
  return data
}

type AccessTokenDeleteData = Awaited<ReturnType<typeof deleteAccessToken>>

export const useAccessTokenDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<AccessTokenDeleteData, StudioError, AccessTokenDeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<AccessTokenDeleteData, StudioError, AccessTokenDeleteVariables>({
    mutationFn: (vars) => deleteAccessToken(vars),
    async onSuccess(data, variables, context) {
      // The list endpoint can still return a token right after it is deleted, so an immediate
      // refetch would put the row back. Drop it from the cache and refetch on the next mount or focus.
      await queryClient.cancelQueries({ queryKey: accessTokenKeys.list() })
      queryClient.setQueryData<AccessTokensData>(accessTokenKeys.list(), (tokens) =>
        tokens?.filter((token) => token.id !== variables.id)
      )
      await queryClient.invalidateQueries({ queryKey: accessTokenKeys.list(), refetchType: 'none' })

      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete access token: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
