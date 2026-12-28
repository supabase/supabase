import { queryOptions } from '@tanstack/react-query'

import { grantedQueryOptions } from '../../../../data/granted-query-options'

export const apiKeysQueryOptions = (
  { projectRef, grant }: { projectRef?: string; grant?: object },
  options?: { enabled?: boolean }
) =>
  grantedQueryOptions(
    {
      queryKey: ['api-keys', projectRef],
      queryFn: projectRef && grant ? async () => [] as string[] : undefined,
    },
    options
  )

export const plainQueryOptions = ({ projectRef }: { projectRef?: string }) =>
  queryOptions({ queryKey: ['plain', projectRef], queryFn: async () => [] as string[] })
