// Public listings for server components, read over the Supabase REST API with the anon key
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function fetchJobs(query, revalidate) {
  if (!url || !key) return [];
  try {
    const r = await fetch(`${url}/rest/v1/jobs?status=eq.active&${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate } });
    return r.ok ? await r.json() : [];
  } catch {
    return [];
  }
}
