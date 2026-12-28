-- Resets the Kebun Makna progress of EVERY player. Run by hand in the Supabase SQL editor; not a migration.
-- Keeps: accounts, usernames, posts, comments, groups, follows, supporter status, payments, activity log.
-- The saves are emptied, not deleted: a phone uploads its own copy again when the row is missing, but takes over the
-- cloud copy when that has a higher version.
begin;
create schema if not exists backup;                       -- not reachable through the API
create table backup.game_saves_before_reset as select * from public.game_saves;      -- fails if it already exists: then stop
create table backup.farm_public_before_reset as select * from public.farm_public;
update public.game_saves set state = '{}'::jsonb, version = version + 1000, updated_at = now();
delete from public.farm_public;                           -- comes back with each player's next save
commit;
select (select count(*) from backup.game_saves_before_reset) as saved_in_backup,
       (select count(*) from public.game_saves where state = '{}'::jsonb) as reset_now;

-- To undo (players lose what they did after the reset):
-- update public.game_saves g set state = b.state, version = g.version + 1000, updated_at = now()
--   from backup.game_saves_before_reset b where b.profile_id = g.profile_id;
