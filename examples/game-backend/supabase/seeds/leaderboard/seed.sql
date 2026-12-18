insert into leaderboard.leaderboard_config(id, key, leaderboard_processing_type_id, name)
select 1, 'global', 1, 'top score'
union all
select 2, 'global-sum', 2, 'accumulated score'
union all
select 3, 'global-min', 3, 'min score'
    on conflict do nothing;

select setval(
    pg_get_serial_sequence('leaderboard.leaderboard_config', 'id'),
    (select max(id) from leaderboard.leaderboard_config)
);