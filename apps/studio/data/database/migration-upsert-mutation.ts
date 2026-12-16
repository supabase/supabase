import { handleError, put, unguarded } from '@/data/fetchers'

export type MigrationUpsertVariables = {
  projectRef: string
  query: string
  name?: string
  idempotencyKey?: string
}

export async function upsertMigration({
  projectRef,
  query,
  name,
  idempotencyKey,
}: MigrationUpsertVariables) {
  const headers: Record<string, string> = {}
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey
  }

  const body: { query: string; name?: string } = { query }
  if (name) {
    body.name = name
  }

  const { data, error } = await put('/v1/projects/{ref}/database/migrations', {
    params: { path: { ref: projectRef } },
    body,
    headers,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)
  return data
}
