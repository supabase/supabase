import { useMutation, UseMutationOptions, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { scopedAccessTokenKeys } from './keys'
import type { ScopedAccessTokensData } from './scoped-access-token-query'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export type ScopedAccessTokenDeleteVariables = {
  id: string
}

export async function deleteScopedAccessToken({ id }: ScopedAccessTokenDeleteVariables) {
  const { data, error } = await del('/platform/profile/scoped-access-tokens/{id}', {
    params: { path: { id } },
  })

  if (error) handleError(error)
  return data
}

type ScopedAccessTokenDeleteData = Awaited<ReturnType<typeof deleteScopedAccessToken>>

export const useScopedAccessTokenDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseMutationOptions<ScopedAccessTokenDeleteData, StudioError, ScopedAccessTokenDeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<ScopedAccessTokenDeleteData, StudioError, ScopedAccessTokenDeleteVariables>({
    mutationFn: (vars) => deleteScopedAccessToken(vars),
    async onSuccess(data, variables, context, mutationContext) {
      // The list endpoint can still return a token right after it is deleted, so an immediate
      // refetch would put the row back. Drop it from the cache and refetch on the next mount or focus.
      await queryClient.cancelQueries({ queryKey: scopedAccessTokenKeys.list() })
      queryClient.removeQueries({ queryKey: scopedAccessTokenKeys.detail(variables.id) })
      queryClient.setQueryData<ScopedAccessTokensData>(scopedAccessTokenKeys.list(), (data) =>
        data ? { ...data, tokens: data.tokens.filter((token) => token.id !== variables.id) } : data
      )
      await queryClient.invalidateQueries({
        queryKey: scopedAccessTokenKeys.list(),
        refetchType: 'none',
      })

      await onSuccess?.(data, variables, context, mutationContext)
    },
    async onError(data, variables, context, mutationContext) {
      if (onError === undefined) {
        toast.error(`Failed to delete access token: ${data.message}`)
      } else {
        onError(data, variables, context, mutationContext)
      }
    },
    ...options,
  })
}
