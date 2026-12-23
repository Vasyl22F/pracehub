import { unstable_cache } from 'next/cache';
import { gunzipSync } from 'node:zlib';
import { selectVacancies } from './vacancySelect';

const URL_ = 'https://data.mpsv.cz/od/soubory/volna-mista/volna-mista.json.gz';

// The file has tens of thousands of ads, so only the selected few hundred are cached.
// A failed refresh throws, and Next.js keeps serving the previous list.
const load = unstable_cache(async () => {
  const r = await fetch(URL_, { cache: 'no-store', signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`MPSV open data: HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  const json = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf) : buf;
  return selectVacancies(JSON.parse(json.toString('utf8')).polozky);
}, ['vacancies-v1'], { revalidate: 43200 });

let pending; // one download at a time, although many pages ask during a build

/** Fresh Úřad práce vacancies open to non-EU workers in the site's cities. Empty when there is no cached list and the source is down. */
export async function getVacancies() {
  try { return await (pending ||= load().finally(() => { pending = null; })); } catch (e) { console.error('Vacancies:', e.message); return []; }
}

/** Smaller list for the home page: at most five ads per city and category, only the fields the cards need */
export async function homeVacancies() {
  const n = {};
  return (await getVacancies())
    .filter((v) => { const k = `${v.city}|${v.cat}`; n[k] = (n[k] || 0) + 1; return n[k] <= 5; })
    .map(({ id, title, titleCs, cat, city, from, to, per, date, url }) => ({ id, title, titleCs, cat, city, from, to, per, date, url }));
}
