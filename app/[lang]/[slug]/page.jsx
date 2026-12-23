import Landing from 'components/Landing';
import { content } from 'lib/seo/content';
import { pageMeta } from 'lib/seo/meta';
import { LANGS, SERVICES, CITY } from 'lib/seo/pages';

export const dynamicParams = false;
export const revalidate = 3600;
export const generateStaticParams = () => LANGS.flatMap((lang) => [...Object.keys(SERVICES), ...Object.keys(CITY)].map((slug) => ({ lang, slug })));

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  return pageMeta(lang, (l) => `/${l}/${slug}`, content(lang, slug));
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  return <Landing lang={lang} service={slug in SERVICES ? slug : null} city={slug in CITY ? slug : null} />;
}
