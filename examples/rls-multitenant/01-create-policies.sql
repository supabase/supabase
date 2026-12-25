-- =====================================================================
-- RLS Multi-Tenant Example
-- =====================================================================
-- Demonstrates Row Level Security patterns for multi-tenant applications.
-- Each tenant (organization_id) can only see its own rows.
--
-- Key concepts:
--   1. Use a JWT claim (app_metadata.organization_id) for tenant isolation.
--   2. CREATE POLICY with USING clause that filters by organization_id.
--   3. Service_role bypasses RLS (for cron jobs / migrations).
--   4. Edge functions forward the caller's JWT to gain RLS-scoped access.
-- =====================================================================

-- Create the base table
create table if not exists public.tenant_data (
    id uuid primary key default gen_random_uuid(),
    organization_id uuid not null references public.organizations(id) on delete cascade,
    owner_user_id uuid not null references auth.users(id) on delete cascade,
    payload jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

-- Enable RLS (MUST do this before policies take effect)
alter table public.tenant_data enable row level security;

-- ---------------------------------------------------------------------
-- Helper: extract organization_id from JWT app_metadata
-- ---------------------------------------------------------------------
-- PostgREST exposes the verified claims as request.jwt.claims JSON, which
-- auth.jwt() reads. Reading individual GUCs such as
-- 'request.jwt.claim.organization_id' does not work with PostgREST v12+.
create or replace function public.current_user_org_id() returns uuid
language sql stable as $$
    select nullif(auth.jwt() -> 'app_metadata' ->> 'organization_id', '')::uuid;
$$;

-- ---------------------------------------------------------------------
-- Policy: users can read only their org's rows
-- ---------------------------------------------------------------------
drop policy if exists "tenant_data_select_isolation" on public.tenant_data;
create policy "tenant_data_select_isolation"
    on public.tenant_data
    for select
    using (
        -- Service_role can see everything (internal usage)
        auth.jwt() ->> 'role' = 'service_role'
        -- Otherwise must match org_id from JWT
        or organization_id = public.current_user_org_id()
    );

-- ---------------------------------------------------------------------
-- Policy: insert must set organization_id to the caller's org
-- ---------------------------------------------------------------------
drop policy if exists "tenant_data_insert_isolation" on public.tenant_data;
create policy "tenant_data_insert_isolation"
    on public.tenant_data
    for insert
    with check (
        auth.jwt() ->> 'role' = 'service_role'
        or organization_id = public.current_user_org_id()
    );

-- ---------------------------------------------------------------------
-- Policy: update only your org's rows
-- ---------------------------------------------------------------------
drop policy if exists "tenant_data_update_isolation" on public.tenant_data;
create policy "tenant_data_update_isolation"
    on public.tenant_data
    for update
    using (
        auth.jwt() ->> 'role' = 'service_role'
        or organization_id = public.current_user_org_id()
    )
    with check (
        auth.jwt() ->> 'role' = 'service_role'
        or organization_id = public.current_user_org_id()
    );

-- ---------------------------------------------------------------------
-- Policy: delete only your org's rows
-- ---------------------------------------------------------------------
drop policy if exists "tenant_data_delete_isolation" on public.tenant_data;
create policy "tenant_data_delete_isolation"
    on public.tenant_data
    for delete
    using (
        auth.jwt() ->> 'role' = 'service_role'
        or organization_id = public.current_user_org_id()
    );

-- ---------------------------------------------------------------------
-- Test query (run via psql inside a transaction, switching to the
-- authenticated role so RLS is actually applied; the table owner bypasses it)
-- ---------------------------------------------------------------------
-- begin;
-- set local role authenticated;
-- select set_config(
--     'request.jwt.claims',
--     '{"role":"authenticated","app_metadata":{"organization_id":"00000000-0000-0000-0000-000000000001"}}',
--     true
-- );
-- select * from public.tenant_data; -- should only see org 1 rows
-- rollback;
-- =====================================================================
