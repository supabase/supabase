import { z } from 'zod'

import {
  DEFAULT_ABORT_MULTIPART_DAYS,
  toRuleValues,
  type LifecycleRuleValues,
} from './BucketLifecycleRules.utils'
import { MIN_NONCURRENT_DAYS } from '@/components/interfaces/Storage/FilesBuckets/BucketVersioningFields/BucketVersioningFields.lifecycle'
import { S3_MAX_NONCURRENT_VERSIONS } from '@/components/interfaces/Storage/FilesBuckets/FilesBucket.schema'
import { PROJECT_VERSIONING_DEFAULTS } from '@/components/interfaces/Storage/StorageVersioning.constants'
import type { BucketLifecycleRule } from '@/data/storage/bucket-lifecycle-query'

/** S3 caps lifecycle rule IDs at 255 characters. */
const MAX_RULE_ID_LENGTH = 255
const MIN_DAYS_AFTER_INITIATION = 1

const numberField = z.union([z.literal(''), z.number().int()])

/**
 * An action's fields keep their values while it is switched off,
 * so turning it back on restores them. They are only checked while the action is on.
 */
export const createRuleSchema = (otherRuleIds: string[]) =>
  z
    .object({
      id: z
        .string()
        .trim()
        .max(MAX_RULE_ID_LENGTH, `Must be ${MAX_RULE_ID_LENGTH} characters or fewer`)
        .refine((id) => !otherRuleIds.includes(id), 'Must be unique within the bucket'),
      enabled: z.boolean(),
      expireNoncurrentVersions: z.boolean(),
      noncurrentDays: numberField,
      newerNoncurrentVersions: numberField,
      abortIncompleteMultipartUploads: z.boolean(),
      daysAfterInitiation: numberField,
    })
    .superRefine((values, ctx) => {
      if (!values.expireNoncurrentVersions && !values.abortIncompleteMultipartUploads) {
        ctx.addIssue({
          code: 'custom',
          path: ['abortIncompleteMultipartUploads'],
          message: 'Turn on at least one action',
        })
      }

      if (values.expireNoncurrentVersions) {
        if (values.noncurrentDays === '') {
          ctx.addIssue({ code: 'custom', path: ['noncurrentDays'], message: 'Required' })
        } else if (values.noncurrentDays < MIN_NONCURRENT_DAYS) {
          ctx.addIssue({
            code: 'custom',
            path: ['noncurrentDays'],
            message: `Must be at least ${MIN_NONCURRENT_DAYS} day`,
          })
        }

        const versions = values.newerNoncurrentVersions
        if (versions !== '' && versions < 1) {
          ctx.addIssue({
            code: 'custom',
            path: ['newerNoncurrentVersions'],
            message: 'Must be at least 1 version',
          })
        } else if (versions !== '' && versions > S3_MAX_NONCURRENT_VERSIONS) {
          ctx.addIssue({
            code: 'custom',
            path: ['newerNoncurrentVersions'],
            message: `Cannot exceed ${S3_MAX_NONCURRENT_VERSIONS} versions`,
          })
        }
      }

      if (values.abortIncompleteMultipartUploads) {
        if (values.daysAfterInitiation === '') {
          ctx.addIssue({ code: 'custom', path: ['daysAfterInitiation'], message: 'Required' })
        } else if (values.daysAfterInitiation < MIN_DAYS_AFTER_INITIATION) {
          ctx.addIssue({
            code: 'custom',
            path: ['daysAfterInitiation'],
            message: `Must be at least ${MIN_DAYS_AFTER_INITIATION} day`,
          })
        }
      }
    })

export type RuleFormValues = z.infer<ReturnType<typeof createRuleSchema>>

export const toFieldValue = (rawInput: string): '' | number => {
  const digits = rawInput.replace(/[^0-9]/g, '')
  return digits === '' ? '' : Number(digits)
}

export const toFormValues = (
  rule: BucketLifecycleRule | undefined,
  { isVersionedBucket }: { isVersionedBucket: boolean }
): RuleFormValues => {
  const values = toRuleValues(rule, { isVersionedBucket })
  const expiration = values.noncurrentVersionExpiration
  return {
    id: values.id,
    enabled: values.status === 'Enabled',
    expireNoncurrentVersions: expiration !== null,
    noncurrentDays: expiration?.noncurrentDays ?? PROJECT_VERSIONING_DEFAULTS.versionExpiryDays,
    newerNoncurrentVersions: expiration?.newerNoncurrentVersions ?? '',
    abortIncompleteMultipartUploads: values.abortMultipartDaysAfterInitiation !== null,
    daysAfterInitiation: values.abortMultipartDaysAfterInitiation ?? DEFAULT_ABORT_MULTIPART_DAYS,
  }
}

/** Only for values the schema has accepted, where a switched-on action has its days set. */
export const fromFormValues = (values: RuleFormValues): LifecycleRuleValues => ({
  id: values.id,
  status: values.enabled ? 'Enabled' : 'Disabled',
  noncurrentVersionExpiration:
    values.expireNoncurrentVersions && values.noncurrentDays !== ''
      ? {
          noncurrentDays: values.noncurrentDays,
          newerNoncurrentVersions:
            values.newerNoncurrentVersions === '' ? null : values.newerNoncurrentVersions,
        }
      : null,
  abortMultipartDaysAfterInitiation:
    values.abortIncompleteMultipartUploads && values.daysAfterInitiation !== ''
      ? values.daysAfterInitiation
      : null,
})

/** Mirrors the body a save sends, including the half-typed values it would reject. */
export const toDraftRule = (values: RuleFormValues) => {
  const id = values.id.trim()
  return {
    ...(id.length > 0 ? { id } : {}),
    status: values.enabled ? 'Enabled' : 'Disabled',
    filter: {},
    ...(values.expireNoncurrentVersions
      ? {
          noncurrent_version_expiration: {
            noncurrent_days: values.noncurrentDays === '' ? null : values.noncurrentDays,
            ...(values.newerNoncurrentVersions === ''
              ? {}
              : { newer_noncurrent_versions: values.newerNoncurrentVersions }),
          },
        }
      : {}),
    ...(values.abortIncompleteMultipartUploads
      ? {
          abort_incomplete_multipart_upload: {
            days_after_initiation:
              values.daysAfterInitiation === '' ? null : values.daysAfterInitiation,
          },
        }
      : {}),
  }
}
