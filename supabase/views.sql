-- ÚkolHub: how many people opened a listing or an Úřad práce vacancy.
-- Only totals are stored, nothing about the visitor. The browser remembers what it already opened.
-- Run once in Supabase → SQL Editor → New query → Run (after schema.sql). Safe to run again.

create table if not exists public.post_views (
  post text primary key,               -- listing id (uuid) or vacancy number
  views integer not null default 0
);
alter table public.post_views enable row level security;
drop policy if exists "post views read" on public.post_views;
create policy "post views read" on public.post_views for select to anon, authenticated using (true);
revoke all on public.post_views from anon, authenticated;
grant select on public.post_views to anon, authenticated;
-- No direct writes: totals grow only through add_view() below.

-- Adds one view and returns the new total. Owners do not count on their own listings.
create or replace function public.add_view(p_post text) returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if p_post ~ '^[0-9]{1,12}$' then
    null; -- a vacancy: these are not stored in the database, so only the format is checked
  elsif not exists (
    select 1 from public.jobs j
    where j.id::text = p_post and j.status = 'active' and j.user_id is distinct from auth.uid()
  ) then
    return (select v.views from public.post_views v where v.post = p_post);
  end if;
  insert into public.post_views as v (post, views) values (p_post, 1)
  on conflict (post) do update set views = v.views + 1
  returning v.views into n;
  return n;
end $$;
revoke all on function public.add_view(text) from public;
grant execute on function public.add_view(text) to anon, authenticated;
