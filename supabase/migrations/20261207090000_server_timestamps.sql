-- Players could set created_at / created_on on their own inserts (the insert policies only check the author),
-- which let a crafted call skip the daily post/comment limits, pin a post to the top of the feed with a future date,
-- water a friend more than once a day, or hide all later visits from a friend (a salam dated 2099 moves their
-- "seen until" mark). The server now always sets these columns itself.
create or replace function public.force_server_time() returns trigger
language plpgsql as $$
begin
  new.created_at := now();
  if tg_table_name = 'farm_interactions' then new.created_on := current_date; end if;
  return new;
end $$;

drop trigger if exists posts_server_time on public.posts;
create trigger posts_server_time before insert on public.posts for each row execute function public.force_server_time();
drop trigger if exists comments_server_time on public.comments;
create trigger comments_server_time before insert on public.comments for each row execute function public.force_server_time();
drop trigger if exists farm_interactions_server_time on public.farm_interactions;
create trigger farm_interactions_server_time before insert on public.farm_interactions for each row execute function public.force_server_time();
drop trigger if exists activity_log_server_time on public.activity_log;
create trigger activity_log_server_time before insert on public.activity_log for each row execute function public.force_server_time();
