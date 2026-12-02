import { type SupabaseContext } from 'npm:@supabase/server@^1'

import { json } from '../helper.ts'
import { validateUpdateProfileRequest } from './validation.ts'

const ALLOWED_METHODS = 'GET, POST, OPTIONS'
const MAX_KEY_LENGTH = 512 // matches profile.profile.key varchar(512)

export const getListProfile = async (ctx: SupabaseContext): Promise<Response> => {
  const { supabase } = ctx
  const { data: list_profile_data, error: list_profile_error } = await supabase
    .schema('profile')
    .from('profile')
    .select('key, value')
  console.debug('list_profile result', list_profile_data, list_profile_error)

  if (list_profile_error) {
    return json({ error: list_profile_error.message }, 500, ALLOWED_METHODS)
  }

  return json(list_profile_data, 200, ALLOWED_METHODS)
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
    return json({ error: get_profile_error.message }, 500, ALLOWED_METHODS)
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

  if (key.length > MAX_KEY_LENGTH) {
    return json({ error: 'Invalid request', props: { key: 'length' } }, 400)
  }

  const validationResponse = validateUpdateProfileRequest(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400)
  }

  const updateProfileRequest = validationResponse.value
  console.debug('updateProfileRequest', updateProfileRequest)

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
  console.debug('upsert_profile result', update_profile_data, update_profile_error)

  if (update_profile_error) {
    return json(
      { error: update_profile_error.message },
      update_profile_error.code === '42501' ? 403 : 500,
      ALLOWED_METHODS
    )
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
    return json({ error: delete_profile_error.message }, 500, ALLOWED_METHODS)
  }

  return json(delete_profile_data, 200, ALLOWED_METHODS)
}
