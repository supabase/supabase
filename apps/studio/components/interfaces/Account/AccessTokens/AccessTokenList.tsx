import { getRouteApi } from '@tanstack/react-router'
import { KeyIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from 'ui'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import type { AccessTokenSortColumn } from './AccessToken.types'
import { filterAndSortTokens, handleSortChange } from './AccessToken.utils'
import { RowLoading } from './AccessTokenTable/RowLoading'
import { TableContainer } from './AccessTokenTable/TableContainer'
import { ExpiresCell, LastUsedCell, TokenNameCell } from './AccessTokenTable/TokenCells'
import { useMergedAccessTokens, type MergedAccessToken } from './hooks/useMergedAccessTokens'
import { ViewTokenSheet } from './Scoped/ViewTokenSheet'
import { AlertError } from '@/components/ui/AlertError'
import { useAccessTokenDeleteMutation } from '@/data/access-tokens/access-tokens-delete-mutation'
import { useScopedAccessTokenDeleteMutation } from '@/data/scoped-access-tokens/scoped-access-tokens-delete-mutation'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { useTrack } from '@/lib/telemetry/track'

const routeApi = getRouteApi('/_app/account/tokens/')

export interface AccessTokenListProps {
  searchString?: string
  scopedTokensEnabled?: boolean
  onDeleteSuccess: (id: number | string) => void
}

export const AccessTokenList = ({
  searchString = '',
  scopedTokensEnabled,
  onDeleteSuccess,
}: AccessTokenListProps) => {
  const track = useTrack()
  const [tokenToShow, setTokenToShow] = useState<MergedAccessToken | undefined>(undefined)
  const [tokenToDelete, setTokenToDelete] = useState<MergedAccessToken | undefined>(undefined)
  const updateSearch = useUpdateSearch('/_app/account/tokens/')
  const sort = routeApi.useSearch({ select: (search) => search.sort })

  const { tokens, error, isLoading, isError } = useMergedAccessTokens({ scopedTokensEnabled })

  const { mutate: deleteClassicToken, isPending: isPendingClassicToken } =
    useAccessTokenDeleteMutation({
      onSuccess: (_, vars) => {
        track('access_token_removed', { tokenType: 'classic' })
        onDeleteSuccess(vars.id)
        toast.success('Successfully deleted access token')
        setTokenToDelete(undefined)
      },
      onError: (error) => {
        toast.error(`Failed to delete access token: ${error.message}`)
      },
    })

  const { mutate: deleteScopedToken, isPending: isPendingScopedToken } =
    useScopedAccessTokenDeleteMutation({
      onSuccess: (_, vars) => {
        track('access_token_removed', { tokenType: 'scoped' })
        onDeleteSuccess(vars.id)
        toast.success('Successfully deleted access token')
        setTokenToDelete(undefined)
      },
      onError: (error) => {
        toast.error(`Failed to delete access token: ${error.message}`)
      },
    })

  const onSortChange = (column: AccessTokenSortColumn) => {
    handleSortChange(sort, column, (nextSort) => void updateSearch({ sort: nextSort }))
  }

  const filteredTokens = useMemo(
    () => filterAndSortTokens(tokens, searchString, sort),
    [tokens, searchString, sort]
  )

  const empty = filteredTokens?.length === 0 && !isLoading

  const handleConfirmDelete = () => {
    if (!tokenToDelete) return
    if (tokenToDelete.kind === 'classic') deleteClassicToken({ id: tokenToDelete.id as number })
    else deleteScopedToken({ id: tokenToDelete.id as string })
  }

  if (isError) {
    return (
      <TableContainer sort={sort} onSortChange={onSortChange}>
        <TableRow>
          <TableCell colSpan={4} className="p-0">
            <AlertError
              error={error}
              subject="Failed to retrieve access tokens"
              className="rounded-none border-0"
            />
          </TableCell>
        </TableRow>
      </TableContainer>
    )
  }

  if (isLoading) {
    return (
      <TableContainer sort={sort} onSortChange={onSortChange}>
        <RowLoading />
        <RowLoading />
      </TableContainer>
    )
  }

  if (empty) {
    return (
      <TableContainer sort={sort} onSortChange={onSortChange}>
        <TableRow>
          <TableCell colSpan={4} className="py-12">
            <p className="text-sm text-center text-foreground">No access tokens found</p>
            <p className="text-sm text-center text-foreground-light">
              You do not have any tokens created yet
            </p>
          </TableCell>
        </TableRow>
      </TableContainer>
    )
  }

  return (
    <>
      <TableContainer sort={sort} onSortChange={onSortChange}>
        {filteredTokens?.map((x) => (
          <TableRow key={x.token_alias}>
            <TokenNameCell
              name={x.name}
              tokenAlias={x.token_alias}
              isClassic={x.kind === 'classic'}
              scopedTokensEnabled={scopedTokensEnabled}
            />
            <LastUsedCell lastUsedAt={x.last_used_at} />
            <ExpiresCell expiresAt={x.expires_at} />
            <TableCell>
              <div className="flex items-center justify-end gap-x-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-label="More options" className="w-7" icon={<MoreVerticalIcon />} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="bottom" align="end" className="w-40">
                    {x.kind === 'scoped' && (
                      <>
                        <DropdownMenuItem className="gap-x-2" onClick={() => setTokenToShow(x)}>
                          <KeyIcon size={12} />
                          <p>View permissions</p>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    <DropdownMenuItem className="gap-x-2" onClick={() => setTokenToDelete(x)}>
                      <TrashIcon size={12} />
                      <p>Delete token</p>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableContainer>

      <ConfirmationModal
        visible={tokenToDelete != null}
        variant="destructive"
        title="Confirm to delete"
        confirmLabel="Delete"
        confirmLabelLoading="Deleting"
        onCancel={() => setTokenToDelete(undefined)}
        onConfirm={handleConfirmDelete}
        loading={isPendingClassicToken || isPendingScopedToken}
      >
        <p className="py-4 text-sm text-foreground-light">
          This action cannot be undone. Are you sure you want to delete "{tokenToDelete?.name}"
          token?
        </p>
      </ConfirmationModal>

      <ViewTokenSheet
        visible={tokenToShow != null}
        onClose={() => setTokenToShow(undefined)}
        tokenId={tokenToShow ? String(tokenToShow.id) : undefined}
      />
    </>
  )
}
