-- SHINDO player backup analytics V862.
-- Aggregate-only administrator function. It never returns player IDs or secret hashes.
begin;
create or replace function public.get_shindo_admin_backup_stats_v862()
returns jsonb
language plpgsql
stable
security definer
set search_path=''
as $$
declare result jsonb;
begin
 if auth.uid() is null
    or not exists(select 1 from public.shindo_stats_admins where user_id=auth.uid()) then
   raise exception 'Admin access required' using errcode='42501';
 end if;

 with base as (
   select player_id,endings,updated_at,cardinality(endings) unlocked
   from public.shindo_player_backup_v861
 ),
 ending_group as (
   select e ending,count(distinct player_id) n
   from base cross join lateral unnest(endings) e
   group by e
 ),
 distribution as (
   select unlocked,count(*) n
   from base
   group by unlocked
 ),
 milestones as (
   select threshold,
          (select count(*) from base where unlocked>=threshold) n
   from (values (1),(5),(10),(15),(20),(22)) v(threshold)
 ),
 calendar as (
   select (updated_at at time zone 'Asia/Seoul')::date backup_date,count(*) n
   from base
   group by 1
 )
 select jsonb_build_object(
   'account_total',(select count(*) from base),
   'avg_endings',coalesce((select avg(unlocked)::numeric from base),0::numeric),
   'median_endings',coalesce((select percentile_cont(0.5) within group(order by unlocked) from base),0::double precision),
   'complete_total',(select count(*) from base where unlocked=22),
   'recent_7_total',(select count(*) from base where updated_at>=now()-interval '7 days'),
   'recent_30_total',(select count(*) from base where updated_at>=now()-interval '30 days'),
   'latest_updated_at',(select max(updated_at) from base),
   'ending_unlocks',coalesce((select jsonb_agg(jsonb_build_object('ending',ending,'n',n) order by n desc,ending) from ending_group),'[]'::jsonb),
   'distribution',coalesce((select jsonb_agg(jsonb_build_object('unlocked',unlocked,'n',n) order by unlocked) from distribution),'[]'::jsonb),
   'milestones',coalesce((select jsonb_agg(jsonb_build_object('threshold',threshold,'n',n) order by threshold) from milestones),'[]'::jsonb),
   'calendar',coalesce((select jsonb_agg(jsonb_build_object('day',backup_date,'n',n) order by backup_date) from calendar),'[]'::jsonb)
 ) into result;

 return result;
end $$;

revoke all on function public.get_shindo_admin_backup_stats_v862() from public,anon,authenticated;
grant execute on function public.get_shindo_admin_backup_stats_v862() to authenticated;
notify pgrst,'reload schema';
commit;
