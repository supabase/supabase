export type EligibilityBlockerKey =
  | 'high-availability'
  | 'aws-k8s'
  | 'not-aws'
  | 'pg-version'
  | 'overdue-invoices'
  | 'collation-lineage'
  | 'small-compute'
  | 'physical-backups'
  | 'spend-cap'
  | 'max-replicas'

export interface EligibilityBlockerFlags {
  hasOverdueInvoices: boolean
  isAWSProvider: boolean
  isAwsK8s: boolean
  isPgVersionBelow15: boolean
  isBelowSmallCompute: boolean
  isWalgNotEnabled: boolean
  isProWithSpendCapEnabled: boolean
  isHighAvailability: boolean
  isReachedMaxReplicas: boolean
  isCollationLineageCrossed: boolean
}

export const getEligibilityBlockers = ({
  hasOverdueInvoices,
  isAWSProvider,
  isAwsK8s,
  isPgVersionBelow15,
  isBelowSmallCompute,
  isWalgNotEnabled,
  isProWithSpendCapEnabled,
  isHighAvailability,
  isReachedMaxReplicas,
  isCollationLineageCrossed,
}: EligibilityBlockerFlags): EligibilityBlockerKey[] => {
  // [Joshen] These blockers prevent creation of read replicas entirely, so there's no need
  // to show any other warnings
  if (isHighAvailability) return ['high-availability']
  if (isAwsK8s) return ['aws-k8s']
  if (!isAWSProvider) return ['not-aws']
  if (isPgVersionBelow15) return ['pg-version']

  // [Joshen] Otherwise these would all be separate warnings that can be addressed
  // independently (except max replicas which shouldn't show if the compute is insufficient)
  const blockers: EligibilityBlockerKey[] = []
  if (hasOverdueInvoices) blockers.push('overdue-invoices')
  if (isCollationLineageCrossed) blockers.push('collation-lineage')
  if (isBelowSmallCompute) blockers.push('small-compute')
  if (isWalgNotEnabled) blockers.push('physical-backups')
  if (isProWithSpendCapEnabled) blockers.push('spend-cap')
  if (isReachedMaxReplicas && !isBelowSmallCompute) blockers.push('max-replicas')
  return blockers
}
