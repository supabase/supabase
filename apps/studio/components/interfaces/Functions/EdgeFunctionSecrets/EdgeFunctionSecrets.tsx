import { useFlag } from 'common'
import { SearchIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { AddNewSecretForm } from './AddNewSecretForm'
import { DefaultEdgeFunctionSecrets } from './DefaultEdgeFunctionSecrets'
import {
  getVisibleDefaultEdgeFunctionSecrets,
  isInternalEdgeFunctionSecret,
} from './DefaultEdgeFunctionSecrets.utils'
import EdgeFunctionSecret from './EdgeFunctionSecret'
import { EditSecretSheet } from './EditSecretSheet'
import { AlertError } from '@/components/ui/AlertError'
import { DocsButton } from '@/components/ui/DocsButton'
import { NoPermission } from '@/components/ui/NoPermission'
import { TableRowNoResults } from '@/components/ui/TableRowNoResults'
import { useSecretsDeleteMutation } from '@/data/secrets/secrets-delete-mutation'
import { useSecretsQuery } from '@/data/secrets/secrets-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { DOCS_URL } from '@/lib/constants'

const { useQueryStates } = createQueryHooks()

export const EdgeFunctionSecrets = () => {
  const projectRef = useProjectRef()
  const computeEnabled = useFlag('compute')
  const [searchString, setSearchString] = useState('')

  const { can: canReadSecrets, isLoading: isLoadingSecretsPermissions } =
    useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.EDGE_FUNCTIONS_SECRETS_READ)
  const { can: canUpdateSecrets } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.EDGE_FUNCTIONS_SECRETS_WRITE
  )

  const {
    data = [],
    error,
    isPending: isLoading,
    isSuccess,
    isError,
  } = useSecretsQuery({ projectRef: projectRef }, { enabled: canReadSecrets })

  const customSecrets = useMemo(
    () => data.filter((secret) => !isInternalEdgeFunctionSecret(secret.name)),
    [data]
  )

  const visibleDefaultSecrets = useMemo(
    () => getVisibleDefaultEdgeFunctionSecrets(new Set(data.map((secret) => secret.name))),
    [data]
  )

  const [{ edit, delete: deleteId }, setSecret] = useQueryStates(['edit', 'delete'], {
    history: 'push',
  })
  const selectedIdToEdit = typeof edit === 'string' ? edit : null
  const selectedIdToDelete = typeof deleteId === 'string' ? deleteId : null
  const selectedSecretToEdit = useMemo(
    () => customSecrets.find((secret) => secret.name === selectedIdToEdit),
    [customSecrets, selectedIdToEdit]
  )
  const selectedSecretToDelete = useMemo(
    () => customSecrets.find((secret) => secret.name === selectedIdToDelete),
    [customSecrets, selectedIdToDelete]
  )

  const {
    mutate: deleteSecret,
    isPending: isDeleting,
    isSuccess: isSuccessDelete,
  } = useSecretsDeleteMutation({
    onSuccess: (_, variables) => {
      toast.success(`Successfully deleted secret “${variables.secrets[0]}”`)
      void setSecret({ delete: null })
    },
  })

  const filteredCustomSecrets = useMemo(() => {
    if (searchString.length === 0) return customSecrets
    const search = searchString.toLowerCase()
    return customSecrets.filter((secret) => secret.name.toLowerCase().includes(search))
  }, [customSecrets, searchString])

  const headers = [
    <TableHead key="secret-name">Name</TableHead>,
    <TableHead key="secret-value" className="flex items-center gap-x-2">
      Digest <Badge variant="default">SHA256</Badge>
    </TableHead>,
    <TableHead key="secret-updated-at">Updated</TableHead>,
    <TableHead key="actions" />,
  ]

  const showLoadingState = isLoadingSecretsPermissions || (canReadSecrets && isLoading)

  useEffect(() => {
    if (!!selectedIdToEdit && isSuccess && !selectedSecretToEdit) {
      toast(`Secret ${selectedIdToEdit} cannot be found`)
      void setSecret({ edit: null })
    }
  }, [isSuccess, selectedIdToEdit, selectedSecretToEdit, setSecret])

  useEffect(() => {
    if (!!selectedIdToDelete && isSuccess && !selectedSecretToDelete && !isSuccessDelete) {
      toast(`Secret ${selectedIdToDelete} cannot be found`)
      void setSecret({ delete: null })
    }
  }, [isSuccess, isSuccessDelete, selectedIdToDelete, selectedSecretToDelete, setSecret])

  return (
    <>
      {showLoadingState ? (
        <GenericSkeletonLoader />
      ) : !canReadSecrets ? (
        <NoPermission resourceText="view this project's edge function secrets" />
      ) : (
        <>
          {isError && <AlertError error={error} subject="Failed to retrieve project secrets" />}

          {isSuccess && (
            <div className="space-y-10">
              {canUpdateSecrets ? (
                <AddNewSecretForm />
              ) : (
                <NoPermission resourceText="manage this project's edge function secrets" />
              )}

              <section className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="text-foreground text-base">Custom secrets</h3>
                    <p className="text-sm text-foreground-light">
                      Secrets you have defined for this project
                    </p>
                  </div>
                  <Input
                    size="small"
                    className="w-full md:w-80"
                    placeholder="Search for a secret"
                    value={searchString}
                    onChange={(e) => setSearchString(e.target.value)}
                    icon={<SearchIcon />}
                  />
                </div>

                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>{headers}</TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCustomSecrets.length > 0 ? (
                        filteredCustomSecrets.map((secret) => (
                          <EdgeFunctionSecret
                            key={secret.name}
                            secret={secret}
                            onSelectEdit={() => void setSecret({ edit: secret.name })}
                            onSelectDelete={() => void setSecret({ delete: secret.name })}
                          />
                        ))
                      ) : customSecrets.length === 0 ? (
                        <TableRow className="[&>td]:hover:bg-inherit">
                          <TableCell colSpan={headers.length}>
                            <p className="text-sm text-foreground">No custom secrets created</p>
                            <p className="text-sm text-foreground-lighter">
                              This project has no custom secrets yet.
                            </p>
                          </TableCell>
                        </TableRow>
                      ) : (
                        <TableRowNoResults
                          className="[&>td]:hover:bg-inherit"
                          colSpan={headers.length}
                          search={searchString}
                        />
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </section>

              <section className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="text-foreground text-base">Default secrets</h3>
                    <p className="text-sm text-foreground-light">
                      Reserved secrets available in every project
                    </p>
                  </div>
                  <DocsButton href={`${DOCS_URL}/guides/functions/secrets#default-secrets`} />
                </div>
                <DefaultEdgeFunctionSecrets secrets={visibleDefaultSecrets} />
              </section>
            </div>
          )}
        </>
      )}

      <EditSecretSheet
        secret={selectedSecretToEdit}
        visible={!!selectedSecretToEdit}
        onClose={() => void setSecret({ edit: null })}
      />

      <ConfirmationModal
        variant="destructive"
        loading={isDeleting}
        visible={!!selectedSecretToDelete}
        confirmLabel="Delete secret"
        confirmLabelLoading="Deleting secret"
        title={`Delete secret “${selectedSecretToDelete?.name}”`}
        onCancel={() => void setSecret({ delete: null })}
        onConfirm={() => {
          if (selectedSecretToDelete) {
            deleteSecret({ projectRef, secrets: [selectedSecretToDelete.name] })
          }
        }}
      >
        {computeEnabled ? (
          <p className="text-sm">
            Ensure none of your <span className="font-medium">edge functions</span> or{' '}
            <span className="font-medium">compute instances</span> are actively using this secret
            before deleting it. This action cannot be undone.
          </p>
        ) : (
          <p className="text-sm">
            Ensure none of your edge functions are actively using this secret before deleting it.
            This action cannot be undone.
          </p>
        )}
      </ConfirmationModal>
    </>
  )
}
