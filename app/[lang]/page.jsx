import Home from 'components/Home';
import { homeVacancies } from 'lib/vacancies';
import { homeMeta } from 'lib/seo/meta';

export const dynamicParams = false;
export const revalidate = 3600;
export const maxDuration = 60;
// The Ukrainian home page lives on "/"
export const generateStaticParams = () => [{ lang: 'cs' }, { lang: 'en' }];

export async function generateMetadata({ params }) {
  return homeMeta((await params).lang);
}

export default async function Page({ params }) {
  return <Home initialLang={(await params).lang} vacancies={await homeVacancies()} />;
}
