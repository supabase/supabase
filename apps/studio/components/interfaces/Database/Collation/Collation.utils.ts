import type {
  DbIntegrityDatabase,
  DbIntegrityDatabaseResult,
  DbIntegritySnapshot,
} from '@/data/database/db-integrity.schema'

export type CollationCheckVerdict =
  | { kind: 'unreachable'; message: string | null }
  | { kind: 'clean' }
  | {
      kind: 'needs_fix'
      indexCount: number
      totalSizeBytes: number
      /** Indexes an earlier run left invalid. */
      invalidIndexCount: number
    }

export type CollationReindexTarget = {
  schema: string
  table: string
  index: string
  sizeBytes: number | null
}

// The check reports these fields at the top level, while the fix nests its planning snapshot
// under `check`. The shape is inferred, so read whichever is populated.
const getReindexTargetList = (result: DbIntegrityDatabaseResult) =>
  result.reindex_targets.length > 0 ? result.reindex_targets : (result.check?.reindex_targets ?? [])

// The check reports `reindex_failures`, the fix `preexisting_failures` and `new_failures`
const getFailures = (result: DbIntegrityDatabaseResult) => [
  ...(result.reindex_failures.length > 0
    ? result.reindex_failures
    : (result.check?.reindex_failures ?? [])),
  ...result.preexisting_failures,
  ...result.new_failures,
]

export function hasCollationIssues(check: DbIntegritySnapshot | null | undefined): boolean {
  if (check?.status !== 'succeeded') return false
  return (check.result?.databases ?? []).some(
    ({ vanished, result }) =>
      !vanished && (result.clean === false || getFailures(result).length > 0)
  )
}

export function getCheckVerdict(database: DbIntegrityDatabase): CollationCheckVerdict {
  if (database.vanished) return { kind: 'unreachable', message: database.message ?? null }

  const { result } = database
  const failures = getFailures(result)
  if (result.clean === true && failures.length === 0) return { kind: 'clean' }

  const targets = getReindexTargetList(result)
  return {
    kind: 'needs_fix',
    indexCount: targets.length,
    totalSizeBytes: targets.reduce((total, target) => total + (target.size_bytes ?? 0), 0),
    invalidIndexCount: failures.length,
  }
}

/** Returns `undefined` when any target lacks its schema, table or index name. */
export function getReindexTargets(
  database: DbIntegrityDatabase
): CollationReindexTarget[] | undefined {
  const targets: CollationReindexTarget[] = []
  for (const target of getReindexTargetList(database.result)) {
    if (!target.schema || !target.table || !target.index) return undefined
    targets.push({
      schema: target.schema,
      table: target.table,
      index: target.index,
      sizeBytes: target.size_bytes ?? null,
    })
  }
  return targets
}

/** Empty or non-string values (including `useFlag`'s `false` while loading) disable the UX. */
export const isOrgInCollationUpgradeUxAllowlist = (
  flagValue: unknown,
  orgSlug: string | undefined
): boolean => {
  if (typeof flagValue !== 'string') return false

  const entries = flagValue
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

  if (entries.includes('*')) return true
  return orgSlug !== undefined && entries.includes(orgSlug)
}
