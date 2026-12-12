-- ÚkolHub: "Мої оголошення" + worker reviews and ratings.
-- Run once in Supabase → SQL Editor → New query → Run (after responses.sql).

-- 1. Reviews: a listing owner rates a worker who responded to that listing (1–5 stars + text)
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  job_id uuid not null references public.jobs on delete cascade,
  worker_id uuid not null references auth.users on delete cascade,
  author_id uuid not null default auth.uid() references auth.users on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  text text check (char_length(text) <= 500),
  created_at timestamptz not null default now(),
  unique (job_id, worker_id)
);
create index if not exists reviews_worker_idx on public.reviews (worker_id);
alter table public.reviews enable row level security;
drop policy if exists "reviews read" on public.reviews;
create policy "reviews read" on public.reviews for select to authenticated using (author_id = auth.uid() or worker_id = auth.uid() or public.is_admin());
drop policy if exists "reviews admin delete" on public.reviews;
create policy "reviews admin delete" on public.reviews for delete to authenticated using (public.is_admin());
grant select, delete on public.reviews to authenticated;
-- No direct inserts: reviews go only through leave_review() below.

-- 2. Leave or update a review. Only the listing owner, only for a worker who responded to it.
create or replace function public.leave_review(p_job uuid, p_worker uuid, p_rating int, p_text text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'auth required'; end if;
  if p_rating not between 1 and 5 then raise exception 'bad rating'; end if;
  if not exists (select 1 from public.jobs j where j.id = p_job and j.user_id = auth.uid()) then raise exception 'not your listing'; end if;
  if not exists (select 1 from public.job_responses r where r.job_id = p_job and r.user_id = p_worker) then raise exception 'no response'; end if;
  insert into public.reviews (job_id, worker_id, author_id, rating, text)
  values (p_job, p_worker, auth.uid(), p_rating, left(nullif(trim(p_text), ''), 500))
  on conflict (job_id, worker_id) do update set rating = excluded.rating, text = excluded.text, created_at = now();
end $$;
revoke all on function public.leave_review(uuid, uuid, int, text) from public, anon;
grant execute on function public.leave_review(uuid, uuid, int, text) to authenticated;

-- 3. Public worker profile: name, role, rating, number of reviews (no phone or e-mail)
create or replace function public.worker_profile(p_id uuid)
returns table (name text, role text, city smallint, services smallint[], member_since timestamptz, rating numeric, reviews bigint)
language sql security definer set search_path = public stable as $$
  select p.name, p.role, p.city, p.services, p.created_at,
         (select round(avg(r.rating)::numeric, 1) from public.reviews r where r.worker_id = p.id),
         (select count(*) from public.reviews r where r.worker_id = p.id)
  from public.profiles p where p.id = p_id;
$$;
grant execute on function public.worker_profile(uuid) to anon, authenticated;

-- 4. Public list of a worker's reviews (author shown by first name only)
create or replace function public.worker_reviews(p_id uuid)
returns table (rating smallint, text text, created_at timestamptz, author text, job_title text)
language sql security definer set search_path = public stable as $$
  select r.rating, r.text, r.created_at, split_part(coalesce(a.name, ''), ' ', 1), j.title
  from public.reviews r
  left join public.profiles a on a.id = r.author_id
  left join public.jobs j on j.id = r.job_id
  where r.worker_id = p_id
  order by r.created_at desc
  limit 100;
$$;
grant execute on function public.worker_reviews(uuid) to anon, authenticated;

-- 5. Responses for the listing owner, now with the worker id, rating and the owner's own review
drop function if exists public.job_responders(uuid);
create function public.job_responders(p_job uuid)
returns table (user_id uuid, name text, phone text, email text, role text, message text, created_at timestamptz,
               rating numeric, reviews bigint, my_rating smallint, my_text text)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.jobs j where j.id = p_job and (j.user_id = auth.uid() or public.is_admin())) then
    return;
  end if;
  return query
    select r.user_id, p.name, p.phone, u.email::text, p.role, r.message, r.created_at,
           (select round(avg(x.rating)::numeric, 1) from public.reviews x where x.worker_id = r.user_id),
           (select count(*) from public.reviews x where x.worker_id = r.user_id),
           v.rating, v.text
    from public.job_responses r
    left join public.profiles p on p.id = r.user_id
    left join auth.users u on u.id = r.user_id
    left join public.reviews v on v.job_id = r.job_id and v.worker_id = r.user_id
    where r.job_id = p_job
    order by r.created_at desc;
end $$;
revoke all on function public.job_responders(uuid) from public, anon;
grant execute on function public.job_responders(uuid) to authenticated;

-- 6. Listings I responded to (for the worker's "Мої відгуки" tab), including closed ones
create or replace function public.my_responses()
returns table (job_id uuid, title text, budget integer, per smallint, city smallint, status text, message text, created_at timestamptz, my_rating smallint)
language sql security definer set search_path = public stable as $$
  select j.id, j.title, j.budget, j.per, j.city, j.status, r.message, r.created_at, v.rating
  from public.job_responses r
  join public.jobs j on j.id = r.job_id
  left join public.reviews v on v.job_id = r.job_id and v.worker_id = r.user_id
  where r.user_id = auth.uid()
  order by r.created_at desc;
$$;
revoke all on function public.my_responses() from public, anon;
grant execute on function public.my_responses() to authenticated;

