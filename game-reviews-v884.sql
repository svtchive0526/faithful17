-- SHINDO V884: enable overall game reviews in the existing V863 review table.
-- Run once in the same Supabase SQL Editor as the ending-review site.
-- Existing rows and all grants/RLS policies are preserved.
begin;
set local lock_timeout='5s';
alter table public.shindo_ending_reviews_v863
 drop constraint if exists shindo_ending_reviews_v863_ending_id_check;
alter table public.shindo_ending_reviews_v863
 add constraint shindo_ending_reviews_v863_ending_id_check
 check(ending_id=any(array['salvation','flight','judgment','escape','gyeolsok','dogodai','gyeollyeol','gaekgi','doksil','tongkwae','wiban','hyungje','sunjik','revenge','rapture','jilsi','fanatic','mollak','shortfall','gunshot','opan','haego','game']));
notify pgrst,'reload schema';
commit;
