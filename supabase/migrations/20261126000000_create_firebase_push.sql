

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


grant usage on schema firebase to service_role;
grant select, insert, update, delete on firebase.reference to service_role;

revoke execute on function firebase.get_users(uuid[]) from public, anon, authenticated;
grant execute on function firebase.get_users(uuid[]) to service_role;

insert into firebase.reference(FID, EMAIL, USER_ID)
select
    'cjL95CIVK9Y9pxzt5Mr7xJ',
    'keith.digby@codewizards.co.uk',
    'THawyWOmp8SqJkaGxpy7CBOW6cd2';


insert into firebase.reference(FID, EMAIL, USER_ID)
select
    'cjL95CIVK9Y9pxzt5Mr7xK',
    'keith.digby@codewizards.co.uk',
    'THawyWOmp8SqJkaGxpy7CBOW6cdK';

select * from  firebase.reference;

select * from auth.users;

select * from firebase.get_users(array ['231b2d7a-a4be-4f42-8df3-c6a7ee42fd4a']);