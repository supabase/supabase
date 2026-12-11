import type { operations } from 'api-types'
import { z } from 'zod'

export type DbIntegrityOperation =
  operations['DatabaseDbIntegrityController_status']['parameters']['path']['op']

// Failed tasks report the zero time instead of omitting their timestamps
const PLACEHOLDER_TIMESTAMP_PREFIX = '0001-01-01'

// The payload shape is inferred and its optional fields vary by agent version, so a malformed
// descriptive field is dropped rather than failing the whole snapshot.
const optionalString = z.string().nullish().catch(undefined)
const optionalNumber = z.number().nullish().catch(undefined)
const optionalBoolean = z.boolean().nullish().catch(undefined)

const listOf = <T extends z.ZodTypeAny>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((value): z.output<T>[] => value ?? [])

const withEmptyDefault = <T extends z.ZodTypeAny>(schema: T) =>
  schema.nullish().transform((value): z.output<T> => value ?? schema.parse({}))

const timestamp = z
  .string()
  .nullish()
  .transform((value) => (!value || value.startsWith(PLACEHOLDER_TIMESTAMP_PREFIX) ? null : value))

const DbIntegrityReindexTargetSchema = z
  .object({
    schema: optionalString,
    table: optionalString,
    index: optionalString,
    size_bytes: optionalNumber,
  })
  .passthrough()

const DbIntegrityItemSchema = z
  .object({
    kind: optionalString,
    status: optionalString,
    schema: optionalString,
    table: optionalString,
    name: optionalString,
    message: optionalString,
  })
  .passthrough()

const DbIntegritySummarySchema = z
  .object({
    total: optionalNumber,
    succeeded: optionalNumber,
    failed: optionalNumber,
    skipped: optionalNumber,
    needs_manual_attention: optionalNumber,
    blocked: optionalBoolean,
    blocked_reason: optionalString,
  })
  .passthrough()

/** The fix operation nests its planning snapshot here; the check operation reports these fields at the top level. */
const DbIntegrityCheckSchema = z
  .object({
    reindex_targets: listOf(DbIntegrityReindexTargetSchema),
    reindex_failures: listOf(z.unknown()),
  })
  .passthrough()

const DbIntegrityDatabaseResultSchema = z
  .object({
    database: optionalString,
    clean: z.boolean().nullish(),
    verified: z.boolean().nullish(),
    drift: listOf(z.unknown()),
    post_drift: listOf(z.unknown()),
    reindex_targets: listOf(DbIntegrityReindexTargetSchema),
    reindex_failures: listOf(z.unknown()),
    preexisting_failures: listOf(z.unknown()),
    new_failures: listOf(z.unknown()),
    items: listOf(DbIntegrityItemSchema),
    summary: withEmptyDefault(DbIntegritySummarySchema),
    check: DbIntegrityCheckSchema.nullish().catch(undefined),
  })
  .passthrough()

const DbIntegrityDatabaseSchema = z
  .object({
    database: z
      .string()
      .nullish()
      .transform((value) => value ?? ''),
    vanished: z
      .boolean()
      .nullish()
      .transform((value) => value === true),
    message: optionalString,
    result: withEmptyDefault(DbIntegrityDatabaseResultSchema),
  })
  .passthrough()

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

// Legacy and replayed runs put a single database's result directly in `result`, without the
// `databases` wrapper. An unsupported server reports `{ unsupported: true }` and no databases.
const wrapLegacyResult = (value: unknown) => {
  if (!isRecord(value) || 'databases' in value || 'unsupported' in value) return value
  return { databases: [{ database: value.database, result: value }] }
}

const DbIntegrityResultSchema = z.preprocess(
  wrapLegacyResult,
  z
    .object({
      unsupported: z
        .boolean()
        .nullish()
        .transform((value) => value === true),
      databases: listOf(DbIntegrityDatabaseSchema),
    })
    .passthrough()
)

const DbIntegrityHostLockYieldSchema = z
  .object({
    state: optionalString,
    info: z
      .object({
        op: optionalString,
        phase: optionalString,
        host: optionalString,
        started_at: optionalString,
      })
      .passthrough()
      .nullish()
      .catch(undefined),
  })
  .passthrough()

export const DbIntegritySnapshotSchema = z
  .object({
    status: z.string(),
    error: z
      .string()
      .nullish()
      .transform((value) => value || null),
    result: DbIntegrityResultSchema.nullish(),
    host_lock_yield: DbIntegrityHostLockYieldSchema.nullish().catch(undefined),
    created_at: timestamp,
    started_at: timestamp,
    ended_at: timestamp,
  })
  .passthrough()
  // `parameters` carries the connection string, which must never reach the UI or logs
  .transform(({ parameters: _parameters, ...snapshot }) => snapshot)

export type DbIntegritySnapshot = z.output<typeof DbIntegritySnapshotSchema>
export type DbIntegrityResult = NonNullable<DbIntegritySnapshot['result']>
export type DbIntegrityDatabase = z.output<typeof DbIntegrityDatabaseSchema>
export type DbIntegrityDatabaseResult = z.output<typeof DbIntegrityDatabaseResultSchema>
export type DbIntegrityItem = z.output<typeof DbIntegrityItemSchema>
export type DbIntegrityReindexTarget = z.output<typeof DbIntegrityReindexTargetSchema>
export type DbIntegrityHostLockYield = z.output<typeof DbIntegrityHostLockYieldSchema>

/** Returns `null` when the payload does not match the snapshot shape. */
export const parseDbIntegritySnapshot = (value: unknown): DbIntegritySnapshot | null => {
  const parsed = DbIntegritySnapshotSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}
