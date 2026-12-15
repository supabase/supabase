import { handleError, patch } from '@/data/fetchers'

export type UpdateSQLSnippetFolderVariables = {
  projectRef: string
  id: string
  name: string
  parentId?: string
}

export async function updateSQLSnippetFolder(
  { projectRef, id, name, parentId }: UpdateSQLSnippetFolderVariables,
  signal?: AbortSignal
) {
  const body: { name: string; parentId?: string } = { name }
  if (parentId) body.parentId = parentId

  const { data, error } = await patch('/platform/projects/{ref}/content/folders/{id}', {
    params: { path: { ref: projectRef, id } },
    body,
    signal,
  })

  if (error) throw handleError(error)
  return data
}
