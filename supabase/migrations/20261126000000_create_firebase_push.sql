create schema if not exists firebase;

create table if not exists firebase.reference(
    fid varchar not null,
    stale_date  timestamptz    not null default now(),
    constraint pk_firebase_reference_fid    primary key (fid),
    constraint ck_firebase_reference_fid_format check (fid ~ '^[cdef][A-Za-z0-9_-]{21}$')
);

create or replace function firebase.get_users(
    p_user_ids uuid[]
)
    returns table (id uuid, email varchar, role varchar)
    LANGUAGE plpgsql
    SECURITY DEFINER
    set search_path = ''
AS
$func$
begin
    return query
    select u.id, u.email, u.role
    from auth.users u
    where u.id = any(p_user_ids);
end
$func$;


alter table firebase.reference      enable row level security;

grant usage on schema firebase to service_role;
grant select, insert on firebase.reference to service_role;

revoke execute on function firebase.get_users(uuid[]) from public, anon, authenticated;
grant execute on function firebase.get_users(uuid[]) to service_role;