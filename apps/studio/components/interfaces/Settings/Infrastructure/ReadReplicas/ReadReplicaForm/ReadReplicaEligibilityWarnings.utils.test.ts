import { describe, expect, it } from 'vitest'

import {
  getEligibilityBlockers,
  type EligibilityBlockerFlags,
} from './ReadReplicaEligibilityWarnings.utils'

const eligible: EligibilityBlockerFlags = {
  hasOverdueInvoices: false,
  isAWSProvider: true,
  isAwsK8s: false,
  isPgVersionBelow15: false,
  isBelowSmallCompute: false,
  isWalgNotEnabled: false,
  isProWithSpendCapEnabled: false,
  isHighAvailability: false,
  isReachedMaxReplicas: false,
  isCollationLineageCrossed: false,
}

describe('getEligibilityBlockers', () => {
  it('returns nothing when eligible', () => {
    expect(getEligibilityBlockers(eligible)).toEqual([])
  })

  it('does not report max replicas when below Small compute (cap is 0)', () => {
    expect(
      getEligibilityBlockers({ ...eligible, isBelowSmallCompute: true, isReachedMaxReplicas: true })
    ).toEqual(['small-compute'])
  })

  it('reports max replicas alongside other fixable blockers', () => {
    expect(
      getEligibilityBlockers({
        ...eligible,
        isReachedMaxReplicas: true,
        isProWithSpendCapEnabled: true,
      })
    ).toEqual(['spend-cap', 'max-replicas'])
  })

  it('stacks independent fixable blockers', () => {
    expect(
      getEligibilityBlockers({
        ...eligible,
        hasOverdueInvoices: true,
        isBelowSmallCompute: true,
        isWalgNotEnabled: true,
        isProWithSpendCapEnabled: true,
        isCollationLineageCrossed: true,
      })
    ).toEqual([
      'overdue-invoices',
      'collation-lineage',
      'small-compute',
      'physical-backups',
      'spend-cap',
    ])
  })

  it('shows only the incompatibility when the project can never use replicas', () => {
    const fixable = {
      hasOverdueInvoices: true,
      isBelowSmallCompute: true,
      isWalgNotEnabled: true,
      isProWithSpendCapEnabled: true,
      isReachedMaxReplicas: true,
      isCollationLineageCrossed: true,
    }
    expect(getEligibilityBlockers({ ...eligible, ...fixable, isHighAvailability: true })).toEqual([
      'high-availability',
    ])
    expect(getEligibilityBlockers({ ...eligible, ...fixable, isAWSProvider: false })).toEqual([
      'not-aws',
    ])
    expect(getEligibilityBlockers({ ...eligible, ...fixable, isPgVersionBelow15: true })).toEqual([
      'pg-version',
    ])
  })

  it('prefers the AWS K8s blocker over not-AWS, since K8s projects are also not AWS', () => {
    expect(getEligibilityBlockers({ ...eligible, isAWSProvider: false, isAwsK8s: true })).toEqual([
      'aws-k8s',
    ])
  })
})
