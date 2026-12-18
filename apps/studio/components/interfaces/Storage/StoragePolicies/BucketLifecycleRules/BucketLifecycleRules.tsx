import { useQuery } from '@tanstack/react-query'
import { PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { CardContent, Table, TableBody, TableHead, TableHeader, TableRow } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import {
  canWriteRules,
  describeRule,
  getRuleActionProperties,
  removeRule,
  setRuleStatus,
  type LifecycleRuleStatus,
} from './BucketLifecycleRules.utils'
import { LifecycleRuleRow, type LifecycleRuleColumns } from './LifecycleRuleRow'
import { LifecycleRuleSheet } from './LifecycleRuleSheet'
import {
  useIsStorageLifecycleMultipartEnabled,
  useIsStorageVersioningEnabled,
} from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { getBucketVersioningState } from '@/components/interfaces/Storage/StorageVersioning.constants'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { bucketLifecycleQueryOptions } from '@/data/storage/bucket-lifecycle-query'
import { useBucketLifecycleUpdateMutation } from '@/data/storage/bucket-lifecycle-update-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useTrack } from '@/lib/telemetry/track'

/** `index` null adds a rule, otherwise it is the position of the rule being edited. */
type SheetState = { index: number | null }

interface BucketLifecycleRulesProps {
  projectRef: string
  bucket: Bucket
}

const getSectionDescription = ({ noncurrent, multipart }: LifecycleRuleColumns) => {
  if (noncurrent && multipart) {
    return 'Expire noncurrent versions and abort incomplete multipart uploads in this bucket'
  }
  if (multipart) return 'Abort incomplete multipart uploads in this bucket'
  return 'Expire noncurrent versions of objects in this bucket'
}

const getEmptyStateDescription = ({ noncurrent, multipart }: LifecycleRuleColumns) => {
  if (noncurrent && multipart) {
    return 'No lifecycle rules yet. Noncurrent versions and incomplete multipart uploads are kept until you delete them.'
  }
  if (multipart) {
    return 'No lifecycle rules yet. Incomplete multipart uploads are kept until you abort them.'
  }
  return 'No lifecycle rules yet. Noncurrent versions are kept until you delete them.'
}

/**
 * Noncurrent version expiration only does something in a bucket that has been versioned,
 * while multipart abort applies to any bucket. Rows mirror the API's rule objects field for
 * field.
 */
export const BucketLifecycleRules = ({ projectRef, bucket }: BucketLifecycleRulesProps) => {
  const isStorageVersioningEnabled = useIsStorageVersioningEnabled()
  const isMultipartAbortEnabled = useIsStorageLifecycleMultipartEnabled()
  const isVersionedBucket = getBucketVersioningState(bucket) !== 'disabled'
  const isVisible = isStorageVersioningEnabled && (isVersionedBucket || isMultipartAbortEnabled)

  const track = useTrack()
  const [sheetState, setSheetState] = useState<SheetState | null>(null)
  const [ruleIndexToDelete, setRuleIndexToDelete] = useState<number | null>(null)

  const { can: canUpdateBuckets } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.STORAGE_WRITE
  )

  const {
    data: lifecycle,
    error,
    isPending,
    isError,
    isSuccess,
  } = useQuery({
    ...bucketLifecycleQueryOptions({ projectRef, bucketId: bucket.id }),
    enabled: isVisible,
  })
  const rules = lifecycle?.rules ?? []
  const isWritable = canWriteRules(rules)
  const canEditRules = isSuccess && isWritable && canUpdateBuckets
  // Stored actions stay visible even where the bucket or flag wouldn't offer them.
  const columns: LifecycleRuleColumns = {
    noncurrent:
      isVersionedBucket || rules.some((rule) => rule.noncurrent_version_expiration !== undefined),
    multipart:
      isMultipartAbortEnabled ||
      rules.some((rule) => rule.abort_incomplete_multipart_upload !== undefined),
  }

  const { mutate: updateLifecycle, isPending: isUpdating } = useBucketLifecycleUpdateMutation({
    onError: (error) => toast.error(`Failed to update lifecycle rules: ${error.message}`),
  })

  if (!isVisible) return null

  const ruleToDelete = ruleIndexToDelete === null ? undefined : rules[ruleIndexToDelete]
  const isDeletingLastRule = rules.length === 1

  const handleToggleStatus = (index: number, status: LifecycleRuleStatus) => {
    updateLifecycle(
      { projectRef, bucketId: bucket.id, rules: setRuleStatus(rules, index, status) },
      {
        onSuccess: (_data, variables) => {
          track('storage_bucket_lifecycle_rule_updated', {
            ruleStatus: status,
            ruleCount: variables.rules.length,
            ...getRuleActionProperties(variables.rules[index]),
          })
          toast.success(`Lifecycle rule ${status === 'Enabled' ? 'enabled' : 'disabled'}`)
        },
      }
    )
  }

  const handleDelete = () => {
    if (ruleIndexToDelete === null) return
    updateLifecycle(
      { projectRef, bucketId: bucket.id, rules: removeRule(rules, ruleIndexToDelete) },
      {
        onSuccess: (_data, variables) => {
          track('storage_bucket_lifecycle_rule_removed', { ruleCount: variables.rules.length })
          toast.success('Lifecycle rule deleted')
          setRuleIndexToDelete(null)
        },
      }
    )
  }

  const getEditDisabledReason = () => {
    if (!canUpdateBuckets) return 'You need additional permissions to manage lifecycle rules'
    if (!isWritable) return 'This bucket has rules the dashboard cannot save without losing'
    return undefined
  }
  const editDisabledReason = getEditDisabledReason()

  return (
    <>
      <CardContent className="flex flex-col gap-y-3">
        <div className="flex items-center justify-between gap-x-2">
          <div className="flex flex-col gap-y-0.5">
            <p className="text-sm text-foreground">Lifecycle rules</p>
            <p className="text-sm text-foreground-lighter">{getSectionDescription(columns)}</p>
          </div>
          <ButtonTooltip
            variant="outline"
            icon={<PlusIcon />}
            disabled={!canEditRules}
            onClick={() => setSheetState({ index: null })}
            tooltip={{
              content: {
                side: 'bottom',
                text: canEditRules ? undefined : editDisabledReason,
              },
            }}
          >
            Add rule
          </ButtonTooltip>
        </div>

        {isPending && <ShimmeringLoader className="h-9 py-0" />}

        {isError && (
          <AlertError
            error={error}
            subject="Failed to retrieve lifecycle rules"
            projectRef={projectRef}
          />
        )}

        {isSuccess && !isWritable && (
          <Admonition
            type="default"
            title="Some rules can't be edited here"
            description="This bucket has rules with actions or statuses the dashboard doesn't support. Saving from here would remove them, so manage these rules through the Storage API."
          />
        )}

        {isSuccess && rules.length === 0 && (
          <p className="text-sm text-foreground-lighter">{getEmptyStateDescription(columns)}</p>
        )}
      </CardContent>

      {isSuccess && rules.length > 0 && (
        <CardContent className="p-0">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[28%]">
                  <code className="text-xs">id</code>
                </TableHead>
                <TableHead className="w-[14%]">
                  <code className="text-xs">status</code>
                </TableHead>
                <TableHead className="w-[14%]">
                  <code className="text-xs">filter</code>
                </TableHead>
                {columns.noncurrent && (
                  <>
                    <TableHead>
                      <code className="text-xs">noncurrent_days</code>
                    </TableHead>
                    <TableHead>
                      <code className="text-xs">newer_noncurrent_versions</code>
                    </TableHead>
                  </>
                )}
                {columns.multipart && (
                  <TableHead>
                    <code className="text-xs">days_after_initiation</code>
                  </TableHead>
                )}
                <TableHead className="w-16 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map((rule, index) => (
                <LifecycleRuleRow
                  key={rule.id ?? index}
                  rule={rule}
                  columns={columns}
                  canEdit={canEditRules && !isUpdating}
                  editDisabledReason={editDisabledReason}
                  onEdit={() => setSheetState({ index })}
                  onToggleStatus={(status) => handleToggleStatus(index, status)}
                  onDelete={() => setRuleIndexToDelete(index)}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      )}

      {sheetState !== null && (
        <LifecycleRuleSheet
          projectRef={projectRef}
          bucket={bucket}
          rules={rules}
          index={sheetState.index}
          isMultipartAbortEnabled={isMultipartAbortEnabled}
          onClose={() => setSheetState(null)}
        />
      )}

      <ConfirmationModal
        visible={ruleToDelete !== undefined}
        variant="destructive"
        title="Delete lifecycle rule"
        confirmLabel="Delete rule"
        confirmLabelLoading="Deleting rule..."
        loading={isUpdating}
        onCancel={() => setRuleIndexToDelete(null)}
        onConfirm={handleDelete}
      >
        <div className="flex flex-col gap-y-2 text-sm text-foreground-light">
          <p>
            {ruleToDelete?.id ? (
              <>
                Delete <code className="text-xs">{ruleToDelete.id}</code> from{' '}
              </>
            ) : (
              <span>{'Delete this rule from '}</span>
            )}
            <span className="text-foreground">{bucket.name}</span>
            <span>?</span>
          </p>
          {ruleToDelete !== undefined && (
            <p className="text-foreground-lighter">{describeRule(ruleToDelete)}</p>
          )}
          <p>
            {isDeletingLastRule
              ? 'This is the only rule, so the bucket’s lifecycle configuration will be removed.'
              : 'The remaining rules are saved again unchanged.'}
          </p>
        </div>
      </ConfirmationModal>
    </>
  )
}
