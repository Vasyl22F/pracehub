import Landing from 'components/Landing';
import { content } from 'lib/seo/content';
import { pageMeta } from 'lib/seo/meta';
import { LANGS, COMBOS } from 'lib/seo/pages';

export const dynamicParams = false;
export const revalidate = 3600;
export const generateStaticParams = () => LANGS.flatMap((lang) => COMBOS.map(([slug, city]) => ({ lang, slug, city })));

export async function generateMetadata({ params }) {
  const { lang, slug, city } = await params;
  return pageMeta(lang, (l) => `/${l}/${slug}/${city}`, content(lang, slug, city));
}

export default async function Page({ params }) {
  const { lang, slug, city } = await params;
  return <Landing lang={lang} service={slug} city={city} />;
}
