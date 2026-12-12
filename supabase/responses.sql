-- ÚkolHub: responses to listings ("Відгукнутися").
-- Run once in Supabase → SQL Editor → New query → Run (after admin.sql).
-- Replace PASTE_NOTIFY_SECRET_HERE with the same secret as in admin.sql / Vercel NOTIFY_SECRET.

-- 1. Who responded to which listing
create table if not exists public.job_responses (
  id bigint generated always as identity primary key,
  job_id uuid not null references public.jobs on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  message text check (char_length(message) <= 500),
  created_at timestamptz not null default now(),
  unique (job_id, user_id)
);
create index if not exists job_responses_job_idx on public.job_responses (job_id);
alter table public.job_responses enable row level security;
drop policy if exists "responses read" on public.job_responses;
-- the responder, the listing owner and the admin can see a response
create policy "responses read" on public.job_responses for select to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid())
  or public.is_admin()
);
drop policy if exists "responses admin delete" on public.job_responses;
create policy "responses admin delete" on public.job_responses for delete to authenticated using (public.is_admin());
grant select, delete on public.job_responses to authenticated;
-- No direct inserts: responses are created only through respond_to_job() below.

-- 2. Respond to a listing and get its contacts. Only for signed-in users, only for active listings.
create or replace function public.respond_to_job(p_job uuid, p_message text default null)
returns table (address text, phone text, email text)
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  owner uuid;
  st text;
begin
  if uid is null then raise exception 'auth required'; end if;
  select j.user_id, j.status into owner, st from public.jobs j where j.id = p_job;
  if owner is null or (st <> 'active' and owner <> uid and not public.is_admin()) then raise exception 'not found'; end if;
  if owner <> uid then
    insert into public.job_responses (job_id, user_id, message)
    values (p_job, uid, left(nullif(trim(p_message), ''), 500))
    on conflict (job_id, user_id) do nothing;
  end if;
  return query select p.address, p.phone, p.email from public.job_private p where p.job_id = p_job;
end $$;
revoke all on function public.respond_to_job(uuid, text) from public, anon;
grant execute on function public.respond_to_job(uuid, text) to authenticated;

-- 3. E-mail the listing owner about every new response (sent by the site through Resend)
create or replace function public.notify_response() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  j_title text; to_email text; r_name text; r_phone text; r_role text; r_email text;
begin
  select title into j_title from public.jobs where id = new.job_id;
  select email into to_email from public.job_private where job_id = new.job_id;
  select name, phone, role into r_name, r_phone, r_role from public.profiles where id = new.user_id;
  select email into r_email from auth.users where id = new.user_id;
  if to_email is null then return new; end if;
  perform net.http_post(
    url := 'https://www.ukolhub.cz/api/notify',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'x-notify-secret', 'PASTE_NOTIFY_SECRET_HERE'),   -- <<< CHANGE
    body := jsonb_build_object('table', 'job_responses', 'record', jsonb_build_object(
      'job_id', new.job_id, 'job_title', j_title, 'to', to_email,
      'name', r_name, 'phone', r_phone, 'email', r_email, 'role', r_role, 'message', new.message))
  );
  return new;
end $$;
drop trigger if exists responses_notify on public.job_responses;
create trigger responses_notify after insert on public.job_responses for each row execute function public.notify_response();

-- 4. The listing owner (and the admin) can see who responded, with their contacts
create or replace function public.job_responders(p_job uuid)
returns table (name text, phone text, email text, role text, message text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.jobs j where j.id = p_job and (j.user_id = auth.uid() or public.is_admin())) then
    return;
  end if;
  return query
    select p.name, p.phone, u.email::text, p.role, r.message, r.created_at
    from public.job_responses r
    left join public.profiles p on p.id = r.user_id
    left join auth.users u on u.id = r.user_id
    where r.job_id = p_job
    order by r.created_at desc;
end $$;
revoke all on function public.job_responders(uuid) from public, anon;
grant execute on function public.job_responders(uuid) to authenticated;
