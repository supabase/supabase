create schema if not exists firebase;

create table if not exists firebase.reference(
    fid varchar not null,
    email varchar   null,
    user_id varchar null,
    stale_date  timestamp    null,
    constraint pk_firebase_reference_fid    primary key (fid)
);

create or replace function firebase.get_users(
    p_user_ids uuid[]
)
    RETURNS SETOF auth.users
    LANGUAGE plpgsql
    SECURITY DEFINER
    set search_path = ''
AS
$func$
begin
    return query
    select u.*
    from auth.users u
    where u.id = any(p_user_ids);
end
$func$;


alter table firebase.reference      enable row level security;

grant usage on schema firebase to service_role;
grant select, insert, update, delete on firebase.reference to service_role;

revoke execute on function firebase.get_users(uuid[]) from public, anon, authenticated;
grant execute on function firebase.get_users(uuid[]) to service_role;
