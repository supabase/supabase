create table public.brain_dump_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  due_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index brain_dump_tasks_user_id_created_at_idx
  on public.brain_dump_tasks (user_id, created_at desc);

alter table public.brain_dump_tasks enable row level security;

revoke all on public.brain_dump_tasks from anon, authenticated;
grant select, insert, update, delete on public.brain_dump_tasks to authenticated;

create policy brain_dump_tasks_owner on public.brain_dump_tasks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'brain_dump_tasks'
    ) then
    alter publication supabase_realtime add table public.brain_dump_tasks;
  end if;
end;
$$;
