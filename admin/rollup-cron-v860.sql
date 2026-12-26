-- Run after rollup-v860.sql succeeds. Supabase Cron (pg_cron) required.
create extension if not exists pg_cron;
select cron.schedule('shindo-rollup-v860','* * * * *',$job$select public.shindo_rollup_step_v860(10000,false);$job$);
-- Initial batches run every minute; after backfill, processing is throttled to 5 minutes.
