import { describe, expect, test } from 'vitest'

import {
  buildLifecycleRequestPreview,
  canWriteRules,
  describeRule,
  fromRuleValues,
  getOtherRuleIds,
  removeRule,
  setRuleStatus,
  toRuleInput,
  toRuleValues,
  upsertRule,
} from './BucketLifecycleRules.utils'
import type { BucketLifecycleRule } from '@/data/storage/bucket-lifecycle-query'

const ageRule: BucketLifecycleRule = {
  id: 'age',
  status: 'Enabled',
  filter: {},
  noncurrent_version_expiration: { noncurrent_days: 30 },
}

const countRule: BucketLifecycleRule = {
  id: 'count',
  status: 'Disabled',
  filter: {},
  noncurrent_version_expiration: { noncurrent_days: 1, newer_noncurrent_versions: 5 },
}

const multipartRule: BucketLifecycleRule = {
  id: 'multipart',
  status: 'Enabled',
  filter: {},
  abort_incomplete_multipart_upload: { days_after_initiation: 7 },
}

const bothActionsRule: BucketLifecycleRule = {
  ...countRule,
  id: 'both',
  abort_incomplete_multipart_upload: { days_after_initiation: 3 },
}

// A newer Storage version may return actions the request body can't express.
const unknownActionRule: BucketLifecycleRule = { id: 'other', status: 'Enabled', filter: {} }

describe('toRuleInput', () => {
  test.each([countRule, multipartRule, bothActionsRule])(
    'keeps every action of rule $id when re-sending it',
    (rule) => {
      expect(toRuleInput(rule)).toEqual(rule)
    }
  )

  test('omits a missing ID instead of sending an empty one', () => {
    const { id: _, ...withoutId } = ageRule
    expect(toRuleInput(withoutId)).not.toHaveProperty('id')
  })

  test('rejects rules it cannot send back', () => {
    expect(toRuleInput(unknownActionRule)).toBeNull()
    expect(toRuleInput({ ...ageRule, status: 'Paused' })).toBeNull()
  })
})

describe('canWriteRules', () => {
  test('allows an empty or fully modeled configuration', () => {
    expect(canWriteRules([])).toBe(true)
    expect(canWriteRules([ageRule, countRule, multipartRule, bothActionsRule])).toBe(true)
  })

  test('blocks writes that would drop an unsupported rule', () => {
    expect(canWriteRules([ageRule, unknownActionRule])).toBe(false)
  })
})

const expirationValues = {
  noncurrentVersionExpiration: { noncurrentDays: 7, newerNoncurrentVersions: null },
  abortMultipartDaysAfterInitiation: null,
}

describe('fromRuleValues', () => {
  test('trims the ID and omits it when blank', () => {
    const values = { status: 'Enabled' as const, ...expirationValues }
    expect(fromRuleValues({ ...values, id: '  keep-week  ' }).id).toBe('keep-week')
    expect(fromRuleValues({ ...values, id: '   ' })).not.toHaveProperty('id')
  })

  test('only sends newer_noncurrent_versions when set', () => {
    const rule = fromRuleValues({
      id: '',
      status: 'Disabled',
      noncurrentVersionExpiration: { noncurrentDays: 7, newerNoncurrentVersions: 3 },
      abortMultipartDaysAfterInitiation: null,
    })
    expect(rule).toEqual({
      status: 'Disabled',
      filter: {},
      noncurrent_version_expiration: { noncurrent_days: 7, newer_noncurrent_versions: 3 },
    })
  })

  test('sends only the actions that are set', () => {
    expect(
      fromRuleValues({
        id: '',
        status: 'Enabled',
        noncurrentVersionExpiration: null,
        abortMultipartDaysAfterInitiation: 7,
      })
    ).toEqual({
      status: 'Enabled',
      filter: {},
      abort_incomplete_multipart_upload: { days_after_initiation: 7 },
    })
  })
})

describe('upsertRule', () => {
  const values = { id: 'new', status: 'Enabled' as const, ...expirationValues }

  test('appends a new rule after the existing ones', () => {
    const rules = upsertRule([ageRule, countRule], null, values)
    expect(rules.map((rule) => rule.id)).toEqual(['age', 'count', 'new'])
  })

  test('replaces the edited rule in place and re-sends the rest unchanged', () => {
    const rules = upsertRule([ageRule, countRule], 0, values)
    expect(rules).toEqual([fromRuleValues(values), countRule])
  })
})

describe('removeRule', () => {
  test('removes only the rule at the index', () => {
    expect(removeRule([ageRule, countRule], 0)).toEqual([countRule])
  })

  test('returns an empty list for the last rule, which deletes the configuration', () => {
    expect(removeRule([ageRule], 0)).toEqual([])
  })
})

describe('setRuleStatus', () => {
  test('flips only the targeted rule', () => {
    const rules = setRuleStatus([ageRule, countRule], 1, 'Enabled')
    expect(rules.map((rule) => rule.status)).toEqual(['Enabled', 'Enabled'])
  })

  test('keeps the multipart action of the rule it flips', () => {
    expect(setRuleStatus([bothActionsRule], 0, 'Enabled')).toEqual([
      { ...bothActionsRule, status: 'Enabled' },
    ])
  })
})

describe('toRuleValues', () => {
  test('seeds a new rule in a versioned bucket with noncurrent expiration', () => {
    expect(toRuleValues(undefined, { isVersionedBucket: true })).toEqual({
      id: '',
      status: 'Enabled',
      noncurrentVersionExpiration: { noncurrentDays: 30, newerNoncurrentVersions: null },
      abortMultipartDaysAfterInitiation: null,
    })
  })

  test('seeds a new rule in an unversioned bucket with multipart abort only', () => {
    expect(toRuleValues(undefined, { isVersionedBucket: false })).toEqual({
      id: '',
      status: 'Enabled',
      noncurrentVersionExpiration: null,
      abortMultipartDaysAfterInitiation: 7,
    })
  })

  test('reads an existing rule, whatever the bucket', () => {
    expect(toRuleValues(bothActionsRule, { isVersionedBucket: false })).toEqual({
      id: 'both',
      status: 'Disabled',
      noncurrentVersionExpiration: { noncurrentDays: 1, newerNoncurrentVersions: 5 },
      abortMultipartDaysAfterInitiation: 3,
    })
  })
})

describe('getOtherRuleIds', () => {
  test('excludes the rule being edited', () => {
    expect(getOtherRuleIds([ageRule, countRule], 0)).toEqual(['count'])
    expect(getOtherRuleIds([ageRule, countRule], null)).toEqual(['age', 'count'])
  })
})

describe('describeRule', () => {
  test('summarizes age and count conditions', () => {
    expect(describeRule(ageRule)).toBe('Expire noncurrent versions after 30 days')
    expect(describeRule(countRule)).toBe(
      'Expire noncurrent versions after 1 day, keeping the newest 5'
    )
    expect(describeRule(unknownActionRule)).toBe('Unsupported action')
  })

  test('summarizes each action of a rule', () => {
    expect(describeRule(multipartRule)).toBe(
      'Abort incomplete multipart uploads 7 days after they start'
    )
    expect(describeRule(bothActionsRule)).toBe(
      'Expire noncurrent versions after 1 day, keeping the newest 5. Abort incomplete multipart uploads 3 days after they start'
    )
  })
})

describe('buildLifecycleRequestPreview', () => {
  test('shows a PUT with a pretty-printed body', () => {
    const preview = buildLifecycleRequestPreview({
      projectRef: 'ref',
      bucketId: 'b',
      rules: [ageRule],
    })
    expect(preview.method).toBe('PUT')
    expect(preview.path).toBe('/platform/storage/ref/buckets/b/lifecycle')
    expect(preview.body).toContain('"noncurrent_days": 30')
  })

  test('shows a DELETE with no body for an empty rule list', () => {
    const preview = buildLifecycleRequestPreview({ projectRef: 'ref', bucketId: 'b', rules: [] })
    expect(preview).toEqual({ method: 'DELETE', path: '/platform/storage/ref/buckets/b/lifecycle' })
  })
})
