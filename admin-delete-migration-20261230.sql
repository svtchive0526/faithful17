-- SHINDO — administrator-only deletion for ending reviews and Q&A (2026-12-30).
-- Run in the existing Supabase project. No existing submissions are deleted by this migration.
-- Requires the current V863 reviews / V1 Q&A tables and admin allowlist functions.
begin;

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

notify pgrst, 'reload schema';
commit;
