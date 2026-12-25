-- SHINDO administrator expansion V858. Run once in the existing ending-statistics Supabase project.
-- Additive only: no table changes, deletes, writes to game data, or public read permissions.
begin;
create or replace function public.get_shindo_admin_extended_stats_v858()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; bugs jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.shindo_stats_admins where user_id=auth.uid()) then
   raise exception 'Admin access required' using errcode='42501';
 end if;

 with
 -- Read the established attempt key. Accept the two common historic column names;
 -- unrecognized ending IDs are excluded and counted in the coverage indicator.
 joined as (
   select coalesce(to_jsonb(r)->>'ending_id',to_jsonb(r)->>'ending') as ending,
          i.evidence,i.ordinary
   from public.shindo_item_results i join public.shindo_ending_results r using(attempt_id)
 ),
 valid as (
   select * from joined where ending in ('salvation','flight','judgment','escape','gyeolsok','dogodai','gyeollyeol','gaekgi','doksil','tongkwae','wiban','hyungje','sunjik','revenge','rapture','jilsi','fanatic','mollak','shortfall','gunshot','opan','haego')
 ),
 endings_group as (
   select ending,count(*) n,avg(cardinality(evidence)) avg_evidence,avg(cardinality(ordinary)) avg_ordinary
   from valid group by ending
 ),
 item_rows as (
   select v.ending,'evidence' kind,x.item from valid v cross join lateral unnest(v.evidence) x(item)
   union all
   select v.ending,'ordinary' kind,x.item from valid v cross join lateral unnest(v.ordinary) x(item)
 ),
 item_group as (select ending,kind,item,count(*) n from item_rows group by ending,kind,item),
 evidence_group as (select cardinality(evidence) size,ending,count(*) n from valid group by 1,2),
 pairs as (
   select a.item first_item,b.item second_item,count(*) n
   from public.shindo_item_results i
   cross join lateral unnest(i.evidence || i.ordinary) a(item)
   cross join lateral unnest(i.evidence || i.ordinary) b(item)
   where a.item < b.item
   group by 1,2
 ),
 selections as (
   select day,scene,question,answer,options,recorded_at,
     btrim(regexp_replace(answer,'[[:space:]]*\(시간초과\)$','')) as clean_answer
   from public.shindo_choice_events
 ),
 accusations as (
   select day,case when clean_answer in ('승철','정한','조슈아','준휘','순영','지훈','명호','민규','석민','승관','한솔','찬') then clean_answer else '대상 미기록' end as name,
       count(*) n
   from selections
   where question='오후 고해소 고발' or (question='기타 선택·자동 결정' and clean_answer='오후 고해소 고발 확정')
   group by 1,2
 ),
 rooms as (
   select day,clean_answer name,count(*) n from selections
   where clean_answer in ('기도관','예술당','생활관','본당','고해소','공양실','도서실')
   and (question like '%오전 활동%' or question like '%오전활동%' or question like '%오전 활동 장소%')
   group by 1,2
 ),
 contact as (
   select case when clean_answer='말한다' then '접선' else '미접선' end name,count(*) n
   from selections where day=2 and question in ('승관에게 진실을 말할까?','2일차 저녁 승관')
    and clean_answer in ('말한다','말하지 않는다') group by 1
 ),
 offered as (
   select s.day,s.scene,s.question,o.answer,count(*) n
   from selections s cross join lateral (select distinct value answer from jsonb_array_elements_text(s.options)) o
   group by 1,2,3,4
 ),
 chosen as (select day,scene,question,answer,count(*) n from selections group by 1,2,3,4),
 never_chosen as (
   select o.day,o.scene,o.question,o.answer,o.n exposure
   from offered o left join chosen c using(day,scene,question,answer) where c.n is null
 ),
 time_day as (select (recorded_at at time zone 'Asia/Seoul')::date AS "day",count(*) n from selections group by 1),
 time_hour as (select extract(hour from recorded_at at time zone 'Asia/Seoul')::int AS "hour",count(*) n from selections group by 1),
 story_day as (select day,count(*) n from selections group by 1)
 select jsonb_build_object(
   'linked_item_total',(select count(*) from valid),
   'unmapped_item_total',(select count(*) from joined)-(select count(*) from valid),
   'ending_items',coalesce((select jsonb_agg(to_jsonb(g) order by ending) from endings_group g),'[]'::jsonb),
   'item_rates',coalesce((select jsonb_agg(to_jsonb(g) order by ending,kind,item) from item_group g),'[]'::jsonb),
   'evidence_distribution',coalesce((select jsonb_agg(to_jsonb(g) order by size,ending) from evidence_group g),'[]'::jsonb),
   'item_pairs',coalesce((select jsonb_agg(to_jsonb(g) order by n desc,first_item,second_item) from pairs g),'[]'::jsonb),
   'accusations',coalesce((select jsonb_agg(to_jsonb(g) order by day,n desc,name) from accusations g),'[]'::jsonb),
   'rooms',coalesce((select jsonb_agg(to_jsonb(g) order by day,n desc,name) from rooms g),'[]'::jsonb),
   'police',coalesce((select jsonb_agg(to_jsonb(g) order by name) from contact g),'[]'::jsonb),
   'never_chosen',coalesce((select jsonb_agg(to_jsonb(g) order by exposure desc,day,scene,answer) from never_chosen g),'[]'::jsonb),
   'calendar',coalesce((select jsonb_agg(to_jsonb(g) order by day) from time_day g),'[]'::jsonb),
   'hours',coalesce((select jsonb_agg(to_jsonb(g) order by hour) from time_hour g),'[]'::jsonb),
   'days',coalesce((select jsonb_agg(to_jsonb(g) order by day) from story_day g),'[]'::jsonb)
 ) into result;

 -- Read aggregate bug metadata only. Do not return text, attachments, IPs or user agent.
 if to_regclass('public.shindo_bug_reports_v827') is not null then
   with reports as (select environment,category,reported_day,recorded_day,scene,version,police_contact,status,created_at from public.shindo_bug_reports_v827),
   grouped as (
     select 'environment' kind,environment label,count(*) n from reports group by 1,2
     union all select 'category',category,count(*) from reports group by 1,2
     union all select 'day',coalesce(reported_day,recorded_day::text||'일차','미기록'),count(*) from reports group by 1,2
     union all select 'scene',coalesce(scene::text,'미기록'),count(*) from reports group by 1,2
     union all select 'version',coalesce(nullif(version,''),'미기록'),count(*) from reports group by 1,2
     union all select 'police',case when police_contact then '접선' when police_contact=false then '미접선' else '미기록' end,count(*) from reports group by 1,2
     union all select 'status',status,count(*) from reports group by 1,2
     union all select 'calendar',(created_at at time zone 'Asia/Seoul')::date::text,count(*) from reports group by 1,2
   )
   select jsonb_build_object('available',true,'total',(select count(*) from reports),'groups',coalesce((select jsonb_agg(to_jsonb(g) order by kind,n desc,label) from grouped g),'[]'::jsonb)) into bugs;
 else
   bugs:=jsonb_build_object('available',false);
 end if;
 return result || jsonb_build_object('bugs',bugs);
end $$;
revoke all on function public.get_shindo_admin_extended_stats_v858() from public,anon,authenticated;
grant execute on function public.get_shindo_admin_extended_stats_v858() to authenticated;
notify pgrst, 'reload schema';
commit;
