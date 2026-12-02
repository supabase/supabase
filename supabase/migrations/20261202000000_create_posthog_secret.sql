-- Lets server-side clients read a Vault secret with supabase.rpc('get_secret', ...).
-- Runs as the function owner (postgres) so it can read vault.decrypted_secrets.
create or replace function public.get_secret(secret_name text)
returns text
language sql
security definer
set search_path = ''
as $$
  select decrypted_secret
  from vault.decrypted_secrets
  where name = secret_name;
$$;

-- Functions are executable by PUBLIC by default, and Supabase also grants anon/authenticated.
-- Without these revokes anyone with the anon key could read every secret.
revoke execute on function public.get_secret(text) from public, anon, authenticated;
grant execute on function public.get_secret(text) to service_role;

-- Lets signed-in users read only the PostHog settings, never arbitrary Vault secrets.
-- The values are the PostHog API host, project ID and project token (phc_), which PostHog
-- treats as a client-side token.
create or replace function public.get_posthog_config()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'api_host', max(decrypted_secret) filter (where name = 'PostHog_Api_Host'),
    'project_id', max(decrypted_secret) filter (where name = 'PostHog_Project_Id'),
    'project_token', max(decrypted_secret) filter (where name = 'PostHog_Project_Token')
  )
  from vault.decrypted_secrets
  where name in ('PostHog_Api_Host', 'PostHog_Project_Id', 'PostHog_Project_Token');
$$;

revoke execute on function public.get_posthog_config() from public, anon;
grant execute on function public.get_posthog_config() to authenticated, service_role;