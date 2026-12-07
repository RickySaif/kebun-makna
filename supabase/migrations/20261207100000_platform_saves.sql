-- Hikma platform: saves for games other than Kebun Makna. Kebun Makna keeps using game_saves (one row per player,
-- unchanged), so nothing live depends on this table. A future game stores its state here under its own id
-- (js/platform.js GAMES[].id), with the same optimistic versioning as game_saves.
create table if not exists public.platform_saves (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{2,40}$' and game <> 'kebun-makna'),
  state jsonb not null default '{}'::jsonb,
  version int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (profile_id, game)
);
alter table public.platform_saves enable row level security;
drop policy if exists platform_saves_self_read on public.platform_saves;
create policy platform_saves_self_read on public.platform_saves for select using (profile_id = auth.uid() or public.is_admin());
drop policy if exists platform_saves_self_insert on public.platform_saves;
create policy platform_saves_self_insert on public.platform_saves for insert with check (profile_id = auth.uid());
drop policy if exists platform_saves_self_update on public.platform_saves;
create policy platform_saves_self_update on public.platform_saves for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());
