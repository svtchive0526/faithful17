-- SHINDO ending reviews V863.
-- Anonymous submissions start as 관리자공개. Only allowlisted admins can change visibility or delete submissions.
begin;
create table if not exists public.shindo_ending_reviews_v863 (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 ending_id text not null check(ending_id=any(array['salvation','flight','judgment','escape','gyeolsok','dogodai','gyeollyeol','gaekgi','doksil','tongkwae','wiban','hyungje','sunjik','revenge','rapture','jilsi','fanatic','mollak','shortfall','gunshot','opan','haego','game'])),
 content text not null check(char_length(content) between 1 and 2000 and content ~ '[^[:space:]]'),
 spoiler boolean not null default false,
 status text not null default 'admin_only' check(status in ('admin_only','public','hidden')),
 reviewed_at timestamptz
);
create index if not exists shindo_ending_reviews_v863_created_idx on public.shindo_ending_reviews_v863(created_at desc,id desc);
create index if not exists shindo_ending_reviews_v863_filter_idx on public.shindo_ending_reviews_v863(status,ending_id,created_at desc);
alter table public.shindo_ending_reviews_v863 enable row level security;

create or replace function public.shindo_ending_reviews_is_admin_v863()
returns boolean language sql stable security definer set search_path=''
as $$
 select exists(select 1 from public.shindo_stats_admins where user_id=auth.uid());
$$;

revoke all on function public.shindo_ending_reviews_is_admin_v863() from public,anon,authenticated;
grant execute on function public.shindo_ending_reviews_is_admin_v863() to authenticated;

revoke all on public.shindo_ending_reviews_v863 from public,anon,authenticated;
grant insert(ending_id,content,spoiler) on public.shindo_ending_reviews_v863 to anon,authenticated;
grant select on public.shindo_ending_reviews_v863 to anon,authenticated;
grant update(status,reviewed_at) on public.shindo_ending_reviews_v863 to authenticated;

drop policy if exists ending_reviews_v863_submit on public.shindo_ending_reviews_v863;
create policy ending_reviews_v863_submit on public.shindo_ending_reviews_v863
 for insert to anon,authenticated with check(status='admin_only');

drop policy if exists ending_reviews_v863_read on public.shindo_ending_reviews_v863;
drop policy if exists ending_reviews_v863_public_read on public.shindo_ending_reviews_v863;
drop policy if exists ending_reviews_v863_admin_read on public.shindo_ending_reviews_v863;
-- Keep the anonymous path free of the admin-only security-definer function.
create policy ending_reviews_v863_public_read on public.shindo_ending_reviews_v863
 for select to anon,authenticated using(status='public');
create policy ending_reviews_v863_admin_read on public.shindo_ending_reviews_v863
 for select to authenticated using(public.shindo_ending_reviews_is_admin_v863());

drop policy if exists ending_reviews_v863_admin_update on public.shindo_ending_reviews_v863;
create policy ending_reviews_v863_admin_update on public.shindo_ending_reviews_v863
 for update to authenticated
 using(public.shindo_ending_reviews_is_admin_v863())
 with check(status in ('admin_only','public','hidden') and public.shindo_ending_reviews_is_admin_v863());

-- Only the existing allowlisted admins may delete; do not widen existing read/insert/update access.
alter table public.shindo_ending_reviews_v863 enable row level security;
revoke delete on table public.shindo_ending_reviews_v863 from public, anon;
grant delete on table public.shindo_ending_reviews_v863 to authenticated;

drop policy if exists ending_reviews_v863_admin_delete on public.shindo_ending_reviews_v863;
create policy ending_reviews_v863_admin_delete on public.shindo_ending_reviews_v863
  as permissive for delete to authenticated using ((select public.shindo_ending_reviews_is_admin_v863()));

-- Restrictive guard also protects against another permissive DELETE/ALL policy.
drop policy if exists ending_reviews_v863_admin_delete_guard on public.shindo_ending_reviews_v863;
create policy ending_reviews_v863_admin_delete_guard on public.shindo_ending_reviews_v863
  as restrictive for delete to authenticated using ((select public.shindo_ending_reviews_is_admin_v863()));

notify pgrst,'reload schema';
commit;
