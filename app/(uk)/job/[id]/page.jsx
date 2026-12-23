import JobView from 'components/JobView';
import { CITIES } from 'lib/theme';
import { fetchJobs } from 'lib/jobs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getJob(id) {
  if (!UUID.test(id)) return null;
  const [job] = await fetchJobs(`id=eq.${id}&select=id,user_id,title,category,description,city,work_date,budget,per,photos,status,created_at`, 300);
  return job || null;
}

// Title, description and photo for Google and for link previews in Facebook, Telegram, WhatsApp
export async function generateMetadata({ params }) {
  const { id } = await params;
  const j = await getJob(id);
  if (!j) return { title: 'ÚkolHub', robots: { index: false } };
  const place = j.city < 5 ? `, ${CITIES.cs[j.city]}` : '';
  const title = `${j.title}${place} — ${j.budget} Kč${j.per === 1 ? '/h' : ''} · ÚkolHub`;
  const description = String(j.description || '').slice(0, 160);
  return { title, description, alternates: { canonical: `/job/${id}` }, openGraph: { title, description, images: [j.photos?.[0] || '/og.png'], type: 'article', url: `/job/${id}` } };
}

export default async function Page({ params }) {
  const { id } = await params;
  // The listing text is sent in the HTML, so Google and link previews see it without running scripts
  return <JobView id={UUID.test(id) ? id : null} initial={await getJob(id)} />;
}
