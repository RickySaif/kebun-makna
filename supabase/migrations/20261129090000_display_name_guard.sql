-- Rename: a player can change profiles.display_name (already granted), but the name is shown to other players,
-- so it gets the same word filter as posts and comments, and a 1-16 character limit (the same as the game's name field).
create or replace function public.guard_display_name() returns trigger
language plpgsql security definer set search_path = public as $$
declare bad text;
begin
  if new.display_name is not distinct from old.display_name then return new; end if;
  new.display_name := btrim(regexp_replace(coalesce(new.display_name, ''), '\s+', ' ', 'g'));
  if char_length(new.display_name) < 1 or char_length(new.display_name) > 16 then
    raise exception 'Nama harus 1 sampai 16 huruf.' using errcode = 'P0001';
  end if;
  select word into bad from banned_words
   where lower(new.display_name) ~ ('(^|[^a-z])' || word || '([^a-z]|$)') limit 1;
  if bad is not null then raise exception 'Kata-kata ini tidak sopan. Yuk pakai kata yang baik.' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke execute on function public.guard_display_name() from public, anon, authenticated;
drop trigger if exists profiles_display_name_guard on public.profiles;
create trigger profiles_display_name_guard before update of display_name on public.profiles
  for each row execute function public.guard_display_name();
