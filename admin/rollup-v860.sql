-- V860: additive rollup; raw records and existing RPCs remain intact.
begin;
create table if not exists public.shindo_choice_rollup_v860 (
 k text primary key, day integer not null, scene integer not null, question text not null,
 answer text not null, options jsonb not null, recorded_at timestamptz not null, n bigint not null
);
create table if not exists public.shindo_rollup_seen_v860(event_id uuid primary key);
create table if not exists public.shindo_rollup_queue_v860(event_id uuid primary key);
create table if not exists public.shindo_rollup_state_v860(
 id integer primary key check(id=1), cursor_id uuid, backfill_done boolean not null default false,
 processed bigint not null default 0, updated_at timestamptz
);
insert into public.shindo_rollup_state_v860(id) values(1) on conflict do nothing;
alter table public.shindo_choice_rollup_v860 enable row level security;
alter table public.shindo_rollup_seen_v860 enable row level security;
alter table public.shindo_rollup_queue_v860 enable row level security;
alter table public.shindo_rollup_state_v860 enable row level security;
revoke all on public.shindo_choice_rollup_v860,public.shindo_rollup_seen_v860,public.shindo_rollup_queue_v860,public.shindo_rollup_state_v860 from public,anon,authenticated;
create or replace function public.shindo_rollup_enqueue_v860() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.shindo_rollup_queue_v860(event_id) values(new.event_id) on conflict do nothing;
 return new;
end $$;
revoke all on function public.shindo_rollup_enqueue_v860() from public,anon,authenticated;
drop trigger if exists shindo_rollup_enqueue_v860 on public.shindo_choice_events;
create trigger shindo_rollup_enqueue_v860 after insert on public.shindo_choice_events for each row execute function public.shindo_rollup_enqueue_v860();

create or replace function public.shindo_rollup_step_v860(p_limit integer default 10000,p_force boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.shindo_rollup_state_v860%rowtype; ids uuid[]; queued uuid[]; last_id uuid; added bigint; lim integer:=greatest(1,least(coalesce(p_limit,10000),20000));
begin
 if not pg_try_advisory_xact_lock(860526) then return jsonb_build_object('busy',true); end if;
 select * into s from public.shindo_rollup_state_v860 where id=1 for update;
 if s.backfill_done and not p_force and s.updated_at>clock_timestamp()-interval '5 minutes' then return to_jsonb(s)-'cursor_id'; end if;
 if not s.backfill_done then
  select array_agg(event_id order by event_id) into ids from
   (select event_id from public.shindo_choice_events where event_id>=coalesce(s.cursor_id,'00000000-0000-0000-0000-000000000000'::uuid) and (s.cursor_id is null or event_id>s.cursor_id) order by event_id limit lim) q;
  if coalesce(cardinality(ids),0)>0 then last_id:=ids[cardinality(ids)]; end if;
 end if;
 select array_agg(event_id) into queued from (select event_id from public.shindo_rollup_queue_v860 order by event_id limit lim) q;
 with fresh as (
  insert into public.shindo_rollup_seen_v860(event_id)
  select distinct x from unnest(coalesce(ids,'{}'::uuid[])||coalesce(queued,'{}'::uuid[])) x
  on conflict do nothing returning event_id
 ), grouped as (
  select e.day,e.scene,e.question,e.answer,e.options,date_trunc('hour',e.recorded_at,'UTC') as recorded_at,count(*) n
  from fresh f join public.shindo_choice_events e using(event_id) group by 1,2,3,4,5,6
 ), upserted as (
  insert into public.shindo_choice_rollup_v860(k,day,scene,question,answer,options,recorded_at,n)
  select encode(sha256(convert_to(jsonb_build_array(day,scene,question,answer,options,extract(epoch from recorded_at))::text,'UTF8')),'hex'),day,scene,question,answer,options,recorded_at,n from grouped
  on conflict(k) do update set n=public.shindo_choice_rollup_v860.n+excluded.n returning 1
 ) select count(*) into added from fresh;
 delete from public.shindo_rollup_queue_v860 where event_id=any(coalesce(queued,'{}'::uuid[]));
 update public.shindo_rollup_state_v860 set cursor_id=coalesce(last_id,cursor_id),backfill_done=backfill_done or coalesce(cardinality(ids),0)<lim,processed=processed+added,updated_at=clock_timestamp() where id=1 returning * into s;
 return to_jsonb(s)-'cursor_id';
end $$;
revoke all on function public.shindo_rollup_step_v860(integer,boolean) from public,anon,authenticated;
create or replace function public.shindo_admin_check_v860() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from public.shindo_stats_admins where user_id=auth.uid());
$$;
revoke all on function public.shindo_admin_check_v860() from public,anon,authenticated;
grant execute on function public.shindo_admin_check_v860() to authenticated;
create or replace function public.get_shindo_admin_stats_v860(p_choices boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.shindo_stats_admins where user_id=auth.uid()) then raise exception 'Admin access required' using errcode='42501'; end if;
 with groups as (
 select day,scene,question,sum(n)::bigint as total from public.shindo_choice_rollup_v860 where p_choices group by day,scene,question
 ), answers as (
 select day,scene,question,answer,sum(n)::bigint as n from public.shindo_choice_rollup_v860 where p_choices group by day,scene,question,answer
 ), shown as (
 select distinct e.day,e.scene,e.question,o.value as answer from public.shindo_choice_rollup_v860 e cross join lateral jsonb_array_elements_text(e.options) o(value) where p_choices
 union select day,scene,question,answer from answers
 ), grouped as (
 select g.day,g.scene,g.question,g.total,(select jsonb_agg(jsonb_build_object('answer',s.answer,'count',coalesce(a.n,0)) order by coalesce(a.n,0) desc,s.answer)
 from shown s left join answers a using(day,scene,question,answer) where (s.day,s.scene,s.question)=(g.day,g.scene,g.question)) as answers from groups g
 )
 select jsonb_build_object(
 'ending',public.get_shindo_ending_stats(),
 'choice_total',(select coalesce(sum(n),0) from public.shindo_choice_rollup_v860),
 'rollup',(select to_jsonb(s) - 'cursor_id' from public.shindo_rollup_state_v860 s where id=1),
 'choices',coalesce((select jsonb_agg(to_jsonb(g) order by day,scene,question) from grouped g),'[]'::jsonb),
 'item_total',(select count(*) from public.shindo_item_results),
 'histogram', (select jsonb_agg(jsonb_build_object('size',n,'count',(select count(*) from public.shindo_item_results where cardinality(evidence)=n)) order by n) from generate_series(0,10) n),
 'ordinary_histogram',(select jsonb_agg(jsonb_build_object('size',n,'count',(select count(*) from public.shindo_item_results where cardinality(ordinary)=n)) order by n) from generate_series(0,7) n),
 'evidence',coalesce((select jsonb_object_agg(item,n) from (select item,count(*) n from public.shindo_item_results cross join lateral unnest(evidence) item group by item) t),'{}'::jsonb),
 'ordinary',coalesce((select jsonb_object_agg(item,n) from (select item,count(*) n from public.shindo_item_results cross join lateral unnest(ordinary) item group by item) t),'{}'::jsonb)
 ) into result;
 return result;
end $$;

create or replace function public.get_shindo_admin_extended_stats_v860(p_section text default 'all')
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
   from public.shindo_item_results i join public.shindo_ending_results r using(attempt_id) where p_section in ('all','ending','items')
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
   where a.item < b.item and p_section in ('all','items')
   group by 1,2
 ),
 selections as (
   select day,scene,question,answer,options,recorded_at,n as weight,
     btrim(regexp_replace(answer,'[[:space:]]*\(시간초과\)$','')) as clean_answer
   from public.shindo_choice_rollup_v860 where p_section in ('all','choices','characters','time')
 ),
 accusations as (
   select day,case when clean_answer in ('승철','정한','조슈아','준휘','순영','지훈','명호','민규','석민','승관','한솔','찬') then clean_answer else '대상 미기록' end as name,
       sum(weight)::bigint n
   from selections
   where question='오후 고해소 고발' or (question='기타 선택·자동 결정' and clean_answer='오후 고해소 고발 확정')
   group by 1,2
 ),
 rooms as (
   select day,clean_answer name,sum(weight)::bigint n from selections
   where clean_answer in ('기도관','예술당','생활관','본당','고해소','공양실','도서실')
   and (question like '%오전 활동%' or question like '%오전활동%' or question like '%오전 활동 장소%')
   group by 1,2
 ),
 contact as (
   select case when clean_answer='말한다' then '접선' else '미접선' end name,sum(weight)::bigint n
   from selections where day=2 and question in ('승관에게 진실을 말할까?','2일차 저녁 승관')
    and clean_answer in ('말한다','말하지 않는다') group by 1
 ),
 offered as (
   select s.day,s.scene,s.question,o.answer,sum(s.weight)::bigint n
   from selections s cross join lateral (select distinct value answer from jsonb_array_elements_text(s.options)) o
   where p_section in ('all','choices') group by 1,2,3,4
 ),
 chosen as (select day,scene,question,answer,sum(weight)::bigint n from selections where p_section in ('all','choices') group by 1,2,3,4),
 never_chosen as (
   select o.day,o.scene,o.question,o.answer,o.n exposure
   from offered o left join chosen c using(day,scene,question,answer) where c.n is null
 ),
 time_day as (select (recorded_at at time zone 'Asia/Seoul')::date AS "day",sum(weight)::bigint n from selections group by 1),
 time_hour as (select extract(hour from recorded_at at time zone 'Asia/Seoul')::int AS "hour",sum(weight)::bigint n from selections group by 1),
 story_day as (select day,sum(weight)::bigint n from selections group by 1)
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
 if p_section in ('all','bugs') and to_regclass('public.shindo_bug_reports_v827') is not null then
   with reports as (select environment,category,reported_day,recorded_day,scene,version,police_contact,status,created_at from public.shindo_bug_reports_v827),
   grouped as (
     select 'environment' kind,environment label,count(*) n from reports group by 1,2
     union all select 'category',category,count(*) from reports group by 1,2
     union all select 'day',coalesce(reported_day::text,recorded_day::text||'일차','미기록'),count(*) from reports group by 1,2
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

revoke all on function public.get_shindo_admin_stats_v860(boolean),public.get_shindo_admin_extended_stats_v860(text) from public,anon,authenticated;
grant execute on function public.get_shindo_admin_stats_v860(boolean),public.get_shindo_admin_extended_stats_v860(text) to authenticated;
notify pgrst,'reload schema';
commit;
