-- "Caught on this fly": totals from everyone's fish logs for one recipe.
-- Catches stay private (own-rows RLS); this function only returns counts, and only once a fly has
-- at least 3 catches from at least 2 different anglers, so nobody's single catch or spot can be picked out.
create or replace function public.fly_catch_stats(p_fly_id bigint)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  with c as (
    select user_id, species_id, caught_at
    from public.catches
    where fly_id = p_fly_id
  ), t as (
    select count(*) as total, count(distinct user_id) as anglers,
           count(*) filter (where caught_at > now() - interval '30 days') as last30
    from c
  )
  select case when t.total >= 3 and t.anglers >= 2 then json_build_object(
    'total', t.total,
    'anglers', t.anglers,
    'last30', t.last30,
    'species', (select coalesce(json_agg(json_build_object('species_id', species_id, 'n', n) order by n desc), '[]'::json)
                from (select species_id, count(*) as n from c where species_id is not null group by species_id order by n desc limit 4) s),
    'months', (select coalesce(json_agg(m order by n desc), '[]'::json)
               from (select extract(month from caught_at)::int as m, count(*) as n from c group by 1 order by 2 desc limit 3) mm)
  ) end
  from t;
$$;

revoke all on function public.fly_catch_stats(bigint) from public;
grant execute on function public.fly_catch_stats(bigint) to anon, authenticated;
