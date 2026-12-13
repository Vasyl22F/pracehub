const SITE = 'https://www.ukolhub.cz';

export const revalidate = 3600;

export default async function sitemap() {
  const pages = [
    { url: SITE + '/', lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: SITE + '/rekonstrukce', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
  ];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return pages;
  try {
    const res = await fetch(`${url}/rest/v1/jobs?status=eq.active&select=id,created_at&order=created_at.desc&limit=5000`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return pages;
    const jobs = await res.json();
    for (const j of jobs) {
      pages.push({ url: `${SITE}/job/${j.id}`, lastModified: new Date(j.created_at), changeFrequency: 'weekly', priority: 0.7 });
    }
  } catch {}
  return pages;
}
