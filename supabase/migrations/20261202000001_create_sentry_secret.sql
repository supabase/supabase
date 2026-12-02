-- Lets signed-in users read only the Sentry settings, never arbitrary Vault secrets.
-- The values are the Sentry API host, project ID and project token (phc_), which Sentry
-- treats as a client-side token.
create or replace function public.get_sentry_config()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
select jsonb_build_object(
               'dsn', max(decrypted_secret) filter (where name = 'Sentry_Dsn')               
       )
from vault.decrypted_secrets
where name in ('Sentry_Dsn');
$$;

revoke execute on function public.get_sentry_config() from public, anon;
grant execute on function public.get_sentry_config() to authenticated, service_role;