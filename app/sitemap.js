import { SITE, LANGS, SERVICES, CITY, COMBOS, homePath, renoPath } from 'lib/seo/pages';
import { fetchJobs } from 'lib/jobs';
import { VT } from 'lib/vacancyText';

export const revalidate = 3600;

export default async function sitemap() {
  const paths = [
    homePath,
    renoPath,
    ...[...Object.keys(SERVICES), ...Object.keys(CITY), ...COMBOS.map((c) => c.join('/'))].map((slug) => (lang) => `/${lang}/${slug}`),
  ];
  const pages = paths.flatMap((path) => LANGS.map((lang) => ({ url: SITE + path(lang) })));
  const jobs = await fetchJobs('select=id,created_at&order=created_at.desc&limit=5000', 3600);
  return [...pages, ...Object.keys(VT).map((lang) => ({ url: `${SITE}/${lang}/vakance` })), ...jobs.map((j) => ({ url: `${SITE}/job/${j.id}`, lastModified: new Date(j.created_at) }))];
}
