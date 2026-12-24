import { unstable_cache } from 'next/cache';
import { gunzipSync } from 'node:zlib';
import { selectVacancies } from './vacancySelect';

const URL_ = 'https://data.mpsv.cz/od/soubory/volna-mista/volna-mista.json.gz';

async function download() {
  const r = await fetch(URL_, { cache: 'no-store', signal: AbortSignal.timeout(18000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  return JSON.parse((buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf) : buf).toString('utf8')).polozky;
}

// The source sometimes drops a connection, so one failure is not final
async function downloadWithRetry() {
  for (let n = 1; ; n++) {
    try { return await download(); } catch (e) {
      console.warn(`Vacancies: attempt ${n} failed:`, e.message, e.cause?.code || '');
      if (n === 3) throw e;
      await new Promise((done) => { setTimeout(done, n * 1000); });
    }
  }
}

// The file has tens of thousands of ads, so only the selected few hundred are cached
const load = unstable_cache(async () => selectVacancies(await downloadWithRetry()), ['vacancies-v2'], { revalidate: 43200 });

export const HIDDEN_TAG = 'hidden-vacancies';

/** Numbers of the vacancies that the admin removed from the site (supabase/vacancies.sql) */
async function hiddenIds() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return new Set();
  const r = await fetch(`${url}/rest/v1/hidden_vacancies?select=id&order=created_at.desc&limit=1000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate: 3600, tags: [HIDDEN_TAG] },
  });
  if (r.status === 404) return new Set(); // the table is not created yet
  if (!r.ok) throw new Error(`hidden vacancies: HTTP ${r.status}`);
  return new Set((await r.json()).map((x) => x.id));
}

let pending; // one download at a time, although many pages ask during a build

/** Fresh Úřad práce vacancies open to non-EU workers in the site's cities, without those the admin removed */
export async function getVacancies() {
  try {
    const [list, hidden] = await Promise.all([pending ||= load().finally(() => { pending = null; }), hiddenIds()]);
    return list.filter((v) => !hidden.has(v.id));
  } catch (e) {
    // A build must not fail because the source is down. On the running site the error is passed on:
    // Next.js then keeps the last good page instead of saving one without vacancies.
    if (process.env.NEXT_PHASE === 'phase-production-build') return [];
    throw e;
  }
}

/** Smaller list for the home page: at most five ads per city and category, only the fields the cards need */
export async function homeVacancies() {
  const n = {};
  return (await getVacancies())
    .filter((v) => { const k = `${v.city}|${v.cat}`; n[k] = (n[k] || 0) + 1; return n[k] <= 5; })
    .map(({ id, title, original, cat, city, from, to, per, date, url }) => ({ id, title, original, cat, city, from, to, per, date, url }));
}
