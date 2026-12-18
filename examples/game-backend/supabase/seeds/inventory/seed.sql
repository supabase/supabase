

/* example transaction */

insert into inventory.currency(id, name)
select 1, 'coins';

insert into inventory.currency_available(currency_id)
select 1;

insert into inventory.catalogue(id, name, stackable, max, consumable, is_bundle)
select 1, 'basketball', 2, 1, false, false
union all
select 2, 'basketball-shoes', 2, 1, false, false
union all
select 3, 'vest', 2, 1, false, false
union all
select 4, 'shorts', 2, 1, false, false
union all
select 5, 'basketball kit', 2, 1, false, true
union all
select 6, 'socks', 10, 2, false, false
;

insert into inventory.bundle(parent_id, child_id, quantity)
select 5, 1, 1
union all
select 5, 2, 1
union all
select 5, 3, 1
union all
select 5, 4, 1
union all
select 5, 6, 2;

insert into inventory.catalogue_available(catalogue_id)
select id
from inventory.catalogue;

insert into inventory.catalogue_price(id, catalogue_id, currency_id, quantity)
select 1, 1, 1, 27.25
union all
select 2, 2, 1, 145.78
union all
select 3, 3, 1, 12.78
union all
select 4, 4, 1, 17.24
union all
select 5, 5, 1, 200.00
union all
select 6, 6, 1, 2.00;


