-- ÚkolHub: requests for the turnkey renovation crew ("Ремонт під ключ").
-- Run once in Supabase → SQL Editor → New query → Run (after admin.sql). No secret needed here.

create table if not exists public.renovation_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 6 and 40),
  email text check (char_length(email) <= 200),
  object text not null check (object in ('flat', 'house', 'bathroom', 'kitchen', 'office', 'other')),
  area smallint check (area between 1 and 5000),
  scope text[] not null default '{}' check (cardinality(scope) <= 20),
  state text check (state in ('new', 'old', 'shell', 'partial')),
  start_when text check (start_when in ('asap', 'month', 'quarter', 'later')),
  city text check (char_length(city) <= 120),
  message text check (char_length(message) <= 1500),
  lang text check (char_length(lang) <= 5),
  created_at timestamptz not null default now()
);
alter table public.renovation_leads enable row level security;
drop policy if exists "renovation insert" on public.renovation_leads;
create policy "renovation insert" on public.renovation_leads for insert to anon, authenticated with check (true);
drop policy if exists "renovation admin read" on public.renovation_leads;
create policy "renovation admin read" on public.renovation_leads for select to authenticated using (public.is_admin());
drop policy if exists "renovation admin delete" on public.renovation_leads;
create policy "renovation admin delete" on public.renovation_leads for delete to authenticated using (public.is_admin());
grant insert on public.renovation_leads to anon, authenticated;
grant select, delete on public.renovation_leads to authenticated;

-- E-mail to the admin on every new request (uses notify_admin() from admin.sql)
drop trigger if exists renovation_notify on public.renovation_leads;
create trigger renovation_notify after insert on public.renovation_leads for each row execute function public.notify_admin();
