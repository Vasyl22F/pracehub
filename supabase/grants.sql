-- PráceHub: API access rights. Run once in Supabase → SQL Editor after schema.sql.
grant usage on schema public to anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant select, insert, update on public.job_private to authenticated;
grant select, update on public.profiles to authenticated;
grant insert on public.investor_leads to anon, authenticated;
