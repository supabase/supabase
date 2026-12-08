import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { SqlEditor, TableEditor } from 'icons'
import { MoreVerticalIcon, SearchIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageSection,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { CreateVectorTableSheet } from '../CreateVectorTableSheet'
import { DeleteVectorBucketModal } from '../DeleteVectorBucketModal'
import { DeleteVectorTableModal } from '../DeleteVectorTableModal'
import { useS3VectorsWrapperExtension } from '../useS3VectorsWrapper'
import { useS3VectorsWrapperInstance } from '../useS3VectorsWrapperInstance'
import { useSelectedVectorBucket } from '../useSelectedVectorBuckets'
import { InitializeForeignSchemaDialog } from './InitializeForeignSchemaDialog'
import {
  ExtensionNeedsUpgrade,
  ExtensionNotInstalled,
  WrapperMissing,
} from './VectorBucketCallouts'
import { VectorBucketTableExamplesSheet } from './VectorBucketTableExamplesSheet'
import { AlertError } from '@/components/ui/AlertError'
import { TableRowNoResults } from '@/components/ui/TableRowNoResults'
import { useVectorBucketQuery } from '@/data/storage/vector-bucket-query'
import { useVectorBucketsIndexesQuery } from '@/data/storage/vector-buckets-indexes-query'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { navigateToUrl } from '@/lib/navigation'

const vectorBucketRouteApi = getRouteApi('/project/$ref/storage/vectors/buckets/$bucketId')

export const VectorBucketDetails = () => {
  const navigate = useNavigate()
  const { ref: projectRef, bucketId } = useParams()
  const updateSearch = useUpdateSearch('/project/$ref/storage/vectors/buckets/$bucketId')
  const { data: _bucket, isSuccess } = useSelectedVectorBucket()

  const [filterString, setFilterString] = useState('')
  const showDeleteModal = vectorBucketRouteApi.useSearch({ select: (s) => s.delete ?? false })

  const {
    data: bucket,
    error: bucketError,
    isSuccess: isSuccessBucket,
    isError: isErrorBucket,
  } = useVectorBucketQuery(
    { projectRef, vectorBucketName: bucketId },
    { enabled: isSuccess && !!_bucket }
  )

  const { data, isPending: isLoadingIndexes } = useVectorBucketsIndexesQuery({
    projectRef,
    vectorBucketName: bucket?.vectorBucketName,
  })
  const allIndexes = data?.indexes ?? []

  const filteredList =
    filterString.length === 0
      ? allIndexes
      : allIndexes.filter((index) =>
          index.indexName.toLowerCase().includes(filterString.toLowerCase())
        )

  const { extension: wrappersExtension, state: extensionState } = useS3VectorsWrapperExtension()

  const {
    data: wrapperInstance,
    meta: wrapperMeta,
    isLoading: isLoadingWrapper,
  } = useS3VectorsWrapperInstance({ bucketId })

  const isLoading = isLoadingIndexes || isLoadingWrapper
  const hasSetUpForeignSchema = (wrapperInstance?.server_options ?? []).find((x) =>
    x.startsWith('supabase_target_schema')
  )

  const state = isLoading
    ? 'loading'
    : extensionState === 'installed'
      ? wrapperInstance
        ? 'added'
        : 'missing'
      : extensionState

  return (
    <>
      {isErrorBucket ? (
        <PageContainer size="default">
          <PageSection>
            <AlertError subject="Failed to fetch vector buckets" error={bucketError} />
          </PageSection>
        </PageContainer>
      ) : (
        <PageContainer size="default">
          <PageSection className="gap-y-4">
            <PageSectionMeta>
              <PageSectionSummary>
                <PageSectionTitle>Tables</PageSectionTitle>
                <PageSectionDescription>
                  Vector tables stored in this bucket.
                </PageSectionDescription>
              </PageSectionSummary>
            </PageSectionMeta>
            <div className="flex flex-row justify-between">
              <Input
                size="tiny"
                placeholder="Search for a table"
                value={filterString}
                onChange={(e) => setFilterString(e.target.value)}
                icon={<SearchIcon />}
                className="w-48"
              />
              <div className="flex items-center gap-x-2">
                {!!wrapperInstance && !hasSetUpForeignSchema && <InitializeForeignSchemaDialog />}
                <CreateVectorTableSheet bucketName={bucket?.vectorBucketName} />
              </div>
            </div>

            {state === 'not-installed' && (
              <ExtensionNotInstalled
                projectRef={projectRef!}
                wrapperMeta={wrapperMeta!}
                wrappersExtension={wrappersExtension!}
              />
            )}
            {state === 'needs-upgrade' && (
              <ExtensionNeedsUpgrade
                projectRef={projectRef!}
                wrapperMeta={wrapperMeta!}
                wrappersExtension={wrappersExtension!}
              />
            )}

            {state === 'missing' && <WrapperMissing bucketName={bucket?.vectorBucketName} />}
            {isLoadingIndexes ? (
              <GenericSkeletonLoader />
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead
                        className={filteredList.length === 0 ? 'text-foreground-muted' : undefined}
                      >
                        Name
                      </TableHead>
                      <TableHead
                        className={filteredList.length === 0 ? 'text-foreground-muted' : undefined}
                      >
                        Dimension
                      </TableHead>
                      <TableHead
                        className={filteredList.length === 0 ? 'text-foreground-muted' : undefined}
                      >
                        Distance metric
                      </TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredList.length === 0 ? (
                      <TableRowNoResults
                        className="[&>td]:hover:bg-inherit"
                        colSpan={3}
                        search={filterString}
                      >
                        {filterString.length === 0 ? (
                          <>
                            <p className="text-sm text-foreground">No tables yet</p>
                            <p className="text-sm text-foreground-lighter">
                              Create your first table to get started
                            </p>
                          </>
                        ) : undefined}
                      </TableRowNoResults>
                    ) : (
                      filteredList.map((index, idx: number) => {
                        const id = `index-${idx}`
                        const name = index.indexName

                        const foreignTable = wrapperInstance?.tables?.find(
                          (x) => x.name === index.indexName
                        )

                        return (
                          <TableRow key={id}>
                            <TableCell>{name}</TableCell>
                            <TableCell>
                              <p className="text-foreground-lighter">{index.dimension}</p>
                            </TableCell>
                            <TableCell>
                              <p className="text-foreground-lighter">{index.distanceMetric}</p>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-row justify-end gap-2">
                                <VectorBucketTableExamplesSheet index={index} />
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      aria-label="More options"
                                      className="w-7"
                                      icon={<MoreVerticalIcon />}
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent side="bottom" align="end" className="w-40">
                                    {!!foreignTable ? (
                                      <>
                                        <DropdownMenuItem
                                          className="flex items-center space-x-2"
                                          asChild
                                        >
                                          <Link
                                            to="/project/$ref/sql/$id"
                                            params={{ ref: projectRef ?? '_', id: 'new' }}
                                            search={{
                                              content: `select * from "${foreignTable.schema}"."${foreignTable.name}";`,
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            <SqlEditor
                                              size={12}
                                              className="text-foreground-lighter"
                                            />
                                            <p>Query in SQL Editor</p>
                                          </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          className="flex items-center space-x-2"
                                          asChild
                                        >
                                          <Link
                                            to="/project/$ref/editor/$id"
                                            params={{
                                              ref: projectRef ?? '_',
                                              id: String(foreignTable.id),
                                            }}
                                            search={{ schema: foreignTable.schema }}
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            <TableEditor
                                              size={12}
                                              className="text-foreground-lighter"
                                            />
                                            <p>View in Table Editor</p>
                                          </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                      </>
                                    ) : null}
                                    <DropdownMenuItem
                                      className="flex items-center space-x-2"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        void updateSearch(
                                          { deleteTable: index.indexName },
                                          { replace: false }
                                        )
                                      }}
                                    >
                                      <Trash2Icon size={12} className="text-foreground-lighter" />
                                      <p>Delete table</p>
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </Card>
            )}
          </PageSection>

          <PageSection>
            <PageSectionMeta>
              <PageSectionSummary>
                <PageSectionTitle>Manage</PageSectionTitle>
              </PageSectionSummary>
            </PageSectionMeta>
            <Card>
              <CardContent className="flex flex-col md:flex-row md:justify-between gap-y-4 gap-x-8 md:items-center">
                <div className="flex flex-col">
                  <h3>Delete bucket</h3>
                  <p className="text-sm text-foreground-lighter">
                    This will also delete any data in your bucket. Make sure you have a backup if
                    you want to keep your data.
                  </p>
                </div>
                <Button
                  variant="danger"
                  disabled={!isSuccessBucket}
                  onClick={() => void updateSearch({ delete: true }, { replace: false })}
                >
                  Delete bucket
                </Button>
              </CardContent>
            </Card>
          </PageSection>
        </PageContainer>
      )}

      <DeleteVectorTableModal />

      <DeleteVectorBucketModal
        visible={showDeleteModal}
        bucketName={bucket?.vectorBucketName}
        onCancel={() => void updateSearch({ delete: undefined }, { replace: false })}
        onSuccess={() => {
          void navigateToUrl(navigate, `/project/${projectRef}/storage/vectors`)
        }}
      />
    </>
  )
}
