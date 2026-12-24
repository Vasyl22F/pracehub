-- ÚkolHub: Úřad práce vacancies that the admin removed from the site.
-- The vacancies themselves are not stored in the database, only the numbers of the removed ones.
-- Run once in Supabase → SQL Editor → New query → Run (after admin.sql). Safe to run again.

create table if not exists public.hidden_vacancies (
  id bigint primary key,
  title text check (char_length(title) <= 200),
  created_at timestamptz not null default now()
);
alter table public.hidden_vacancies enable row level security;
drop policy if exists "hidden vacancies read" on public.hidden_vacancies;
create policy "hidden vacancies read" on public.hidden_vacancies for select to anon, authenticated using (true);
drop policy if exists "hidden vacancies admin insert" on public.hidden_vacancies;
create policy "hidden vacancies admin insert" on public.hidden_vacancies for insert to authenticated with check (public.is_admin());
drop policy if exists "hidden vacancies admin delete" on public.hidden_vacancies;
create policy "hidden vacancies admin delete" on public.hidden_vacancies for delete to authenticated using (public.is_admin());
revoke all on public.hidden_vacancies from anon, authenticated;
grant select on public.hidden_vacancies to anon, authenticated;
grant insert, delete on public.hidden_vacancies to authenticated;
