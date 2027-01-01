import { type SupabaseContext } from 'npm:@supabase/server@^1'

import { dbErrorResponse } from '../db-error.ts'
import { json } from '../helper.ts'
import { codePointLength } from '../validation-helper.ts'
import { validateUpdateProfileRequest } from './validation.ts'

const ALLOWED_METHODS = 'GET, POST, OPTIONS'
const MAX_KEY_LENGTH = 512 // matches profile.profile.key varchar(512)
// At most PostgREST's max_rows (supabase/config.toml), which caps every response.
const LIST_PAGE_SIZE = 1000

export const getListProfile = async (ctx: SupabaseContext): Promise<Response> => {
  const { supabase } = ctx
  const profiles: { key: string; value: unknown }[] = []

  // Keyset paging on the primary key: a key added or removed between pages can't make the
  // loop skip or repeat another key. Stopping on an empty page, not a short one, keeps the
  // list complete if max_rows is set lower than LIST_PAGE_SIZE.
  while (true) {
    let query = supabase.schema('profile').from('profile').select('key, value')
    const last = profiles.at(-1)
    if (last) query = query.gt('key', last.key)
    const { data, error } = await query.order('key').limit(LIST_PAGE_SIZE)
    console.debug('list_profile page', data?.length, error)

    if (error) {
      return dbErrorResponse(error, ALLOWED_METHODS)
    }
    if (data.length === 0) break
    profiles.push(...data)
  }

  return json(profiles, 200, ALLOWED_METHODS)
}

export const getProfile = async (ctx: SupabaseContext, key: string): Promise<Response> => {
  const { supabase } = ctx
  const { data: get_profile_data, error: get_profile_error } = await supabase
    .schema('profile')
    .from('profile')
    .select('key, value')
    .eq('key', key)
  console.debug('get_profile result', get_profile_data, get_profile_error)

  if (get_profile_error) {
    return dbErrorResponse(get_profile_error, ALLOWED_METHODS)
  }

  return json(get_profile_data, 200, ALLOWED_METHODS)
}

export const setProfile = async (
  ctx: SupabaseContext,
  key: string,
  body: any
): Promise<Response> => {
  console.debug('set-profile')

  const { supabase, userClaims } = ctx
  if (!userClaims) {
    return json({ error: 'Unauthorized' }, 401, ALLOWED_METHODS)
  }

  if (codePointLength(key) > MAX_KEY_LENGTH) {
    return json({ error: 'Invalid request', props: { key: 'length' } }, 400)
  }

  const validationResponse = validateUpdateProfileRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400)
  }

  const updateProfileRequest = validationResponse.value

  const profileDb = supabase.schema('profile')

  const upsertProfileParams = {
    p_user_id: userClaims.id,
    p_key: key,
    p_value: updateProfileRequest.value,
  }

  const { data: update_profile_data, error: update_profile_error } = await profileDb.rpc(
    'upsert_profile',
    upsertProfileParams
  )

  if (update_profile_error) {
    // 42501 (another user's row) maps to 403; see STATUS_BY_CODE in db-error.ts
    return dbErrorResponse(update_profile_error, ALLOWED_METHODS)
  }

  return json(update_profile_data, 200, ALLOWED_METHODS)
}

export const deleteProfile = async (ctx: SupabaseContext, key: string): Promise<Response> => {
  const { supabase } = ctx
  const { data: delete_profile_data, error: delete_profile_error } = await supabase
    .schema('profile')
    .from('profile')
    .delete()
    .eq('key', key)
    .select()

  if (delete_profile_error) {
    return dbErrorResponse(delete_profile_error, ALLOWED_METHODS)
  }

  return json(delete_profile_data, 200, ALLOWED_METHODS)
}
