import { useParams } from 'common'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import * as z from 'zod'

import { type DestinationType, type ExistingDestination } from '../DestinationPanel.types'
import { DEFAULT_MAX_FILL_MS } from './DestinationForm.constants'
import { DestinationPanelFormSchema as FormSchema } from './DestinationForm.schema'
import {
  buildBatchConfig,
  buildDestinationConfig,
  buildTableSyncCopyConfig,
} from './DestinationForm.utils'
import { useDestinationValidation } from './useDestinationValidation'
import { useCreateDestinationPipelineMutation } from '@/data/replication/create-destination-pipeline-mutation'
import type { ReplicationPipelineByIdData } from '@/data/replication/pipeline-by-id-query'
import { useReplicationSourcesQuery } from '@/data/replication/sources-query'
import { useStartPipelineMutation } from '@/data/replication/start-pipeline-mutation'
import { type BatchConfig } from '@/data/replication/types'
import { useUpdateDestinationPipelineMutation } from '@/data/replication/update-destination-pipeline-mutation'
import type { ValidationFailure } from '@/data/replication/validate-destination-mutation'
import { useValidatePipelineMutation } from '@/data/replication/validate-pipeline-mutation'
import { isStudioError, type StudioError } from '@/lib/errors/studio-errors'
import {
  PipelineStatusRequestStatus,
  usePipelineRequestStatus,
} from '@/state/replication-pipeline-request-status'

export const useDestinationForm = ({
  selectedType,
  clusterId,
}: {
  selectedType: DestinationType
  /** The cluster this destination belongs to. `undefined` means the default cluster. */
  clusterId: string | undefined
}) => {
  const { ref: projectRef } = useParams()
  const { runWithRequestStatus } = usePipelineRequestStatus({ clusterId })

  const [hasRunValidation, setHasRunValidation] = useState(false)
  const [destinationValidationFailures, setDestinationValidationFailures] = useState<
    ValidationFailure[]
  >([])
  const [pipelineValidationFailures, setPipelineValidationFailures] = useState<ValidationFailure[]>(
    []
  )

  const { data: sourcesData } = useReplicationSourcesQuery({ projectRef, clusterId })
  const sourceId = sourcesData?.sources.find((s) => s.name === projectRef)?.id

  const { validateDestination, isValidatingDestination } = useDestinationValidation({
    projectRef,
    selectedType,
  })

  const { mutateAsync: validatePipeline, isPending: isValidatingPipeline } =
    useValidatePipelineMutation()

  const { mutateAsync: createDestinationPipeline, isPending: creatingDestinationPipeline } =
    useCreateDestinationPipelineMutation({
      onError: () => {},
    })

  const { mutateAsync: updateDestinationPipeline, isPending: updatingDestinationPipeline } =
    useUpdateDestinationPipelineMutation({
      onError: () => {},
    })

  const { mutateAsync: startPipeline, isPending: startingPipeline } = useStartPipelineMutation({
    onError: () => {},
  })

  const isValidating = isValidatingDestination || isValidatingPipeline

  const isSaving =
    creatingDestinationPipeline || updatingDestinationPipeline || startingPipeline || isValidating

  const resetValidation = useCallback(() => {
    setHasRunValidation(false)
    setDestinationValidationFailures([])
    setPipelineValidationFailures([])
  }, [])

  // Helper function to validate configuration
  const validateConfiguration = async ({
    data,
    onValidationFail,
  }: {
    data: z.infer<typeof FormSchema>
    onValidationFail: () => void
  }) => {
    if (!projectRef || !sourceId) return { canContinue: false, warnings: [] }

    let tableSyncCopy
    try {
      tableSyncCopy = buildTableSyncCopyConfig({
        mode: data.tableSyncCopyMode,
        selectedTableIds: data.tableSyncCopyTableIds,
      })
    } catch (error) {
      toast.error((error as Error).message)
      return { canContinue: false, warnings: [] }
    }

    setHasRunValidation(true)

    // Call both validation endpoints in parallel and wait for both to complete
    // even if one fails - this makes the validation feel like a single operation
    const results = await Promise.allSettled([
      validateDestination({
        data,
        clusterId,
        sourceId,
        publicationName: data.publicationName,
        maxFillMs: data.maxFillMs,
        maxTableSyncWorkers: data.maxTableSyncWorkers,
        maxCopyConnectionsPerTable: data.maxCopyConnectionsPerTable,
        invalidatedSlotBehavior: data.invalidatedSlotBehavior,
        tableSyncCopy,
      }),
      validatePipeline({
        projectRef,
        clusterId,
        sourceId,
        publicationName: data.publicationName,
        maxFillMs: data.maxFillMs,
        maxTableSyncWorkers: data.maxTableSyncWorkers,
        maxCopyConnectionsPerTable: data.maxCopyConnectionsPerTable,
        invalidatedSlotBehavior: data.invalidatedSlotBehavior,
        tableSyncCopy,
      }),
    ])

    // Extract results from settled promises
    const destResult = results[0]
    const pipelineResult = results[1]

    // Check if any validation request failed completely
    const hasRequestError = results.some((r) => r.status === 'rejected')

    if (hasRequestError) {
      // If any request failed, surface the upstream message so users see why
      const rejected = results.find((r): r is PromiseRejectedResult => r.status === 'rejected')
      const reason =
        rejected?.reason instanceof Error ? rejected.reason.message : 'Please try again.'
      toast.error(`Failed to validate configuration: ${reason}`)
      setHasRunValidation(false)
      return { canContinue: false, warnings: [] }
    }

    // Both requests succeeded, extract validation failures
    const destValidationResult =
      destResult.status === 'fulfilled' ? destResult.value : { validation_failures: [] }
    const pipelineValidationResult =
      pipelineResult.status === 'fulfilled' ? pipelineResult.value : { validation_failures: [] }

    setDestinationValidationFailures(destValidationResult.validation_failures)
    setPipelineValidationFailures(pipelineValidationResult.validation_failures)

    // Check if there are critical failures or warnings
    const allFailures = [
      ...destValidationResult.validation_failures,
      ...pipelineValidationResult.validation_failures,
    ]
    const hasCriticalFailures = allFailures.some((f) => f.failure_type === 'critical')
    const hasAnyFailures = allFailures.length > 0
    const warnings = allFailures.filter((f) => f.failure_type === 'warning')

    if (hasAnyFailures) onValidationFail()

    return { canContinue: !hasCriticalFailures, warnings }
  }

  const submitPipeline = async ({
    data,
    existingDestination,
    existingBatch,
    onSuccess,
    onClose,
  }: {
    data: z.infer<typeof FormSchema>
    existingDestination?: ExistingDestination
    existingBatch?: ReplicationPipelineByIdData['config']['batch']
    onSuccess: () => void
    onClose: () => void
  }) => {
    if (!projectRef) return console.error('Project ref is required')
    if (!sourceId) return console.error('Source id is required')

    const editMode = !!existingDestination

    try {
      const destinationConfig = buildDestinationConfig({
        projectRef,
        selectedType,
        data,
      })

      if (!destinationConfig) throw new Error('Destination configuration is missing.')

      const shouldSendBatch =
        !editMode || data.maxFillMs !== (existingBatch?.max_fill_ms ?? DEFAULT_MAX_FILL_MS)
      const batchConfig: BatchConfig | undefined = shouldSendBatch
        ? buildBatchConfig({
            maxFillMs: data.maxFillMs,
            existingBatch,
          })
        : undefined
      const hasBatchFields = batchConfig !== undefined
      const tableSyncCopy = buildTableSyncCopyConfig({
        mode: data.tableSyncCopyMode,
        selectedTableIds: data.tableSyncCopyTableIds,
      })

      const pipelineConfig = {
        publicationName: data.publicationName,
        maxTableSyncWorkers: data.maxTableSyncWorkers,
        maxCopyConnectionsPerTable: data.maxCopyConnectionsPerTable,
        invalidatedSlotBehavior: data.invalidatedSlotBehavior,
        tableSyncCopy,
        ...(hasBatchFields ? { batch: batchConfig } : {}),
      }

      if (editMode && existingDestination) {
        const pipelineId = existingDestination.pipelineId
        if (!pipelineId) return console.error('Pipeline id is required')

        const update = () =>
          updateDestinationPipeline(
            {
              destinationId: existingDestination.destinationId,
              pipelineId,
              projectRef,
              clusterId,
              destinationName: data.name,
              destinationConfig,
              pipelineConfig,
              sourceId,
            },
            { onSuccess }
          )

        await runWithRequestStatus(
          pipelineId,
          existingDestination.enabled
            ? PipelineStatusRequestStatus.StopRequested
            : PipelineStatusRequestStatus.None,
          update
        )
        toast.success(
          existingDestination.enabled
            ? 'Settings applied.'
            : 'Settings applied. The pipeline remains stopped.'
        )
        onClose()
      } else {
        const { pipeline_id: pipelineId } = await createDestinationPipeline(
          {
            projectRef,
            clusterId,
            destinationName: data.name,
            destinationConfig,
            pipelineConfig,
            sourceId,
          },
          { onSuccess }
        )
        // Creation has committed. Close the form even if starting fails, so retrying cannot
        // create a duplicate pipeline; the new row offers its own start action.
        onClose()
        await runWithRequestStatus(pipelineId, PipelineStatusRequestStatus.StartRequested, () =>
          startPipeline({ projectRef, pipelineId, clusterId })
        )
        toast.success('Pipeline created. Starting…')
      }
    } catch (error) {
      if (
        !editMode &&
        isStudioError(error) &&
        error.code === 400 &&
        error.message === 'Cluster does not accept new pipelines. Choose another region.'
      ) {
        toast.error('Pipeline creation is currently unavailable for this project.')
        return
      }

      let action = 'create and start pipeline'
      if (editMode) {
        action = existingDestination?.enabled
          ? 'apply changes and restart pipeline'
          : 'apply changes'
      }
      toast.error(`Failed to ${action}: ${(error as StudioError).message}`)
    }
  }

  return {
    isValidating,
    validateConfiguration,
    isSaving,
    submitPipeline,
    hasRunValidation,
    destinationValidationFailures,
    pipelineValidationFailures,
    resetValidation,
  }
}
