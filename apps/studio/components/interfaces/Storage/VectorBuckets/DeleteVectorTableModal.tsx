import { getRouteApi } from '@tanstack/react-router'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { useS3VectorsWrapperInstance } from './useS3VectorsWrapperInstance'
import { useFDWDropForeignTableMutation } from '@/data/fdw/fdw-drop-foreign-table-mutation'
import { useVectorBucketIndexDeleteMutation } from '@/data/storage/vector-bucket-index-delete-mutation'
import { useVectorBucketsIndexesQuery } from '@/data/storage/vector-buckets-indexes-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

const vectorBucketRouteApi = getRouteApi('/project/$ref/storage/vectors/buckets/$bucketId')
const { useQueryState } = createQueryHooks(vectorBucketRouteApi.id)

export const DeleteVectorTableModal = () => {
  const { ref: projectRef, bucketId } = vectorBucketRouteApi.useParams()
  const { data: project } = useSelectedProjectQuery()

  const [selectedTableIdToDeleteParam, setSelectedTableIdToDelete] = useQueryState('deleteTable', {
    history: 'push',
  })
  const selectedTableIdToDelete = selectedTableIdToDeleteParam || null

  const { data, isSuccess: isSuccessIndexes } = useVectorBucketsIndexesQuery({
    projectRef,
    vectorBucketName: bucketId,
  })
  const allIndexes = data?.indexes ?? []
  const table = allIndexes.find((index) => index.indexName === selectedTableIdToDelete)

  const { data: wrapperInstance } = useS3VectorsWrapperInstance({ bucketId })
  const foreignTable = wrapperInstance?.tables?.find((x) => x.name === table?.indexName)

  const { mutateAsync: deleteForeignTable } = useFDWDropForeignTableMutation({
    onError: () => {},
  })

  const {
    mutate: deleteIndex,
    isPending: isDeleting,
    isSuccess: isSuccessDelete,
  } = useVectorBucketIndexDeleteMutation({
    onSuccess: (_, vars) => {
      try {
        if (!!foreignTable) {
          deleteForeignTable({
            projectRef: project?.ref,
            connectionString: project?.connectionString,
            schemaName: foreignTable.schema,
            tableName: foreignTable.name,
          })
        }
        toast.success(`Table "${vars.indexName}" deleted successfully`)
        void setSelectedTableIdToDelete(null)
      } catch (error: any) {
        toast.success(
          `Table "${vars.indexName}" deleted successfully, but its corresponding foreign table failed to clean up: ${error.message}`
        )
      }
    },
  })

  const onConfirmDelete = () => {
    if (!project?.ref) return console.error('Project ref is required')
    if (!table) return console.error('Vector table is required')

    deleteIndex({
      projectRef: project?.ref,
      bucketName: table.vectorBucketName,
      indexName: table.indexName,
    })
  }

  useEffect(() => {
    if (!!selectedTableIdToDelete && isSuccessIndexes && !table && !isSuccessDelete) {
      toast(`Table ${selectedTableIdToDelete} cannot be found in your bucket`)
      void setSelectedTableIdToDelete(null)
    }
  }, [
    isSuccessIndexes,
    selectedTableIdToDelete,
    table,
    setSelectedTableIdToDelete,
    isSuccessDelete,
  ])

  return (
    <ConfirmationModal
      visible={!!table}
      loading={isDeleting}
      variant="destructive"
      title={`Confirm to delete table "${table?.indexName}"`}
      onConfirm={onConfirmDelete}
      onCancel={() => void setSelectedTableIdToDelete(null)}
    >
      {/* [Joshen] Can probably beef up more details here - what are potential side effects of deleting a table */}
      <p className="text-sm">This action cannot be undone.</p>
    </ConfirmationModal>
  )
}
