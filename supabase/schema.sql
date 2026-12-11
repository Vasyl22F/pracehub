-- PráceHub database schema. Run once in Supabase → SQL Editor → New query → Run.

-- 1. Profiles (filled automatically from sign-up data)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  phone text,
  role text check (role in ('customer', 'worker')),
  city smallint,
  legal smallint,
  ico text,
  rtw smallint,
  services smallint[] default '{}',
  newsletter boolean not null default false,
  lang text default 'uk',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := new.raw_user_meta_data;
begin
  insert into public.profiles (id, name, phone, role, city, legal, ico, rtw, services, newsletter, lang)
  values (
    new.id,
    left(m->>'name', 120),
    left(m->>'phone', 40),
    case when m->>'role' in ('customer', 'worker') then m->>'role' else 'customer' end,
    nullif(m->>'city', '')::smallint,
    nullif(m->>'legal', '')::smallint,
    left(m->>'ico', 8),
    nullif(m->>'rtw', '')::smallint,
    coalesce(array(select jsonb_array_elements_text(coalesce(m->'services', '[]'::jsonb))::smallint), '{}'),
    coalesce((m->>'newsletter')::boolean, false),
    coalesce(m->>'lang', 'uk')
  );
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- 2. Jobs (public part of a listing)
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 5 and 90),
  category smallint not null check (category between 0 and 7),
  description text not null check (char_length(description) between 20 and 2000),
  city smallint not null check (city between 0 and 5),
  work_date date,
  budget integer not null check (budget > 0 and budget < 10000000),
  per smallint not null default 0 check (per in (0, 1)),
  photos text[] not null default '{}' check (cardinality(photos) <= 6),
  status text not null default 'active' check (status in ('active', 'hidden', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists jobs_created_idx on public.jobs (created_at desc);
alter table public.jobs enable row level security;
create policy "jobs public read" on public.jobs for select using (status = 'active' or auth.uid() = user_id);
create policy "jobs insert own" on public.jobs for insert to authenticated with check (auth.uid() = user_id);
create policy "jobs update own" on public.jobs for update using (auth.uid() = user_id);
create policy "jobs delete own" on public.jobs for delete using (auth.uid() = user_id);

-- 3. Private part of a listing (address and contacts): only the owner can read it
create table if not exists public.job_private (
  job_id uuid primary key references public.jobs on delete cascade,
  address text not null check (char_length(address) between 5 and 200),
  phone text not null check (char_length(phone) <= 40),
  email text not null check (char_length(email) <= 200)
);
alter table public.job_private enable row level security;
create policy "job_private owner read" on public.job_private for select using (exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid()));
create policy "job_private owner insert" on public.job_private for insert to authenticated with check (exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid()));
create policy "job_private owner update" on public.job_private for update using (exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid()));

-- 4. Investor requests: anyone can send, nobody can read through the API (read them in the Supabase dashboard)
create table if not exists public.investor_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 200),
  phone text not null check (char_length(phone) <= 40),
  city smallint,
  flats_per_year smallint,
  message text check (char_length(message) <= 1000),
  lang text,
  created_at timestamptz not null default now()
);
alter table public.investor_leads enable row level security;
create policy "leads insert" on public.investor_leads for insert to anon, authenticated with check (true);

-- 5. Photo storage: public read, users upload only into their own folder
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('job-photos', 'job-photos', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do nothing;
create policy "photos upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'job-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'job-photos' and (storage.foldername(name))[1] = auth.uid()::text);
-- PráceHub: API access rights. Run once in Supabase → SQL Editor after schema.sql.
grant usage on schema public to anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant select, insert, update on public.job_private to authenticated;
grant select, update on public.profiles to authenticated;
grant insert on public.investor_leads to anon, authenticated;

-- Needed so users can delete their own photos through the API
create policy "photos read own" on storage.objects for select to authenticated
  using (bucket_id = 'job-photos' and (storage.foldername(name))[1] = auth.uid()::text);
