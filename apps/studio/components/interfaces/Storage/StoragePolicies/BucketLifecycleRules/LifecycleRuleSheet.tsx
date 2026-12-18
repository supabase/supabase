import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Form,
  FormControl,
  FormField,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetSection,
  SheetTitle,
  Switch,
} from 'ui'
import { CodeBlock } from 'ui-patterns/CodeBlock'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import {
  buildLifecycleRequestPreview,
  getOtherRuleIds,
  getRuleActionProperties,
  upsertRule,
  withRule,
} from './BucketLifecycleRules.utils'
import { LifecycleRuleActionFields } from './LifecycleRuleActionFields'
import {
  createRuleSchema,
  fromFormValues,
  toDraftRule,
  toFormValues,
  type RuleFormValues,
} from './LifecycleRuleSheet.schema'
import { getBucketVersioningState } from '@/components/interfaces/Storage/StorageVersioning.constants'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import type { BucketLifecycleRule } from '@/data/storage/bucket-lifecycle-query'
import { useBucketLifecycleUpdateMutation } from '@/data/storage/bucket-lifecycle-update-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { useTrack } from '@/lib/telemetry/track'

interface LifecycleRuleSheetProps {
  projectRef: string
  bucket: Bucket
  rules: readonly BucketLifecycleRule[]
  /** `null` adds a new rule, otherwise the position of the rule being edited. */
  index: number | null
  isMultipartAbortEnabled: boolean
  onClose: () => void
}

/** Mounted only while open, so each rule starts from its own stored values. */
export const LifecycleRuleSheet = ({
  projectRef,
  bucket,
  rules,
  index,
  isMultipartAbortEnabled,
  onClose,
}: LifecycleRuleSheetProps) => {
  const formId = useId()
  const track = useTrack()
  const isNewRule = index === null
  const storedRule = index === null ? undefined : rules[index]
  const isVersionedBucket = getBucketVersioningState(bucket) !== 'disabled'

  // An action the rule already has is always shown, so saving can't drop it unseen.
  const showNoncurrentVersionExpiration =
    isVersionedBucket || storedRule?.noncurrent_version_expiration !== undefined
  const showAbortIncompleteMultipartUpload =
    isMultipartAbortEnabled || storedRule?.abort_incomplete_multipart_upload !== undefined

  const otherRuleIds = useMemo(() => getOtherRuleIds(rules, index), [rules, index])
  const schema = useMemo(() => createRuleSchema(otherRuleIds), [otherRuleIds])

  const form = useForm<RuleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(storedRule, { isVersionedBucket }),
  })

  const {
    confirmOnClose,
    handleOpenChange,
    modalProps: closeConfirmationModalProps,
  } = useConfirmOnClose({
    checkIsDirty: () => form.formState.isDirty,
    onClose,
  })

  const [
    id,
    enabled,
    expireNoncurrentVersions,
    noncurrentDays,
    newerNoncurrentVersions,
    abortIncompleteMultipartUploads,
    daysAfterInitiation,
  ] = useWatch({
    control: form.control,
    name: [
      'id',
      'enabled',
      'expireNoncurrentVersions',
      'noncurrentDays',
      'newerNoncurrentVersions',
      'abortIncompleteMultipartUploads',
      'daysAfterInitiation',
    ],
  })

  const draftRule = toDraftRule({
    id,
    enabled,
    expireNoncurrentVersions,
    noncurrentDays,
    newerNoncurrentVersions,
    abortIncompleteMultipartUploads,
    daysAfterInitiation,
  })
  const requestPreview = buildLifecycleRequestPreview({
    projectRef,
    bucketId: bucket.id,
    rules: withRule(rules, index, draftRule),
  })

  const { mutate: updateLifecycle, isPending } = useBucketLifecycleUpdateMutation({
    onSuccess: (_data, variables) => {
      // Every rule is writable while the sheet is open, so positions line up with `rules`.
      const savedRule = variables.rules[index ?? variables.rules.length - 1]
      track(
        isNewRule
          ? 'storage_bucket_lifecycle_rule_created'
          : 'storage_bucket_lifecycle_rule_updated',
        {
          ruleStatus: savedRule.status,
          ruleCount: variables.rules.length,
          ...getRuleActionProperties(savedRule),
        }
      )
      toast.success(isNewRule ? 'Lifecycle rule added' : 'Lifecycle rule updated')
      onClose()
    },
    onError: (error) => {
      toast.error(`Failed to save lifecycle rule: ${error.message}`)
    },
  })

  const handleSubmit = (values: RuleFormValues) => {
    updateLifecycle({
      projectRef,
      bucketId: bucket.id,
      rules: upsertRule(rules, index, fromFormValues(values)),
    })
  }

  return (
    <>
      <Sheet open onOpenChange={handleOpenChange}>
        <SheetContent
          showClose={false}
          size="default"
          className="flex h-full w-full max-w-full flex-col gap-0 sm:w-[560px]! sm:max-w-[560px]"
        >
          <SheetHeader>
            <SheetTitle>{isNewRule ? 'Add lifecycle rule' : 'Edit lifecycle rule'}</SheetTitle>
            <SheetDescription>
              Applies to the whole <span className="text-foreground">{bucket.name}</span> bucket
            </SheetDescription>
          </SheetHeader>

          <Form {...form}>
            <form
              id={formId}
              className="flex-1 overflow-y-auto"
              onSubmit={form.handleSubmit(handleSubmit)}
            >
              <SheetSection className="flex flex-col gap-y-6">
                <FormField
                  control={form.control}
                  name="id"
                  render={({ field }) => (
                    <FormItemLayout
                      layout="vertical"
                      label="Rule ID"
                      labelOptional={<code className="text-xs">id</code>}
                      description="Must be unique within the bucket. Leave blank to have Storage generate one."
                    >
                      <FormControl>
                        <Input {...field} placeholder="e.g. expire-noncurrent-versions" />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />

                <FormField
                  control={form.control}
                  name="enabled"
                  render={({ field }) => (
                    <FormItemLayout
                      layout="flex-row-reverse"
                      label={
                        <>
                          Enabled <code className="text-xs ml-1">status</code>
                        </>
                      }
                      description="A disabled rule is kept but not applied"
                    >
                      <FormControl>
                        <Switch
                          aria-label="Enabled"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />

                <FormItemLayout
                  layout="vertical"
                  label="Scope"
                  labelOptional={<code className="text-xs">filter</code>}
                  description="Rules apply to every object in the bucket. Prefix filters aren't supported yet."
                >
                  <Input readOnly disabled value="Whole bucket" aria-label="Scope" />
                </FormItemLayout>

                <LifecycleRuleActionFields
                  control={form.control}
                  showNoncurrentVersionExpiration={showNoncurrentVersionExpiration}
                  showAbortIncompleteMultipartUpload={showAbortIncompleteMultipartUpload}
                />
              </SheetSection>

              <SheetSection className="flex flex-col gap-y-2 border-t">
                <div className="flex flex-col gap-y-0.5">
                  <p className="text-sm text-foreground">Request</p>
                  <p className="text-sm text-foreground-lighter">
                    Saving replaces the bucket's whole lifecycle configuration, so every rule is
                    sent
                  </p>
                </div>
                <CodeBlock
                  title={`${requestPreview.method} ${requestPreview.path}`}
                  language={requestPreview.body ? 'json' : 'http'}
                  className="border-none"
                  value={
                    requestPreview.body ??
                    'No request body — removes the bucket’s lifecycle configuration'
                  }
                  hideLineNumbers
                  wrapLongLines
                  wrapperClassName="[&_pre]:max-h-80"
                />
              </SheetSection>
            </form>
          </Form>

          <SheetFooter className="mt-auto w-full border-t py-4">
            <Button onClick={confirmOnClose} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="primary" form={formId} type="submit" loading={isPending}>
              {isNewRule ? 'Add rule' : 'Save rule'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <DiscardChangesConfirmationDialog {...closeConfirmationModalProps} />
    </>
  )
}
