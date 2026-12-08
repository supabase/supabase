import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { IS_PLATFORM } from 'common'
import { useCallback, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { APIKeyRow } from './APIKeyRow'
import { CreatePublishableAPIKeyDialog } from './CreatePublishableAPIKeyDialog'
import { AlertError } from '@/components/ui/AlertError'
import { FormHeader } from '@/components/ui/Forms/FormHeader'
import { NoPermission } from '@/components/ui/NoPermission'
import { useAPIKeyDeleteMutation } from '@/data/api-keys/api-key-delete-mutation'
import { apiKeysQueryOptions, type APIKeysData } from '@/data/api-keys/api-keys-query'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { getWriteGrantToastMessage, useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'

const apiKeysRouteApi = getRouteApi('/project/$ref/settings/api-keys/')

export const PublishableAPIKeys = () => {
  const projectRef = apiKeysRouteApi.useParams({ select: (p) => p.ref })
  const track = useTrack()
  const apiKeysGrant = useGrant('GET /v1/projects/{ref}/api-keys', { projectRef })
  const deleteGrant = useGrant('DELETE /v1/projects/{ref}/api-keys/{id}', { projectRef })

  const {
    data: apiKeysData = [],
    error,
    isSuccess: isSuccessApiKeys,
    isPending: isLoadingApiKeys,
    isError: isErrorApiKeys,
  } = useQuery(apiKeysQueryOptions({ projectRef, grant: apiKeysGrant.grant }))
  const isLoadingGrant = apiKeysGrant.status === 'loading'

  const newApiKeys = useMemo(
    () => apiKeysData.filter(({ type }) => type === 'publishable' || type === 'secret') ?? [],
    [apiKeysData]
  )
  const hasApiKeys = newApiKeys.length > 0

  const publishableApiKeys = useMemo(
    () =>
      apiKeysData?.filter(
        (key): key is Extract<APIKeysData[number], { type: 'publishable' }> =>
          key.type === 'publishable'
      ) ?? [],
    [apiKeysData]
  )

  const showSelfHostedEmptyState =
    !IS_PLATFORM && publishableApiKeys.length === 0 && !isLoadingApiKeys

  const updateSearch = useUpdateSearch('/project/$ref/settings/api-keys/')
  const deleteId = apiKeysRouteApi.useSearch({
    select: (search) => search.deletePublishableKey ?? null,
  })
  const setDeleteId = useCallback(
    (value: string | null) => {
      void updateSearch({ deletePublishableKey: value ?? undefined })
    },
    [updateSearch]
  )
  const apiKeyToDelete = publishableApiKeys?.find((key) => key.id === deleteId)

  const {
    mutate: deleteAPIKey,
    isPending: isDeletingAPIKey,
    isSuccess: isDeleteSuccess,
  } = useAPIKeyDeleteMutation({
    onSuccess: (_data, variables) => {
      // Attribute to the project the key was deleted from, not whichever project the route is on now
      track('api_key_removed', { keyType: 'publishable' }, { project: variables.projectRef })
      toast.success('Successfully deleted publishable key')
      setDeleteId(null)
    },
  })

  const onDeleteAPIKey = (apiKey: Extract<APIKeysData[number], { type: 'publishable' }>) => {
    if (!projectRef) return console.error('Project ref is required')
    if (!apiKey.id) return console.error('API key ID is required')
    if (!deleteGrant.grant) {
      toast.error(getWriteGrantToastMessage(deleteGrant.status, 'delete', 'API keys'))
      return
    }
    deleteAPIKey({ projectRef, id: apiKey.id, grant: deleteGrant.grant })
  }

  useEffect(() => {
    if (isSuccessApiKeys && !!deleteId && !apiKeyToDelete && !isDeleteSuccess) {
      toast('Unable to find publishable key')
      setDeleteId(null)
    }
  }, [apiKeyToDelete, deleteId, isDeleteSuccess, isSuccessApiKeys, setDeleteId])

  return (
    <div>
      <FormHeader
        title="Publishable key"
        description="This key is safe to use in a browser if you have enabled Row Level Security (RLS) for your tables and configured policies."
        actions={IS_PLATFORM ? <CreatePublishableAPIKeyDialog /> : null}
      />

      {apiKeysGrant.status === 'denied' ? (
        <NoPermission resourceText="view API keys" />
      ) : apiKeysGrant.status === 'error' ? (
        <AlertError error={apiKeysGrant.error} subject="Failed to check API key permissions" />
      ) : isLoadingGrant || isLoadingApiKeys ? (
        <GenericSkeletonLoader />
      ) : isErrorApiKeys ? (
        <AlertError error={error} subject="Failed to load API keys" />
      ) : showSelfHostedEmptyState ? (
        <Card>
          <div className="rounded-b-md! overflow-hidden py-12 flex flex-col gap-1 items-center justify-center">
            <p className="text-sm text-foreground">No publishable API keys found</p>
            <p className="text-sm text-foreground-light">
              This may be a configuration issue. Ensure your API keys are available to Studio.
            </p>
          </div>
        </Card>
      ) : (
        <Card className="bg-surface-100">
          <Table>
            <TableHeader>
              <TableRow className="bg-200">
                <TableHead>Name</TableHead>
                <TableHead>API Key</TableHead>
                {IS_PLATFORM && <TableHead />}
              </TableRow>
            </TableHeader>

            <TableBody>
              {hasApiKeys && publishableApiKeys.length === 0 && (
                <TableRow>
                  <TableCell colSpan={IS_PLATFORM ? 3 : 2} className="p-0">
                    <Admonition showIcon={false} type="default" className="border-0 rounded-none">
                      <p className="text-foreground-light">No publishable keys created yet</p>
                    </Admonition>
                  </TableCell>
                </TableRow>
              )}
              {publishableApiKeys.map((apiKey) => (
                <APIKeyRow
                  key={apiKey.id}
                  apiKey={apiKey}
                  isDeleting={apiKeyToDelete?.id === apiKey.id && isDeletingAPIKey}
                  isDeleteModalOpen={apiKeyToDelete?.id === apiKey.id}
                  onDelete={() => onDeleteAPIKey(apiKey)}
                  setKeyToDelete={setDeleteId}
                />
              ))}
            </TableBody>

            <TableFooter className="border-t">
              <TableRow className="border-b-0">
                <TableCell colSpan={IS_PLATFORM ? 3 : 2} className="py-2">
                  <p className="text-xs text-foreground-lighter font-normal">
                    Publishable keys can be safely shared publicly
                  </p>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </Card>
      )}
    </div>
  )
}
