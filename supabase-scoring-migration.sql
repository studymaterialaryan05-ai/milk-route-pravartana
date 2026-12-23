-- MILK ROUTE · SERVER-SIDE SCORING MIGRATION
-- Run this AFTER the new app.js (with /api/round) is deployed on Vercel,
-- and after SUPABASE_SERVICE_ROLE_KEY is set in the Vercel project settings.
--
-- After this migration the browser can no longer write team scores, cash, trust or decisions.
-- Only the server (service role) can change them, through /api/round.

-- Teams can still be created by students, but only with the opening position.
drop policy if exists "create teams" on public.teams;
create policy "create teams" on public.teams for insert
  with check (score = 0 and cash = 500000 and trust = 76 and alive);

-- Remove direct update rights for browsers.
drop policy if exists "update teams" on public.teams;
revoke update on public.teams from anon, authenticated;
