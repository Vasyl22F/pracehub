-- ÚkolHub: admin panel, visit counter and e-mail notifications.
-- Run once in Supabase → SQL Editor → New query → Run (after schema.sql and grants.sql).
-- Before running, replace the two values marked with  <<< CHANGE  below.

-- 1. Admins. Kept in a separate table that nobody can write to through the API,
--    so a user cannot make themselves an admin.
create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.admins enable row level security;
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid());
grant select on public.admins to authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Admin can see and change every listing, its contacts, investor requests and profiles
drop policy if exists "admin jobs all" on public.jobs;
create policy "admin jobs all" on public.jobs for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin private read" on public.job_private;
create policy "admin private read" on public.job_private for select to authenticated using (public.is_admin());
drop policy if exists "admin private update" on public.job_private;
create policy "admin private update" on public.job_private for update to authenticated using (public.is_admin());
drop policy if exists "admin leads read" on public.investor_leads;
create policy "admin leads read" on public.investor_leads for select to authenticated using (public.is_admin());
drop policy if exists "admin leads delete" on public.investor_leads;
create policy "admin leads delete" on public.investor_leads for delete to authenticated using (public.is_admin());
drop policy if exists "admin profiles read" on public.profiles;
create policy "admin profiles read" on public.profiles for select to authenticated using (public.is_admin());
drop policy if exists "admin photos read" on storage.objects;
create policy "admin photos read" on storage.objects for select to authenticated using (bucket_id = 'job-photos' and public.is_admin());
drop policy if exists "admin photos delete" on storage.objects;
create policy "admin photos delete" on storage.objects for delete to authenticated using (bucket_id = 'job-photos' and public.is_admin());
grant select, delete on public.investor_leads to authenticated;

-- 2. Visits: the site adds one row per browser session; only the admin can read them
create table if not exists public.visits (
  id bigint generated always as identity primary key,
  path text check (char_length(path) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists visits_created_idx on public.visits (created_at desc);
alter table public.visits enable row level security;
drop policy if exists "visits insert" on public.visits;
create policy "visits insert" on public.visits for insert to anon, authenticated with check (true);
drop policy if exists "visits admin read" on public.visits;
create policy "visits admin read" on public.visits for select to authenticated using (public.is_admin());
grant insert on public.visits to anon, authenticated;
grant select on public.visits to authenticated;

-- 3. E-mail on every new listing and investor request.
--    The database calls the site, and the site sends the e-mail through Resend.
create extension if not exists pg_net;
create or replace function public.notify_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform net.http_post(
    url := 'https://www.ukolhub.cz/api/notify',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'x-notify-secret', 'PASTE_NOTIFY_SECRET_HERE'),   -- <<< CHANGE
    body := jsonb_build_object('table', TG_TABLE_NAME, 'record', to_jsonb(new))
  );
  return new;
end $$;
drop trigger if exists jobs_notify on public.jobs;
create trigger jobs_notify after insert on public.jobs for each row execute function public.notify_admin();
drop trigger if exists leads_notify on public.investor_leads;
create trigger leads_notify after insert on public.investor_leads for each row execute function public.notify_admin();

-- 4. Make yourself admin. First register on the site with this e-mail, then run this line.
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR_EMAIL@example.com'   -- <<< CHANGE
on conflict do nothing;
