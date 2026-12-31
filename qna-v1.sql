-- 신도 Q&A v1 — run in the existing ending-statistics Supabase project.
-- Reuses the existing public.shindo_stats_admins(user_id uuid) allowlist.
-- Independent of the game, feedback and bug-report tables.
begin;

create table if not exists public.shindo_qna_questions_v1 (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  question text not null check (
    char_length(question) between 1 and 2000
    and question ~ '[^[:space:]]'
  )
);
create index if not exists shindo_qna_v1_created_idx
  on public.shindo_qna_questions_v1 (created_at desc, id desc);

alter table public.shindo_qna_questions_v1 enable row level security;

create or replace function public.shindo_qna_is_admin_v1()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shindo_stats_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.shindo_qna_is_admin_v1() from public, anon, authenticated;
grant execute on function public.shindo_qna_is_admin_v1() to authenticated;

revoke all on public.shindo_qna_questions_v1 from public, anon, authenticated;
grant insert (question) on public.shindo_qna_questions_v1 to anon, authenticated;
grant select on public.shindo_qna_questions_v1 to authenticated;

drop policy if exists qna_v1_submit on public.shindo_qna_questions_v1;
create policy qna_v1_submit on public.shindo_qna_questions_v1
  for insert to anon, authenticated with check (true);

drop policy if exists qna_v1_admin_read on public.shindo_qna_questions_v1;
create policy qna_v1_admin_read on public.shindo_qna_questions_v1
  for select to authenticated using (public.shindo_qna_is_admin_v1());

-- Only the existing allowlisted admins may delete; do not widen existing read/insert/update access.
alter table public.shindo_qna_questions_v1 enable row level security;
revoke delete on table public.shindo_qna_questions_v1 from public, anon;
grant delete on table public.shindo_qna_questions_v1 to authenticated;

drop policy if exists qna_v1_admin_delete on public.shindo_qna_questions_v1;
create policy qna_v1_admin_delete on public.shindo_qna_questions_v1
  as permissive for delete to authenticated using ((select public.shindo_qna_is_admin_v1()));

-- Restrictive guard also protects against another permissive DELETE/ALL policy.
drop policy if exists qna_v1_admin_delete_guard on public.shindo_qna_questions_v1;
create policy qna_v1_admin_delete_guard on public.shindo_qna_questions_v1
  as restrictive for delete to authenticated using ((select public.shindo_qna_is_admin_v1()));

-- Existing submissions retain their content and start as unanswered.
alter table public.shindo_qna_questions_v1
  add column if not exists answered boolean not null default false;
create index if not exists shindo_qna_v1_answered_created_idx
  on public.shindo_qna_questions_v1 (answered, created_at desc, id desc);

-- Update only the classification field; existing public submission, admin read and delete remain unchanged.
alter table public.shindo_qna_questions_v1 enable row level security;
revoke update on table public.shindo_qna_questions_v1 from public, anon, authenticated;
revoke update (answered) on table public.shindo_qna_questions_v1 from public, anon;
grant update (answered) on table public.shindo_qna_questions_v1 to authenticated;

drop policy if exists qna_v1_admin_answer_update on public.shindo_qna_questions_v1;
create policy qna_v1_admin_answer_update on public.shindo_qna_questions_v1
  as permissive for update to authenticated
  using ((select public.shindo_qna_is_admin_v1()))
  with check ((select public.shindo_qna_is_admin_v1()));

drop policy if exists qna_v1_admin_answer_update_guard on public.shindo_qna_questions_v1;
create policy qna_v1_admin_answer_update_guard on public.shindo_qna_questions_v1
  as restrictive for update to authenticated
  using ((select public.shindo_qna_is_admin_v1()))
  with check ((select public.shindo_qna_is_admin_v1()));

notify pgrst, 'reload schema';
commit;
