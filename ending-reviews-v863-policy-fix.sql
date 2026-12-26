-- SHINDO ending reviews V863 public-read policy fix.
-- Run once in the existing Supabase project after the original V863 SQL.
begin;
drop policy if exists ending_reviews_v863_read on public.shindo_ending_reviews_v863;
drop policy if exists ending_reviews_v863_public_read on public.shindo_ending_reviews_v863;
drop policy if exists ending_reviews_v863_admin_read on public.shindo_ending_reviews_v863;
create policy ending_reviews_v863_public_read on public.shindo_ending_reviews_v863
 for select to anon,authenticated using(status='public');
create policy ending_reviews_v863_admin_read on public.shindo_ending_reviews_v863
 for select to authenticated using(public.shindo_ending_reviews_is_admin_v863());
notify pgrst, 'reload schema';
commit;
