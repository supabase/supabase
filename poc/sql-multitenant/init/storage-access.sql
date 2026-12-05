-- Project-scoped Storage access. Applied per tenant database by scripts/ensure_storage_access.py.
-- Roles per bucket:
--   viewer: reads objects only.
--   editor: reads and uploads; updates/deletes only objects it owns (storage.objects.owner_id = its uid).
--   admin:  everything an editor can do on any object, plus manages bucket members (never its own row).
-- Anon, non-members, and other tenants get nothing.

create table if not exists public.storage_bucket_members (
  bucket_id text not null references storage.buckets (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'viewer',
  primary key (bucket_id, user_id)
);

alter table public.storage_bucket_members drop constraint if exists storage_bucket_members_role_check;
alter table public.storage_bucket_members add constraint storage_bucket_members_role_check
  check (role in ('viewer', 'editor', 'admin'));

alter table public.storage_bucket_members enable row level security;
revoke all on public.storage_bucket_members from anon, authenticated;
grant select, insert, update, delete on public.storage_bucket_members to authenticated;

create or replace function public.is_bucket_member(target_bucket text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.storage_bucket_members m
    where m.bucket_id = target_bucket
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_bucket_editor(target_bucket text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.storage_bucket_members m
    where m.bucket_id = target_bucket
      and m.user_id = auth.uid()
      and m.role in ('editor', 'admin')
  );
$$;

create or replace function public.is_bucket_admin(target_bucket text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.storage_bucket_members m
    where m.bucket_id = target_bucket
      and m.user_id = auth.uid()
      and m.role = 'admin'
  );
$$;

revoke all on function public.is_bucket_member(text) from public;
revoke all on function public.is_bucket_editor(text) from public;
revoke all on function public.is_bucket_admin(text) from public;
grant execute on function public.is_bucket_member(text) to authenticated;
grant execute on function public.is_bucket_editor(text) to authenticated;
grant execute on function public.is_bucket_admin(text) to authenticated;

alter table storage.objects enable row level security;

drop policy if exists "bucket members select objects" on storage.objects;
create policy "bucket members select objects" on storage.objects
  for select to authenticated
  using (public.is_bucket_member(bucket_id));

drop policy if exists "bucket editors insert objects" on storage.objects;
create policy "bucket editors insert objects" on storage.objects
  for insert to authenticated
  with check (public.is_bucket_editor(bucket_id));

drop policy if exists "bucket editors update own objects" on storage.objects;
create policy "bucket editors update own objects" on storage.objects
  for update to authenticated
  using (
    public.is_bucket_admin(bucket_id)
    or (public.is_bucket_editor(bucket_id) and owner_id = auth.uid()::text)
  )
  with check (
    public.is_bucket_admin(bucket_id)
    or (public.is_bucket_editor(bucket_id) and owner_id = auth.uid()::text)
  );

drop policy if exists "bucket editors delete own objects" on storage.objects;
create policy "bucket editors delete own objects" on storage.objects
  for delete to authenticated
  using (
    public.is_bucket_admin(bucket_id)
    or (public.is_bucket_editor(bucket_id) and owner_id = auth.uid()::text)
  );

drop policy if exists "bucket members select bucket" on storage.buckets;
create policy "bucket members select bucket" on storage.buckets
  for select to authenticated
  using (public.is_bucket_member(id));

drop policy if exists "bucket members read memberships" on public.storage_bucket_members;
create policy "bucket members read memberships" on public.storage_bucket_members
  for select to authenticated
  using (public.is_bucket_member(bucket_id));

drop policy if exists "bucket admins add members" on public.storage_bucket_members;
create policy "bucket admins add members" on public.storage_bucket_members
  for insert to authenticated
  with check (public.is_bucket_admin(bucket_id) and user_id <> auth.uid());

drop policy if exists "bucket admins change members" on public.storage_bucket_members;
create policy "bucket admins change members" on public.storage_bucket_members
  for update to authenticated
  using (public.is_bucket_admin(bucket_id) and user_id <> auth.uid())
  with check (public.is_bucket_admin(bucket_id) and user_id <> auth.uid());

drop policy if exists "bucket admins remove members" on public.storage_bucket_members;
create policy "bucket admins remove members" on public.storage_bucket_members
  for delete to authenticated
  using (public.is_bucket_admin(bucket_id) and user_id <> auth.uid());
