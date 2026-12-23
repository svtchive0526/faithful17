-- SHINDO V824 analytics. Run once in the existing ending-statistics project.
begin;
create table if not exists public.shindo_stats_admins (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.shindo_choice_events (
 event_id uuid primary key, day integer not null check(day between 1 and 14),
 scene integer not null check(scene between 0 and 1000000),
 question text not null check(char_length(question) between 1 and 250),
 answer text not null check(char_length(answer) between 1 and 400),
 options jsonb not null check(jsonb_typeof(options)='array'),
 recorded_at timestamptz not null default now()
);
create table if not exists public.shindo_item_results (
 attempt_id uuid primary key references public.shindo_ending_results(attempt_id),
 evidence text[] not null, ordinary text[] not null
);
alter table public.shindo_stats_admins enable row level security;
alter table public.shindo_choice_events enable row level security;
alter table public.shindo_item_results enable row level security;
revoke all on public.shindo_stats_admins,public.shindo_choice_events,public.shindo_item_results from public,anon,authenticated;
create index if not exists shindo_choice_group_idx on public.shindo_choice_events(day,scene,question);
create or replace function public.record_shindo_choices(p_events jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if clock_timestamp() < '2026-12-25 00:00:00+09'::timestamptz then return false; end if;
 if p_events is null or jsonb_typeof(p_events) <> 'array' or jsonb_array_length(p_events)>50 then return false; end if;
 if exists(select 1 from jsonb_to_recordset(p_events) as e(id uuid,day integer,scene integer,question text,answer text,options jsonb)
 where e.id is null or e.day is null or e.day not between 1 and 14 or e.scene is null or e.scene not between 0 and 1000000
 or e.question is null or char_length(e.question) not between 1 and 250 or e.answer is null or char_length(e.answer) not between 1 and 400
 or e.options is null or jsonb_typeof(e.options)<>'array' or octet_length(e.options::text)>5000) then return false; end if;
 insert into public.shindo_choice_events(event_id,day,scene,question,answer,options)
 select id,day,scene,question,answer,options from jsonb_to_recordset(p_events) as e(id uuid,day integer,scene integer,question text,answer text,options jsonb)
 on conflict(event_id) do nothing;
 return true;
end $$;
create or replace function public.record_shindo_ending_items(p_attempt_id uuid,p_evidence text[],p_ordinary text[])
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if clock_timestamp() < '2026-12-25 00:00:00+09'::timestamptz then return false; end if;
 if p_evidence is null or p_ordinary is null or cardinality(p_evidence)>10 or cardinality(p_ordinary)>7
 or array_position(p_evidence,null) is not null or array_position(p_ordinary,null) is not null
 or not (p_evidence <@ array['missing-bracelet','destroyed-document-1','destroyed-document-2','destroyed-document-3','destroyed-document-4','believer-register','accounting-ledger','burner-phone','leader-room-recording','escape-route'])
 or not (p_ordinary <@ array['old-notebook','counseling-log','movie-poster-file','vintage-sticker','picture-diary','burner-phone-messages','priest-ordination-video']) then return false; end if;
 if not exists(select 1 from public.shindo_ending_results where attempt_id=p_attempt_id) then return false; end if;
 insert into public.shindo_item_results values(p_attempt_id,array(select distinct unnest(p_evidence)),array(select distinct unnest(p_ordinary))) on conflict(attempt_id) do nothing;
 return true;
end $$;
create or replace function public.get_shindo_admin_stats()
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.shindo_stats_admins where user_id=auth.uid()) then raise exception 'Admin access required' using errcode='42501'; end if;
 with groups as (
 select day,scene,question,count(*) as total from public.shindo_choice_events group by day,scene,question
 ), answers as (
 select day,scene,question,answer,count(*) as n from public.shindo_choice_events group by day,scene,question,answer
 ), shown as (
 select distinct e.day,e.scene,e.question,o.value as answer from public.shindo_choice_events e cross join lateral jsonb_array_elements_text(e.options) o(value)
 union select day,scene,question,answer from answers
 ), grouped as (
 select g.day,g.scene,g.question,g.total,(select jsonb_agg(jsonb_build_object('answer',s.answer,'count',coalesce(a.n,0)) order by coalesce(a.n,0) desc,s.answer)
 from shown s left join answers a using(day,scene,question,answer) where (s.day,s.scene,s.question)=(g.day,g.scene,g.question)) as answers from groups g
 )
 select jsonb_build_object(
 'ending',public.get_shindo_ending_stats(),
 'choice_total',(select count(*) from public.shindo_choice_events),
 'choices',coalesce((select jsonb_agg(to_jsonb(g) order by day,scene,question) from grouped g),'[]'::jsonb),
 'item_total',(select count(*) from public.shindo_item_results),
 'histogram', (select jsonb_agg(jsonb_build_object('size',n,'count',(select count(*) from public.shindo_item_results where cardinality(evidence)=n)) order by n) from generate_series(0,10) n),
 'ordinary_histogram',(select jsonb_agg(jsonb_build_object('size',n,'count',(select count(*) from public.shindo_item_results where cardinality(ordinary)=n)) order by n) from generate_series(0,7) n),
 'evidence',coalesce((select jsonb_object_agg(item,n) from (select item,count(*) n from public.shindo_item_results cross join lateral unnest(evidence) item group by item) t),'{}'::jsonb),
 'ordinary',coalesce((select jsonb_object_agg(item,n) from (select item,count(*) n from public.shindo_item_results cross join lateral unnest(ordinary) item group by item) t),'{}'::jsonb)
 ) into result;
 return result;
end $$;
revoke all on function public.record_shindo_choices(jsonb), public.record_shindo_ending_items(uuid,text[],text[]), public.get_shindo_admin_stats() from public,anon,authenticated;
grant execute on function public.record_shindo_choices(jsonb), public.record_shindo_ending_items(uuid,text[],text[]) to anon,authenticated;
grant execute on function public.get_shindo_admin_stats() to authenticated;
commit;
