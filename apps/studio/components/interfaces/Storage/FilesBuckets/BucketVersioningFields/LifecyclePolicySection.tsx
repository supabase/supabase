import { useParams } from '@tanstack/react-router'
import { AnimatePresence } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import {
  Button,
  FormControl,
  FormField,
  FormInputGroupInput,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { InfoTooltip } from 'ui-patterns/info-tooltip'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import type { BucketFormValues } from '../FilesBucket.schema'
import { ExpirationModeToggle } from './ExpirationModeToggle'
import type { ExpirationMode } from '@/components/interfaces/Storage/StorageVersioning.constants'
import { AlertError } from '@/components/ui/AlertError'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { FormSectionCollapse } from '@/components/ui/FormSectionCollapse'
import { InlineLink } from '@/components/ui/InlineLink'
import { DOCS_URL } from '@/lib/constants'

const toFieldValue = (rawInput: string): '' | number => {
  const digits = rawInput.replace(/[^0-9]/g, '')
  return digits === '' ? '' : Number(digits)
}

const getRulesHref = (projectRef?: string, bucketName?: string) =>
  projectRef && bucketName
    ? `/project/${projectRef}/storage/files/policies?search=${encodeURIComponent(bucketName)}`
    : undefined

const LabelWithTooltip = ({ label, tooltip }: { label: string; tooltip: string }) => (
  <div className="flex items-center gap-x-1">
    <span>{label}</span>
    <InfoTooltip side="bottom" className="max-w-60">
      {tooltip}
    </InfoTooltip>
  </div>
)

const SectionHeading = ({ rulesHref }: { rulesHref?: string }) => (
  <div className="flex items-start justify-between gap-x-2">
    <div className="flex flex-col gap-y-0.5">
      <p className="text-sm font-medium text-foreground">Lifecycle policy</p>
      <p className="text-sm text-foreground-lighter">Automatically expire noncurrent versions</p>
    </div>
    {rulesHref && (
      <Button asChild type="button" size="tiny">
        <DynamicLink href={rulesHref} className="text-sm shrink-0">
          View rules
        </DynamicLink>
      </Button>
    )}
  </div>
)

interface LifecyclePolicySectionProps {
  form: UseFormReturn<BucketFormValues>
  hasDays: boolean
  hasVersions: boolean
  mode: ExpirationMode
  /** The stored policy is still in flight, so there is nothing truthful to show yet. */
  isLoading?: boolean
  /** The stored policy holds rules these fields cannot represent, let alone round-trip. */
  isUnsupported?: boolean
  /** The stored policy could not be read, so the fields would be showing a guess. */
  error?: { message: string } | null
  /** Set for an existing bucket, to link to its rules on the Storage policies page. */
  bucketName?: string
}

export const LifecyclePolicySection = ({
  form,
  hasDays,
  hasVersions,
  mode,
  isLoading = false,
  isUnsupported = false,
  error,
  bucketName,
}: LifecyclePolicySectionProps) => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const rulesHref = getRulesHref(ref, bucketName)
  const { control, setValue } = form
  const hasNoPolicy = !hasDays && !hasVersions
  const hasBothConditions = hasDays && hasVersions

  // S3 requires a noncurrent-days condition on any noncurrent-count rule. Only on the
  // actual flip, not on mount, so a bucket opened with a stale cap doesn't silently lose it.
  const prevHasDaysRef = useRef(hasDays)
  useEffect(() => {
    const wasSet = prevHasDaysRef.current
    prevHasDaysRef.current = hasDays
    if (wasSet && !hasDays) setValue('max_noncurrent_versions', '', { shouldDirty: true })
  }, [hasDays, setValue])

  if (isLoading) {
    return (
      <div className="flex flex-col gap-y-2" aria-busy="true" aria-label="Loading lifecycle policy">
        <SectionHeading />
        <ShimmeringLoader className="h-9 py-0" />
        <ShimmeringLoader className="h-9 py-0" delayIndex={1} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col gap-y-2">
        <SectionHeading />
        <AlertError
          error={error}
          subject="Failed to retrieve the lifecycle policy"
          projectRef={ref}
        />
      </div>
    )
  }

  if (isUnsupported) {
    return (
      <div className="flex flex-col gap-y-2">
        <SectionHeading />
        <Admonition
          type="default"
          title="This bucket has a custom lifecycle policy"
          description={
            rulesHref ? (
              <>
                The policy uses rules these fields can't show, so saving won't change it.{' '}
                <InlineLink href={rulesHref}>Edit rules</InlineLink> individually instead
              </>
            ) : (
              "The policy uses rules these fields can't show, so saving won't change it. Edit it with the S3 or Storage API"
            )
          }
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-y-2">
      <SectionHeading rulesHref={rulesHref} />

      <FormField
        name="version_expiry_days"
        control={control}
        render={({ field }) => (
          <FormItemLayout
            label={
              <LabelWithTooltip
                label="Delete noncurrent versions after"
                tooltip="The current version is never deleted"
              />
            }
            layout="flex-row-reverse"
          >
            <FormControl>
              <InputGroup>
                <FormInputGroupInput
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  type="number"
                  inputMode="numeric"
                  placeholder="—"
                  value={field.value}
                  onChange={(e) => field.onChange(toFieldValue(e.target.value))}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>days</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </FormControl>
          </FormItemLayout>
        )}
      />

      <FormField
        name="max_noncurrent_versions"
        control={control}
        render={({ field }) => (
          <FormItemLayout
            label={
              <LabelWithTooltip
                label="Newest noncurrent versions to keep"
                tooltip="Leave blank to keep every version until the age limit. Max 100"
              />
            }
            labelOptional="Optional"
            description={hasDays ? undefined : 'Requires an expiration age to be set'}
            layout="flex-row-reverse"
            className={hasDays ? undefined : 'opacity-60'}
          >
            <FormControl>
              <InputGroup>
                <FormInputGroupInput
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  type="number"
                  inputMode="numeric"
                  placeholder="—"
                  disabled={!hasDays}
                  value={field.value}
                  onChange={(e) => field.onChange(toFieldValue(e.target.value))}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>versions</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </FormControl>
          </FormItemLayout>
        )}
      />

      <AnimatePresence initial={false}>
        {hasBothConditions && (
          <FormSectionCollapse key="mode">
            <ExpirationModeToggle
              mode={mode}
              onModeChange={(value) => setValue('expiration_mode', value, { shouldDirty: true })}
            />
          </FormSectionCollapse>
        )}

        {hasNoPolicy && (
          <FormSectionCollapse key="no-policy">
            <Admonition
              type="warning"
              className="mt-2"
              title="No lifecycle policy"
              description={
                <>
                  Noncurrent versions use Storage space and may increase costs. Set an expiration to
                  delete them automatically.{' '}
                  <InlineLink href={`${DOCS_URL}/guides/platform/manage-your-usage/storage-size`}>
                    Storage size and pricing
                  </InlineLink>
                </>
              }
            />
          </FormSectionCollapse>
        )}
      </AnimatePresence>
    </div>
  )
}
