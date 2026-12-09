import { useParams } from 'common'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import type { ReplicationCluster } from './useReplicationClusters'
import { AlertError } from '@/components/ui/AlertError'
import { classifyError } from '@/data/error-classification'
import { useDeleteReplicationTenantMutation } from '@/data/replication/delete-tenant-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'

interface DisablePipelinesDialogProps {
  open: boolean
  setOpen: (value: boolean) => void
  clusters: Pick<ReplicationCluster, 'clusterId' | 'regionName'>[]
  canConfirm?: boolean
  hasPipelines: boolean
}

type DisableRegion = {
  clusterId: string | undefined
  name: string
}

type DisableFailure = {
  regions: (DisableRegion & { error: StudioError })[]
  hasPartialSuccess: boolean
}

export const DisablePipelinesDialog = ({
  open,
  setOpen,
  clusters,
  canConfirm = true,
  hasPipelines,
}: DisablePipelinesDialogProps) => {
  const { ref: projectRef } = useParams()
  const [failure, setFailure] = useState<DisableFailure | null>(null)
  const { mutateAsync: deleteReplicationTenant } = useDeleteReplicationTenantMutation({
    onError: () => {},
  })

  const hasPartialSuccess = failure?.hasPartialSuccess ?? false
  const hasMultipleFailures = !!failure && failure.regions.length > 1
  const getFailureTitle = () => {
    if (hasMultipleFailures) return 'Could not disable Pipelines in some regions'
    const failedRegion = failure?.regions[0]
    return failedRegion
      ? `Could not disable Pipelines in ${failedRegion.name}`
      : 'Could not disable Pipelines'
  }

  const handleConfirm = async () => {
    if (!canConfirm) throw new Error('Pipeline regions could not be verified')
    const targetRegions =
      failure?.regions ??
      clusters.map(({ clusterId, regionName }) => ({
        clusterId,
        name:
          regionName ?? (clusterId === undefined ? 'the default region' : `region ${clusterId}`),
      }))

    if (!projectRef) {
      const error = classifyError(new Error('Project ref is required'))
      setFailure({
        regions: targetRegions.map((region) => ({ ...region, error })),
        hasPartialSuccess,
      })
      throw error
    }

    const failedRegions: DisableFailure['regions'] = []
    let firstError: StudioError | undefined
    // Regional tenants share the same source database. Delete them in sequence to avoid concurrent schema removal.
    for (const region of targetRegions) {
      try {
        await deleteReplicationTenant({ projectRef, clusterId: region.clusterId })
      } catch (error) {
        const regionError = classifyError(error)
        failedRegions.push({ ...region, error: regionError })
        firstError ??= regionError
      }
    }

    if (firstError) {
      setFailure({
        regions: failedRegions,
        hasPartialSuccess: hasPartialSuccess || failedRegions.length < targetRegions.length,
      })
      throw firstError
    }

    toast.success('Pipelines has been disabled')
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setFailure(null)
    setOpen(nextOpen)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent size="small">
        <AlertDialogHeader>
          <AlertDialogTitle>Disable Pipelines</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the etl schema and all Pipelines-managed resources from your database. Data
            already at destinations is kept. Read replicas are not affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {!canConfirm && (
          <AlertDialogBody>
            <Admonition
              type="destructive"
              title={
                hasPipelines
                  ? 'Delete all pipelines before disabling Pipelines'
                  : 'Unable to verify every region'
              }
              description={
                hasPipelines
                  ? 'Close this dialog and delete the remaining pipelines, then try again.'
                  : 'Close this dialog and check the regional pipeline status before trying again.'
              }
            />
          </AlertDialogBody>
        )}
        {failure && (
          <AlertDialogBody>
            <AlertError
              projectRef={projectRef}
              subject={getFailureTitle()}
              error={failure.regions[0]?.error}
              description="Retry to finish disabling Pipelines in the remaining regions."
              hideContactSupport
            >
              {hasMultipleFailures && (
                <>
                  <p>Pipelines remains enabled in:</p>
                  <ul>
                    {failure.regions.map(({ clusterId, name, error }) => (
                      <li key={clusterId ?? 'default'}>
                        {name}: {error.message}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {hasPartialSuccess && <p>Pipelines was disabled in the other regions.</p>}
            </AlertError>
          </AlertDialogBody>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="danger" disabled={!canConfirm} onClick={handleConfirm}>
            {failure ? 'Retry' : 'Disable Pipelines'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
