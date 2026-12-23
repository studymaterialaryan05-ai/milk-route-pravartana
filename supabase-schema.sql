-- MILK ROUTE LIVE MULTIPLAYER: ownership-aware RLS migration
-- Run in Supabase SQL Editor after enabling Authentication > Sign-In Providers > Anonymous Sign-Ins.
-- Existing rooms without organiser_id and teams without user_id are intentionally not writable by new sessions.
create extension if not exists pgcrypto;

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  round integer not null default 1 check (round between 1 and 5),
  status text not null default 'lobby' check (status in ('lobby','live','finished')),
  event jsonb,
  settings jsonb not null default '{}'::jsonb,
  organiser_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  members text,
  cash numeric not null default 500000,
  trust numeric not null default 76,
  score numeric not null default 0,
  alive boolean not null default true,
  decisions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.game_sessions add column if not exists organiser_id uuid references auth.users(id) on delete set null;
alter table public.teams add column if not exists user_id uuid references auth.users(id) on delete set null;

create unique index if not exists teams_session_name_unique on public.teams (session_id, lower(name));
create index if not exists teams_session_score_idx on public.teams (session_id, score desc);
create index if not exists game_sessions_organiser_idx on public.game_sessions (organiser_id);
create index if not exists teams_user_idx on public.teams (user_id);

alter table public.game_sessions enable row level security;
alter table public.teams enable row level security;

drop policy if exists "read sessions" on public.game_sessions;
drop policy if exists "create sessions" on public.game_sessions;
drop policy if exists "update sessions" on public.game_sessions;
drop policy if exists "read teams" on public.teams;
drop policy if exists "create teams" on public.teams;
drop policy if exists "update teams" on public.teams;

drop policy if exists "authenticated can read sessions" on public.game_sessions;
drop policy if exists "organiser creates own sessions" on public.game_sessions;
drop policy if exists "organiser updates own sessions" on public.game_sessions;
drop policy if exists "authenticated can read teams" on public.teams;
drop policy if exists "team creates own row" on public.teams;
drop policy if exists "team updates own row" on public.teams;

create policy "authenticated can read sessions"
on public.game_sessions for select to authenticated using (true);

create policy "organiser creates own sessions"
on public.game_sessions for insert to authenticated
with check (organiser_id = auth.uid());

create policy "organiser updates own sessions"
on public.game_sessions for update to authenticated
using (organiser_id = auth.uid())
with check (organiser_id = auth.uid());

create policy "authenticated can read teams"
on public.teams for select to authenticated using (true);

create policy "team creates own row"
on public.teams for insert to authenticated
with check (user_id = auth.uid());

create policy "team updates own row"
on public.teams for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

revoke all on public.game_sessions from anon;
revoke all on public.teams from anon;
grant select, insert, update on public.game_sessions to authenticated;
revoke update on table public.teams from authenticated;
grant select, insert on public.teams to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.game_sessions;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.teams;
exception when duplicate_object then null;
end $$;


-- Server-side scoring hardening (2026-12-23)
-- Participant devices cannot directly change score-bearing team fields.
-- The submit-milk-route-decision Edge Function performs trusted updates.
revoke update on table public.teams from authenticated;
grant select, insert on public.teams to authenticated;
