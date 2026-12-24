import { revalidateTag } from 'next/cache';
import { getVacancies, HIDDEN_TAG } from 'lib/vacancies';

// Not cached itself, so the daily cron (vercel.json) refreshes the stored list before the morning
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Used by the admin panel. Public open data only.
export async function GET() {
  return Response.json(await getVacancies());
}

// Removes a vacancy from the site ({ id, title }) or brings it back (DELETE ?id=).
// The request goes to the database with the caller's own token, and the database rules let only an admin change the list.
async function change(req, query, init) {
  const token = /^Bearer (\S+)$/.exec(req.headers.get('authorization') || '')?.[1];
  if (!token) return new Response('forbidden', { status: 403 });
  const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/hidden_vacancies${query}`, {
    ...init,
    cache: 'no-store',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers },
  });
  if (r.status === 401 || r.status === 403) return new Response('forbidden', { status: 403 });
  if (!r.ok) return new Response('database error', { status: 502 });
  revalidateTag(HIDDEN_TAG, { expire: 0 });
  return Response.json({ ok: true });
}

const validId = (id) => Number.isSafeInteger(id) && id > 0;

export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!validId(body?.id)) return new Response('bad request', { status: 400 });
  return change(req, '', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({ id: body.id, title: String(body.title || '').slice(0, 200) }),
  });
}

export async function DELETE(req) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!validId(id)) return new Response('bad request', { status: 400 });
  return change(req, `?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
}
