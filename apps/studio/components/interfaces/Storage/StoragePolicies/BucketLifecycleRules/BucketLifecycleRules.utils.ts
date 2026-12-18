import { PROJECT_VERSIONING_DEFAULTS } from '@/components/interfaces/Storage/StorageVersioning.constants'
import type { BucketLifecycleRule } from '@/data/storage/bucket-lifecycle-query'
import type { BucketLifecycleRuleInput } from '@/data/storage/bucket-lifecycle-update-mutation'

export type LifecycleRuleStatus = BucketLifecycleRuleInput['status']

/** Starting value for a new multipart abort action. */
export const DEFAULT_ABORT_MULTIPART_DAYS = 7

export interface NoncurrentVersionExpirationValues {
  noncurrentDays: number
  newerNoncurrentVersions: number | null
}

/**
 * The editable fields of a single rule, in the API's own terms. A `null` action is left out
 * of the rule; the API needs at least one of them.
 */
export interface LifecycleRuleValues {
  id: string
  status: LifecycleRuleStatus
  noncurrentVersionExpiration: NoncurrentVersionExpirationValues | null
  abortMultipartDaysAfterInitiation: number | null
}

const isRuleStatus = (status: string): status is LifecycleRuleStatus =>
  status === 'Enabled' || status === 'Disabled'

const toActionInputs = ({
  noncurrentVersionExpiration,
  abortMultipartDaysAfterInitiation,
}: Pick<
  LifecycleRuleValues,
  'noncurrentVersionExpiration' | 'abortMultipartDaysAfterInitiation'
>) => ({
  ...(noncurrentVersionExpiration === null
    ? {}
    : {
        noncurrent_version_expiration: {
          noncurrent_days: noncurrentVersionExpiration.noncurrentDays,
          ...(noncurrentVersionExpiration.newerNoncurrentVersions === null
            ? {}
            : { newer_noncurrent_versions: noncurrentVersionExpiration.newerNoncurrentVersions }),
        },
      }),
  ...(abortMultipartDaysAfterInitiation === null
    ? {}
    : {
        abort_incomplete_multipart_upload: {
          days_after_initiation: abortMultipartDaysAfterInitiation,
        },
      }),
})

const getNoncurrentVersionExpiration = (
  rule: BucketLifecycleRule
): NoncurrentVersionExpirationValues | null => {
  const expiration = rule.noncurrent_version_expiration
  if (expiration === undefined) return null
  return {
    noncurrentDays: expiration.noncurrent_days,
    newerNoncurrentVersions: expiration.newer_noncurrent_versions ?? null,
  }
}

/**
 * The response is looser than the request body: newer Storage versions may return actions
 * this doesn't know, or statuses the body doesn't accept. A rule left with no known action,
 * or with such a status, can't be sent back, so it comes out as `null`.
 */
export const toRuleInput = (rule: BucketLifecycleRule): BucketLifecycleRuleInput | null => {
  const noncurrentVersionExpiration = getNoncurrentVersionExpiration(rule)
  const abortMultipartDaysAfterInitiation =
    rule.abort_incomplete_multipart_upload?.days_after_initiation ?? null
  if (!isRuleStatus(rule.status)) return null
  if (noncurrentVersionExpiration === null && abortMultipartDaysAfterInitiation === null) {
    return null
  }

  return {
    ...(rule.id ? { id: rule.id } : {}),
    status: rule.status,
    filter: {},
    ...toActionInputs({ noncurrentVersionExpiration, abortMultipartDaysAfterInitiation }),
  }
}

const isWritableRule = (rule: BucketLifecycleRule) => toRuleInput(rule) !== null

/**
 * The update endpoint replaces the whole configuration, so a write that had to drop a rule
 * it couldn't re-send would silently delete it.
 */
export const canWriteRules = (rules: readonly BucketLifecycleRule[]) => rules.every(isWritableRule)

export const fromRuleValues = (values: LifecycleRuleValues): BucketLifecycleRuleInput => {
  const id = values.id.trim()
  return {
    // A blank ID is omitted so Storage generates one; the API rejects empty strings.
    ...(id.length > 0 ? { id } : {}),
    status: values.status,
    filter: {},
    ...toActionInputs(values),
  }
}

/**
 * Every other rule is re-sent unchanged, because the update endpoint replaces the whole list.
 * `index` null appends, otherwise `nextRule` replaces the rule at that position.
 */
export const withRule = <T>(
  rules: readonly BucketLifecycleRule[],
  index: number | null,
  nextRule: T
): (BucketLifecycleRuleInput | T)[] => {
  const inputs = rules.flatMap<BucketLifecycleRuleInput | T>((rule, i) => {
    if (i === index) return [nextRule]
    const input = toRuleInput(rule)
    return input === null ? [] : [input]
  })
  return index === null ? [...inputs, nextRule] : inputs
}

export const upsertRule = (
  rules: readonly BucketLifecycleRule[],
  index: number | null,
  values: LifecycleRuleValues
): BucketLifecycleRuleInput[] => withRule(rules, index, fromRuleValues(values))

/** An empty result removes the configuration, since the mutation sends DELETE for it. */
export const removeRule = (
  rules: readonly BucketLifecycleRule[],
  index: number
): BucketLifecycleRuleInput[] =>
  rules.flatMap((rule, i) => {
    const input = i === index ? null : toRuleInput(rule)
    return input === null ? [] : [input]
  })

export const setRuleStatus = (
  rules: readonly BucketLifecycleRule[],
  index: number,
  status: LifecycleRuleStatus
): BucketLifecycleRuleInput[] =>
  rules.flatMap((rule, i) => {
    const input = toRuleInput(rule)
    if (input === null) return []
    return [i === index ? { ...input, status } : input]
  })

/**
 * A new rule starts with the action that does something in this bucket: noncurrent versions
 * only exist once versioning has been on.
 */
export const toRuleValues = (
  rule: BucketLifecycleRule | undefined,
  { isVersionedBucket }: { isVersionedBucket: boolean }
): LifecycleRuleValues => {
  if (rule === undefined) {
    return {
      id: '',
      status: 'Enabled',
      noncurrentVersionExpiration: isVersionedBucket
        ? {
            noncurrentDays: PROJECT_VERSIONING_DEFAULTS.versionExpiryDays,
            newerNoncurrentVersions: null,
          }
        : null,
      abortMultipartDaysAfterInitiation: isVersionedBucket ? null : DEFAULT_ABORT_MULTIPART_DAYS,
    }
  }

  return {
    id: rule.id ?? '',
    status: isRuleStatus(rule.status) ? rule.status : 'Enabled',
    noncurrentVersionExpiration: getNoncurrentVersionExpiration(rule),
    abortMultipartDaysAfterInitiation:
      rule.abort_incomplete_multipart_upload?.days_after_initiation ?? null,
  }
}

type RuleActions = Pick<
  BucketLifecycleRuleInput,
  'noncurrent_version_expiration' | 'abort_incomplete_multipart_upload'
>

export const getRuleActionProperties = (rule: RuleActions) => ({
  hasNoncurrentVersionExpiration: rule.noncurrent_version_expiration !== undefined,
  hasMultipartUploadAbort: rule.abort_incomplete_multipart_upload !== undefined,
})

/** Other rule IDs in the bucket, for the uniqueness check while editing `index`. */
export const getOtherRuleIds = (rules: readonly BucketLifecycleRule[], index: number | null) =>
  rules.flatMap((rule, i) => (i !== index && rule.id ? [rule.id] : []))

const formatDays = (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`

export const describeRule = (rule: BucketLifecycleRule) => {
  const expiration = rule.noncurrent_version_expiration
  const abort = rule.abort_incomplete_multipart_upload
  const descriptions: string[] = []

  if (expiration !== undefined) {
    const days = formatDays(expiration.noncurrent_days)
    descriptions.push(
      expiration.newer_noncurrent_versions === undefined
        ? `Expire noncurrent versions after ${days}`
        : `Expire noncurrent versions after ${days}, keeping the newest ${expiration.newer_noncurrent_versions}`
    )
  }
  if (abort !== undefined) {
    descriptions.push(
      `Abort incomplete multipart uploads ${formatDays(abort.days_after_initiation)} after they start`
    )
  }

  return descriptions.length === 0 ? 'Unsupported action' : descriptions.join('. ')
}

export interface LifecycleRequestPreview {
  method: 'PUT' | 'DELETE'
  path: string
  /** Pretty-printed JSON; omitted for DELETE, which the API sends with no body. */
  body?: string
}

export const buildLifecycleRequestPreview = ({
  projectRef,
  bucketId,
  rules,
}: {
  projectRef: string
  bucketId: string
  rules: unknown[]
}): LifecycleRequestPreview => {
  const path = `/platform/storage/${projectRef}/buckets/${bucketId}/lifecycle`
  if (rules.length === 0) return { method: 'DELETE', path }
  return { method: 'PUT', path, body: JSON.stringify({ rules }, null, 2) }
}
