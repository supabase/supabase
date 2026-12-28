import { get, handleError, unguarded } from '@/data/fetchers'

export type GenerateTypesVariables = { ref?: string; included_schemas?: string }

export async function generateTypes(
  { ref, included_schemas }: GenerateTypesVariables,
  signal?: AbortSignal
) {
  if (!ref) throw new Error('Project ref is required')

  const { data, error } = await get(`/v1/projects/{ref}/types/typescript`, {
    params: { path: { ref }, query: { included_schemas } },
    signal,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)
  return data
}
