-- Push settings, saved to Vault by Studio's OneSignal integration:
--   OneSignal_App_Id          required  client-side identifier, safe to share with signed-in users
--   OneSignal_Api_Key         required  REST API key, server only
--   Firebase_Service_Account  optional  service account JSON, server only

-- Lets signed-in users read only the OneSignal app ID, never the API key or the Firebase service
-- account. Clients normally get the app ID from GET /functions/v1/push/config instead.
create or replace function public.get_onesignal_config()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'app_id', max(decrypted_secret) filter (where name = 'OneSignal_App_Id')
  )
  from vault.decrypted_secrets
  where name = 'OneSignal_App_Id';
$$;

revoke execute on function public.get_onesignal_config() from public, anon;
grant execute on function public.get_onesignal_config() to authenticated, service_role;

-- Every push setting, including the secret ones, in one call. Only the push edge function uses
-- this, with the secret (service role) key.
create or replace function public.get_push_secrets()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'onesignal_app_id', max(decrypted_secret) filter (where name = 'OneSignal_App_Id'),
    'onesignal_api_key', max(decrypted_secret) filter (where name = 'OneSignal_Api_Key'),
    'firebase_service_account', max(decrypted_secret) filter (where name = 'Firebase_Service_Account')
  )
  from vault.decrypted_secrets
  where name in ('OneSignal_App_Id', 'OneSignal_Api_Key', 'Firebase_Service_Account');
$$;

-- Functions are executable by PUBLIC by default, and Supabase also grants anon/authenticated.
-- Without these revokes anyone with the anon key could read the OneSignal API key.
revoke execute on function public.get_push_secrets() from public, anon, authenticated;
grant execute on function public.get_push_secrets() to service_role;
