begin;
create table if not exists public.shindo_player_backup_v861 (
 player_id uuid primary key default gen_random_uuid(),
 secret_hash bytea not null unique,
 endings text[] not null default '{}',
 updated_at timestamptz not null default now()
);
alter table public.shindo_player_backup_v861 enable row level security;
revoke all on public.shindo_player_backup_v861 from public,anon,authenticated;
create or replace function public.shindo_player_backup_sync_v861(p_id uuid,p_secret text,p_endings text[],p_create boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.shindo_player_backup_v861%rowtype; h bytea; clean text[];
begin
 if p_secret is null or p_secret !~ '^[0-9a-f]{64}$' or p_endings is null or cardinality(p_endings)>22 then raise exception 'invalid input'; end if;
 h:=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8'));
 select coalesce(array_agg(distinct e order by e),'{}'::text[]) into clean from unnest(p_endings) e
 where e=any(array['salvation','flight','judgment','escape','gyeolsok','dogodai','gyeollyeol','gaekgi','doksil','tongkwae','wiban','hyungje','sunjik','revenge','rapture','jilsi','fanatic','mollak','shortfall','gunshot','opan','haego']);
 if p_create then
  if p_id is not null then raise exception 'invalid input'; end if;
  insert into public.shindo_player_backup_v861(secret_hash,endings) values(h,clean)
  on conflict(secret_hash) do nothing;
  select * into r from public.shindo_player_backup_v861 where secret_hash=h for update;
 else
  select * into r from public.shindo_player_backup_v861 where player_id=p_id and secret_hash=h for update;
 end if;
 if not found then raise exception 'invalid credentials' using errcode='28000'; end if;
 update public.shindo_player_backup_v861 b set endings=(select coalesce(array_agg(distinct e order by e),'{}'::text[]) from unnest(b.endings||clean) e),updated_at=now()
 where b.player_id=r.player_id returning * into r;
 return jsonb_build_object('player_id',r.player_id,'endings',r.endings,'updated_at',r.updated_at);
end $$;
revoke all on function public.shindo_player_backup_sync_v861(uuid,text,text[],boolean) from public,anon,authenticated;
grant execute on function public.shindo_player_backup_sync_v861(uuid,text,text[],boolean) to anon,authenticated;
create or replace function public.shindo_player_backup_delete_v861(p_id uuid,p_secret text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then return false; end if;
 delete from public.shindo_player_backup_v861 where player_id=p_id and secret_hash=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8'));
 return found;
end $$;
revoke all on function public.shindo_player_backup_delete_v861(uuid,text) from public,anon,authenticated;
grant execute on function public.shindo_player_backup_delete_v861(uuid,text) to anon,authenticated;
notify pgrst,'reload schema';
commit;
