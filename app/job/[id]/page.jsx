import JobView from '../../../components/JobView';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Title, description and photo for Google and for link previews in Facebook, Telegram, WhatsApp
export async function generateMetadata({ params }) {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!UUID.test(id) || !url || !key) return { title: 'ÚkolHub', robots: { index: false } };
  try {
    const r = await fetch(`${url}/rest/v1/jobs?id=eq.${id}&status=eq.active&select=title,description,photos,budget,per`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate: 300 } });
    const [j] = r.ok ? await r.json() : [];
    if (!j) return { title: 'ÚkolHub', robots: { index: false } };
    const title = `${j.title} — ${j.budget} Kč${j.per === 1 ? '/h' : ''} · ÚkolHub`;
    const description = String(j.description || '').slice(0, 160);
    return { title, description, alternates: { canonical: `/job/${id}` }, openGraph: { title, description, images: j.photos && j.photos[0] ? [j.photos[0]] : [], type: 'article', url: `/job/${id}` } };
  } catch {
    return { title: 'ÚkolHub', robots: { index: false } };
  }
}

export default async function Page({ params }) {
  const { id } = await params;
  return <JobView id={UUID.test(id) ? id : null} />;
}
