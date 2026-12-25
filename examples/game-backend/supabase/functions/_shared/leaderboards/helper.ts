import { type SupabaseContext } from 'npm:@supabase/server@^1'

import { dbErrorBody, dbErrorResponse } from '../db-error.ts'
import { json } from '../helper.ts'
import { codePointLength } from '../validation-helper.ts'
import type { LeaderboardConfig } from './model.ts'
import { validateGetLeaderboardRequest, validateSubmitScoreRequest } from './validation.ts'

const ALLOWED_METHODS = 'GET, POST, PATCH, OPTIONS'
const MAX_TEXT = 512
const CONFIG_COLUMNS =
  'id, key, name, leaderboard_processing_type_id, start_date, finish_date, leaderboard_processing_type(name)'

type ConfigRow = {
  id: number
  key: string
  name: string
  leaderboard_processing_type_id: number
  start_date: string
  finish_date: string | null
  leaderboard_processing_type: { name: string } | null
}

/** Postgres errors that are the caller's fault get a 4xx with a readable message. */
function dbError(error: { code?: string; message: string }, key?: string) {
  if (error.code === '23505')
    return json({ error: `A leaderboard with key "${key}" already exists` }, 409, ALLOWED_METHODS)
  if (error.code === '23503')
    return json({ error: 'Unknown leaderboard processing type' }, 400, ALLOWED_METHODS)
  return dbErrorResponse(error, ALLOWED_METHODS)
}

const getKeys = <T extends object>(obj: T): Array<keyof T> => {
  return Object.keys(obj) as Array<keyof T>
}

/** Database timestamps come back without a zone; return them as ISO UTC (`…Z`). */
const toIsoUtc = (value: string | null) => (value ? new Date(`${value}Z`).toISOString() : null)

const toResponse = ({
  leaderboard_processing_type,
  start_date,
  finish_date,
  ...row
}: ConfigRow) => ({
  ...row,
  start_date: toIsoUtc(start_date),
  finish_date: toIsoUtc(finish_date),
  leaderboard_processing_type_name: leaderboard_processing_type?.name ?? null,
})

type Errors = Record<string, string>

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Reads the body as a JSON object; returns an error response when it isn't one. */
export async function readJsonObject(req: Request): Promise<Record<string, unknown> | Response> {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Request body must be valid JSON' }, 400, ALLOWED_METHODS)
  }
  if (!isObject(body)) {
    return json(
      { error: 'Invalid request', props: { body: 'must be a JSON object' } },
      400,
      ALLOWED_METHODS
    )
  }
  return body
}

const invalid = (props: Errors) => json({ error: 'Invalid request', props }, 400, ALLOWED_METHODS)

/**
 * The columns are `timestamp without time zone` holding UTC. Postgres drops any offset when
 * casting to that type, so convert to UTC here and send the value without a zone.
 */
function parseDate(value: unknown, field: string, errors: Errors): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return null
  const date = typeof value === 'string' ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) {
    errors[field] = 'must be an ISO 8601 date-time, e.g. 2026-11-13T15:00:00Z'
    return undefined
  }
  return date.toISOString().replace('Z', '')
}

function parseText(value: unknown, field: string, errors: Errors, required: boolean) {
  if (value === undefined) {
    if (required) errors[field] = 'is required'
    return undefined
  }
  if (typeof value !== 'string') {
    errors[field] = 'must be a string'
    return undefined
  }
  const text = value.trim()
  if (required && text === '') errors[field] = 'must not be empty'
  else if (codePointLength(text) > MAX_TEXT) errors[field] = `must be at most ${MAX_TEXT} characters`
  return text
}

function parseId(value: unknown, field: string, errors: Errors, required: boolean) {
  if (value === undefined) {
    if (required) errors[field] = 'is required'
    return undefined
  }
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    errors[field] = 'must be a positive integer'
    return undefined
  }
  return value
}

/** Postgres `int` maximum; larger ids would fail in the database with a 500. */
const MAX_INT = 2_147_483_647

/**
 * Route params arrive as strings; returns the id as a number, or undefined if it isn't a
 * positive integer that fits in a Postgres `int`.
 */
const parseRouteId = (value: string) => {
  if (!/^[1-9]\d{0,9}$/.test(value)) return undefined
  const id = Number(value)
  return id <= MAX_INT ? id : undefined
}

/** Drops undefined values, so omitted fields keep their stored (or default) value. */
const definedOnly = (fields: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined))

const nowUtc = () => new Date().toISOString().replace('Z', '')

/*
All queries use the service role because `authenticated` has no access to the leaderboard schema.
POC: any signed-in user is treated as an admin.
No DELETE: scores reference configs by id, so retire a leaderboard with finish_date instead.
*/

/** POST /leaderboard/config: creates a config and returns it (201). */
export async function createLeaderboardConfig(ctx: SupabaseContext, body: Record<string, unknown>) {
  const errors: Errors = {}
  const key = parseText(body.key, 'key', errors, true)
  const name = parseText(body.name, 'name', errors, false)
  const typeId = parseId(
    body.leaderboard_processing_type_id,
    'leaderboard_processing_type_id',
    errors,
    true
  )
  const startDate = parseDate(body.start_date, 'start_date', errors)
  const finishDate = parseDate(body.finish_date, 'finish_date', errors)
  if (startDate === null) errors.start_date = 'must not be null'
  if (Object.keys(errors).length > 0) return invalid(errors)

  // start_date defaults to now() in the table, so compare against now when it's omitted.
  if (finishDate && finishDate <= (startDate ?? nowUtc())) {
    return invalid({ finish_date: 'must be after start_date' })
  }

  const fields = definedOnly({
    key,
    // name is optional in the API but `not null` with no default in the table.
    name: name ?? '',
    leaderboard_processing_type_id: typeId,
    start_date: startDate,
    finish_date: finishDate,
  })

  const { data, error } = await ctx.supabaseAdmin
    .schema('leaderboard')
    .from('leaderboard_config')
    .insert(fields)
    .select(CONFIG_COLUMNS)
    .single()
  if (error) return dbError(error, key)

  // Untyped client: the embedded many-to-one comes back as an object at runtime.
  const row = data as unknown as ConfigRow
  console.info('leaderboard config created', { by: ctx.userClaims?.id, id: row.id, key: row.key })
  return json(toResponse(row), 201, ALLOWED_METHODS)
}

/** PATCH /leaderboard/config/:configId: updates the given fields and returns the config (200). */
export async function updateLeaderboardConfig(
  ctx: SupabaseContext,
  configId: string,
  body: Record<string, unknown>
) {
  const errors: Errors = {}
  const id = parseRouteId(configId)
  if (id === undefined) errors.configId = 'must be a positive integer'
  if (body.id !== undefined) errors.id = 'is set by the URL, not the body'
  // submit-score finds leaderboards by key, so it can't change.
  if (body.key !== undefined) errors.key = "can't be changed after a leaderboard is created"
  const name = parseText(body.name, 'name', errors, false)
  const typeId = parseId(
    body.leaderboard_processing_type_id,
    'leaderboard_processing_type_id',
    errors,
    false
  )
  const startDate = parseDate(body.start_date, 'start_date', errors)
  const finishDate = parseDate(body.finish_date, 'finish_date', errors)
  if (startDate === null) errors.start_date = 'must not be null'
  if (Object.keys(errors).length > 0) return invalid(errors)

  const fields = definedOnly({
    name,
    leaderboard_processing_type_id: typeId,
    start_date: startDate,
    finish_date: finishDate,
  })
  if (Object.keys(fields).length === 0) {
    return invalid({
      body: 'must include at least one of name, leaderboard_processing_type_id, start_date, finish_date',
    })
  }

  const admin = ctx.supabaseAdmin.schema('leaderboard')

  // finish_date must be after start_date, comparing against the stored value for whichever
  // of the two isn't being changed.
  const { data: existing, error: readError } = await admin
    .from('leaderboard_config')
    .select('start_date, finish_date')
    .eq('id', id!)
    .maybeSingle()
  if (readError) return dbError(readError)
  if (!existing) return json({ error: `Leaderboard config ${id} not found` }, 404, ALLOWED_METHODS)

  const effectiveStart = startDate ?? existing.start_date
  const effectiveFinish = finishDate !== undefined ? finishDate : existing.finish_date
  if (effectiveFinish !== null && effectiveFinish <= effectiveStart) {
    return invalid({ finish_date: 'must be after start_date' })
  }

  const { data, error } = await admin
    .from('leaderboard_config')
    .update(fields)
    .eq('id', id!)
    .select(CONFIG_COLUMNS)
    .single()
  // check_violation from ck_leaderboard_config_finish_after_start: a concurrent update moved the
  // date this request didn't change, so the check above passed against an old value.
  if (error?.code === '23514') return invalid({ finish_date: 'must be after start_date' })
  if (error) return dbError(error)

  const row = data as unknown as ConfigRow
  console.info('leaderboard config updated', {
    by: ctx.userClaims?.id,
    id: row.id,
    fields: Object.keys(fields),
  })
  return json(toResponse(row), 200, ALLOWED_METHODS)
}

export const getLeaderboardConfigs = async (ctx: SupabaseContext) => {
  // service_role: clients have no access to the leaderboard schema (see leaderboard/migration.sql).
  const db = ctx.supabaseAdmin.schema('leaderboard')
  const [configs, types] = await Promise.all([
    db.from('leaderboard_config').select(CONFIG_COLUMNS).order('id', { ascending: true }),
    db.from('leaderboard_processing_type').select('id, name, rank_ascending').order('id'),
  ])
  if (configs.error) return dbError(configs.error)
  if (types.error) return dbError(types.error)
  return json(
    {
      configs: (configs.data as unknown as ConfigRow[]).map(toResponse),
      processing_types: types.data,
    },
    200,
    ALLOWED_METHODS
  )
}

export const getLeaderboardConfig = async (ctx: SupabaseContext, configId: string) => {
  const leaderboardConfigId = parseRouteId(configId)
  if (leaderboardConfigId === undefined) return invalid({ configId: 'must be a positive integer' })

  // service_role: clients have no access to the leaderboard schema (see leaderboard/migration.sql).
  const db = ctx.supabaseAdmin.schema('leaderboard')
  const [configs, types] = await Promise.all([
    db
      .from('leaderboard_config')
      .select(CONFIG_COLUMNS)
      .eq('id', leaderboardConfigId)
      .order('id', { ascending: true }),
    db.from('leaderboard_processing_type').select('id, name, rank_ascending').order('id'),
  ])
  if (configs.error) return dbError(configs.error)
  if (types.error) return dbError(types.error)
  return json(
    {
      configs: (configs.data as unknown as ConfigRow[]).map(toResponse)[0],
      processing_types: types.data,
    },
    200,
    ALLOWED_METHODS
  )
}

export type ScoreDetails = { score: number; leaderboard_config: LeaderboardConfig }

/**
 * True when submit_score may have committed although the call failed. postgrest-js reports a
 * timeout or dropped connection with an empty code, and a gateway error page has none; a database
 * rejection always has a SQLSTATE or PGRST code. Class 08 is a lost database connection, which can
 * happen after the commit.
 */
const isOutcomeUnknown = (error: { code?: string }) => !error.code || error.code.startsWith('08')

export const submitScore = async (ctx: SupabaseContext, body: unknown) => {
  console.debug('submit-score')

  const { supabaseAdmin, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401)

  const validationResponse = validateSubmitScoreRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400)
  }
  const submitScoreRequest = validationResponse.value
  const leaderboardKeys = getKeys(submitScoreRequest)

  //look up the active leaderboard_configs; keys without one are rejected below
  const { data: leaderboard_configs_data, error: leaderboard_config_error } = await supabaseAdmin
    .schema('leaderboard')
    .rpc('get_leaderboard_configs', { p_leaderboard_keys: leaderboardKeys })
    .returns<LeaderboardConfig[]>()
  if (leaderboard_config_error) {
    return dbErrorResponse(leaderboard_config_error, ALLOWED_METHODS)
  }
  const leaderboard_configs = (leaderboard_configs_data ?? []) as LeaderboardConfig[]

  //match the key with leaderboard_config_id. A Map, so a key such as "__proto__" is stored like any
  //other instead of replacing an object's prototype.
  const submitScoreDetails = new Map<string, ScoreDetails>()
  const missingKeys: string[] = []
  for (const [key, score] of Object.entries(submitScoreRequest)) {
    const leaderboard_config = leaderboard_configs.find((lc: LeaderboardConfig) => lc.key == key)
    if (leaderboard_config) {
      submitScoreDetails.set(key, { score, leaderboard_config })
    } else {
      missingKeys.push(key)
    }
  }

  if (missingKeys.length > 0) {
    return json({ error: 'Unable to match leaderboard config', keys: missingKeys }, 400)
  }

  // Each key is its own submit_score transaction, so a batch can partly succeed. The response says
  // which keys committed, which the database rejected, and which have an unknown outcome, so the
  // client retries only the rejected ones: retrying a committed Sum score would add it twice.
  // Null prototypes keep a "__proto__" key as an own key.
  const submitted: Record<string, unknown> = Object.create(null)
  const failed: Record<string, { error: string; code?: string }> = Object.create(null)
  const indeterminate: Record<string, { error: string; code?: string }> = Object.create(null)
  let firstFailureStatus: number | undefined

  for (const [key, scoreDetails] of submitScoreDetails) {
    const submitScoreParams = {
      p_user_id: userClaims.id,
      p_leaderboard_config_id: scoreDetails.leaderboard_config.id,
      p_score: scoreDetails.score,
    }

    console.debug(`submitting score with params:}`, submitScoreParams)

    //call as admin user, rpc is restricted so that users cannot submit their own scores directly.
    const { error: submit_score_error } = await supabaseAdmin
      .schema('leaderboard')
      .rpc('submit_score', submitScoreParams)
    if (submit_score_error) {
      const { status, body } = dbErrorBody(submit_score_error)
      if (isOutcomeUnknown(submit_score_error)) indeterminate[key] = body
      else failed[key] = body
      firstFailureStatus ??= status
      continue
    }

    //get the leaderboards for the submitted data
    const leaderboardParams = {
      p_leaderboard_config_id: scoreDetails.leaderboard_config.id,
      p_user_id: userClaims.id,
      p_limit: 0,
    }

    const get_leaderboard_user_response = await supabaseAdmin
      .schema('leaderboard')
      .rpc('get_leaderboard_user', leaderboardParams)
    const { data: leaderboardData, error: leaderboardError } = get_leaderboard_user_response

    if (leaderboardError) {
      // The score is recorded; only the position couldn't be read, so the key must not be retried.
      console.error('leaderboard position lookup failed after submit', {
        key,
        code: leaderboardError.code,
        message: leaderboardError.message,
      })
      submitted[key] = null
      continue
    }

    submitted[key] = leaderboardData
  }

  if (firstFailureStatus === undefined) return Response.json(submitted)

  return json(
    { error: 'Some scores were not submitted', submitted, failed, indeterminate },
    Object.keys(submitted).length > 0 ? 207 : firstFailureStatus,
    ALLOWED_METHODS
  )
}

export const getUserLeaderboard = async (ctx: SupabaseContext, leaderboardId: string) => {
  console.debug('get-user-leaderboard')

  const { supabaseAdmin, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401)

  const leaderboardConfigId = parseRouteId(leaderboardId)
  if (leaderboardConfigId === undefined)
    return invalid({ leaderboardId: 'must be a positive integer' })

  // service_role; p_user_id comes from the verified JWT, never from the request.
  const db = supabaseAdmin.schema('leaderboard')
  let data, error

  const params = {
    p_leaderboard_config_id: leaderboardConfigId,
    p_user_id: userClaims.id,
    p_limit: 5,
  }

  const get_leaderboard_user_response = await db.rpc('get_leaderboard_user', params)

  ;({ data, error } = get_leaderboard_user_response)

  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return Response.json(data)
}

/** Page size and start when the request leaves them out; the same defaults as leaderboard.get_leaderboard. */
export const DEFAULT_PAGE_LIMIT = 10
export const DEFAULT_PAGE_OFFSET = 0

export const getLeaderboardPage = async (
  ctx: SupabaseContext,
  leaderboardId: string,
  body: unknown
) => {
  console.debug('get-leaderboardPage')

  const { supabaseAdmin, userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401)

  // report a bad route id and a bad body together
  const leaderboardConfigId = parseRouteId(leaderboardId)
  const validationResponse = validateGetLeaderboardRequest(body)
  if (
    leaderboardConfigId === undefined ||
    !validationResponse.valid ||
    validationResponse.value == null
  ) {
    const props = { ...validationResponse.props }
    if (leaderboardConfigId === undefined) props.leaderboardId = 'must be a positive integer'
    return json({ error: 'Invalid request', props }, 400)
  }

  // service_role: clients have no access to the leaderboard schema (see leaderboard/migration.sql).
  const db = supabaseAdmin.schema('leaderboard')

  const getLeaderboardRequest = validationResponse.value

  // Always send both: PostgREST matches the function by the arguments it gets, and a value left
  // out of the JSON is dropped.
  const params = {
    p_leaderboard_config_id: leaderboardConfigId,
    p_limit: getLeaderboardRequest.limit ?? DEFAULT_PAGE_LIMIT,
    p_offset: getLeaderboardRequest.offset ?? DEFAULT_PAGE_OFFSET,
  }

  const { data, error } = await db.rpc('get_leaderboard', params)
  if (error) {
    return dbErrorResponse(error, ALLOWED_METHODS)
  }

  return Response.json(data)
}
