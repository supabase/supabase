import { queryOptions } from '@tanstack/react-query'

import { integrationKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import { IS_PLATFORM } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'

export type VercelConnectionEnvVarsVariables = { connectionId?: string }
export type VercelConnectionEnvVarsError = StudioError

async function getVercelConnectionEnvVars(
  { connectionId }: VercelConnectionEnvVarsVariables,
  signal?: AbortSignal
) {
  if (!connectionId) throw new Error('connectionId is required')

  const { data, error } = await get(
    '/platform/integrations/vercel/connections/{connection_id}/env-vars',
    { params: { path: { connection_id: connectionId } }, signal }
  )

  if (error) handleError(error)
  return data
}

export type VercelConnectionEnvVarsData = Awaited<ReturnType<typeof getVercelConnectionEnvVars>>

export const vercelConnectionEnvVarsQueryOptions = ({
  connectionId,
}: VercelConnectionEnvVarsVariables) =>
  queryOptions<VercelConnectionEnvVarsData, VercelConnectionEnvVarsError>({
    queryKey: integrationKeys.vercelConnectionEnvVars(connectionId),
    queryFn: ({ signal }) => getVercelConnectionEnvVars({ connectionId }, signal),
    enabled: IS_PLATFORM && typeof connectionId !== 'undefined',
  })
