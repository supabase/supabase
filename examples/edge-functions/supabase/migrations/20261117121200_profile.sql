create schema if not exists profile;

create table profile.profile
(
    user_id uuid         not null,
    key     varchar(512) not null,
    value   jsonb        not null,
    constraint pk_profile_user_id_key primary key (user_id, key)
);



-- drop function if exists profile.upsert_profile(uuid, varchar, jsonb);
create or replace function profile.upsert_profile(
    p_user_id uuid,
    p_key varchar(512),
    p_value jsonb
)
    RETURNS SETOF profile.profile
    LANGUAGE plpgsql
    set search_path = ''
AS
$func$
begin
    -- check that the user updating the profile is the user parameter passed in
    if p_user_id is distinct from auth.uid() then
        raise exception 'cannot update the profile of another user' using errcode = '42501';
    end if;

    return query
        insert into profile.profile as l (user_id, key, value)
        values (p_user_id, p_key, p_value)
        on conflict (user_id, key) do update
            set value = p_value
        returning l.user_id, l.key, l.value;
end
$func$;

/*
Assign the permissions
*/
alter table profile.profile enable row level security;

grant usage on schema profile to authenticated;
revoke all on table profile.profile from anon, authenticated;
grant select, insert, update, delete on table profile.profile to authenticated;

create policy "profile_select_own" on profile.profile
    for select to authenticated
    using ((select auth.uid()) = user_id);

create policy "profile_insert_own" on profile.profile
    for insert to authenticated
    with check ((select auth.uid()) = user_id);

create policy "profile_update_own" on profile.profile
    for update to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

create policy "profile_delete_own" on profile.profile
    for delete to authenticated
    using ((select auth.uid()) = user_id);

revoke execute on function profile.upsert_profile(uuid, varchar, jsonb) from public, anon;
grant execute on function profile.upsert_profile(uuid, varchar, jsonb) to authenticated;
