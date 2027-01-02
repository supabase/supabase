import { useQuery } from '@tanstack/react-query'
import { IS_PLATFORM } from 'common'
import { useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Card, Table, TableBody, TableHead, TableHeader, TableRow } from 'ui'
import {
  PageSection,
  PageSectionAside,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { APIKeyRow } from './APIKeyRow'
import { CreateSecretAPIKeyDialog } from './CreateSecretAPIKeyDialog'
import { AlertError } from '@/components/ui/AlertError'
import { NoPermission } from '@/components/ui/NoPermission'
import { useAPIKeyDeleteMutation } from '@/data/api-keys/api-key-delete-mutation'
import { apiKeysQueryOptions, type APIKeysData } from '@/data/api-keys/api-keys-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { getWriteGrantToastMessage, useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'

const { useQueryState } = createQueryHooks('/project/$ref/settings/api-keys/')

export const SecretAPIKeys = () => {
  const projectRef = useProjectRef()
  const track = useTrack()
  // Lists keys without their secret values (revealing happens per key), so a plain grant is enough
  const apiKeysGrant = useGrant('GET /v1/projects/{ref}/api-keys', { projectRef })
  const deleteGrant = useGrant('DELETE /v1/projects/{ref}/api-keys/{id}', { projectRef })

  const {
    data: apiKeysData,
    error,
    isSuccess: isSuccessApiKeys,
    isPending: isLoadingApiKeys,
    isError: isErrorApiKeys,
  } = useQuery(apiKeysQueryOptions({ projectRef, grant: apiKeysGrant.grant }))
  const isLoadingGrant = apiKeysGrant.status === 'loading'

  const secretApiKeys = useMemo(
    () =>
      apiKeysData?.filter(
        (key): key is Extract<APIKeysData[number], { type: 'secret' }> => key.type === 'secret'
      ) ?? [],
    [apiKeysData]
  )

  const empty = secretApiKeys?.length === 0 && !isLoadingApiKeys

  const [deleteId = null, setDeleteId] = useQueryState('deleteSecretKey')
  const apiKeyToDelete = secretApiKeys?.find((key) => key.id === deleteId)

  const {
    mutate: deleteAPIKey,
    isPending: isDeletingAPIKey,
    isSuccess: isDeleteSuccess,
  } = useAPIKeyDeleteMutation({
    onSuccess: (_data, variables) => {
      // Attribute to the project the key was deleted from, not whichever project the route is on now
      track('api_key_removed', { keyType: 'secret' }, { project: variables.projectRef })
      toast.success('Successfully deleted secret key')
      setDeleteId(null)
    },
  })

  const onDeleteAPIKey = (apiKey: Extract<APIKeysData[number], { type: 'secret' }>) => {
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
      toast('Unable to find secret key')
      setDeleteId(null)
    }
  }, [apiKeyToDelete, deleteId, isDeleteSuccess, isSuccessApiKeys, setDeleteId])

  return (
    <PageSection className="pt-0 last:pb-30">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Secret keys</PageSectionTitle>
          <PageSectionDescription>
            These API keys allow privileged access to your project's APIs. Use in servers,
            functions, workers or other backend components of your application.
          </PageSectionDescription>
        </PageSectionSummary>
        {IS_PLATFORM && (
          <PageSectionAside>
            <CreateSecretAPIKeyDialog />
          </PageSectionAside>
        )}
      </PageSectionMeta>

      <PageSectionContent>
        {apiKeysGrant.status === 'denied' ? (
          <NoPermission resourceText="view API keys" />
        ) : apiKeysGrant.status === 'error' ? (
          <AlertError error={apiKeysGrant.error} subject="Failed to check API key permissions" />
        ) : isLoadingGrant || isLoadingApiKeys ? (
          <GenericSkeletonLoader />
        ) : isErrorApiKeys ? (
          <AlertError error={error} subject="Failed to load secret API keys" />
        ) : empty ? (
          <Card>
            <div className="rounded-b-md! overflow-hidden py-12 flex flex-col gap-1 items-center justify-center">
              <p className="text-sm text-foreground">No secret API keys found</p>
              <p className="text-sm text-foreground-light">
                Your project is not accessible via secret keys—there are no active secret keys
                created.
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
                {secretApiKeys.map((apiKey) => (
                  <APIKeyRow
                    key={apiKey.id}
                    apiKey={apiKey}
                    isDeleting={apiKeyToDelete?.id === apiKey.id && isDeletingAPIKey}
                    onDelete={() => onDeleteAPIKey(apiKey)}
                    setKeyToDelete={setDeleteId}
                    isDeleteModalOpen={apiKeyToDelete?.id === apiKey.id}
                  />
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </PageSectionContent>
    </PageSection>
  )
}
