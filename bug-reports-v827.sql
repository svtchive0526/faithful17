-- Run in the ENDING STATISTICS Supabase project (buygequemzjfqwstkjox), not beta feedback.
-- Existing shindo_stats_admins(user_id uuid) is the only administrator allowlist.
begin;
create table if not exists public.shindo_bug_reports_v827 (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 environment text not null check (environment in ('iOS Safari','안드로이드 삼성 인터넷','크롬','웨일','PC','기타')),
 category text not null check (category in ('게임 진행 및 분기','저장 및 불러오기','미니게임','대사 및 오탈자','이미지 및 사운드','화면 및 UI','기타')),
 reported_day text check (reported_day is null or reported_day ~ '^([1-9]|1[0-3])일차$' or reported_day='기타 / 기억나지 않음'),
 content text not null check (char_length(btrim(content)) between 1 and 3000),
 attachment text check (attachment is null or (octet_length(attachment)<=2796250 and attachment ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$')),
 has_attachment boolean generated always as (attachment is not null) stored,
 scene integer check (scene between 0 and 1000000),
 recorded_day integer check (recorded_day between 1 and 13),
 police_contact boolean,
 version text not null check (char_length(version)<=100),
 user_agent text not null check (char_length(user_agent)<=1000),
 screen_size text not null check (char_length(screen_size)<=40),
 status text not null default '접수 완료' check (status in ('접수 완료','확인 중','수정 예정','수정 완료'))
);
create index if not exists shindo_bug_reports_v827_created_idx on public.shindo_bug_reports_v827(created_at desc,id desc);
alter table public.shindo_bug_reports_v827 enable row level security;
create or replace function public.shindo_bug_is_admin_v827()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.shindo_stats_admins where user_id=auth.uid()) $$;
revoke all on function public.shindo_bug_is_admin_v827() from public, anon, authenticated;
grant execute on function public.shindo_bug_is_admin_v827() to authenticated;
revoke all on public.shindo_bug_reports_v827 from public, anon, authenticated;
grant insert(environment,category,reported_day,content,attachment,scene,recorded_day,police_contact,version,user_agent,screen_size) on public.shindo_bug_reports_v827 to anon,authenticated;
grant select,delete on public.shindo_bug_reports_v827 to authenticated;
grant update(status) on public.shindo_bug_reports_v827 to authenticated;
drop policy if exists bug_v827_insert on public.shindo_bug_reports_v827;
create policy bug_v827_insert on public.shindo_bug_reports_v827 for insert to anon,authenticated with check (status='접수 완료');
drop policy if exists bug_v827_admin_read on public.shindo_bug_reports_v827;
create policy bug_v827_admin_read on public.shindo_bug_reports_v827 for select to authenticated using (public.shindo_bug_is_admin_v827());
drop policy if exists bug_v827_admin_update on public.shindo_bug_reports_v827;
create policy bug_v827_admin_update on public.shindo_bug_reports_v827 for update to authenticated using (public.shindo_bug_is_admin_v827()) with check (public.shindo_bug_is_admin_v827());
drop policy if exists bug_v827_admin_delete on public.shindo_bug_reports_v827;
create policy bug_v827_admin_delete on public.shindo_bug_reports_v827 for delete to authenticated using (public.shindo_bug_is_admin_v827());
notify pgrst, 'reload schema';
commit;
