-- Project-scoped Storage access. Applied per tenant database by scripts/ensure_storage_access.py.
-- Members see the buckets they belong to. Only 'editor' members can write; 'viewer' members only read.
-- Anon, non-members, and other tenants get nothing.

create table if not exists public.storage_bucket_members (
  bucket_id text not null references storage.buckets (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'viewer' check (role in ('viewer', 'editor')),
  primary key (bucket_id, user_id)
);

alter table public.storage_bucket_members enable row level security;
revoke all on public.storage_bucket_members from anon, authenticated;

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

revoke all on function public.is_bucket_member(text) from public;
grant execute on function public.is_bucket_member(text) to authenticated;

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
      and m.role = 'editor'
  );
$$;

revoke all on function public.is_bucket_editor(text) from public;
grant execute on function public.is_bucket_editor(text) to authenticated;

alter table storage.objects enable row level security;

drop policy if exists "bucket members select objects" on storage.objects;
create policy "bucket members select objects" on storage.objects
  for select to authenticated
  using (public.is_bucket_member(bucket_id));

drop policy if exists "bucket editors insert objects" on storage.objects;
create policy "bucket editors insert objects" on storage.objects
  for insert to authenticated
  with check (public.is_bucket_editor(bucket_id));

drop policy if exists "bucket editors update objects" on storage.objects;
create policy "bucket editors update objects" on storage.objects
  for update to authenticated
  using (public.is_bucket_editor(bucket_id))
  with check (public.is_bucket_editor(bucket_id));

drop policy if exists "bucket editors delete objects" on storage.objects;
create policy "bucket editors delete objects" on storage.objects
  for delete to authenticated
  using (public.is_bucket_editor(bucket_id));

drop policy if exists "bucket members select bucket" on storage.buckets;
create policy "bucket members select bucket" on storage.buckets
  for select to authenticated
  using (public.is_bucket_member(id));
