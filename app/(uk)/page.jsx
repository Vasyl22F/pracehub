import Home from 'components/Home';
import { homeVacancies } from 'lib/vacancies';
import { homeMeta, jsonLd, siteLd } from 'lib/seo/meta';

export const metadata = homeMeta('uk');

export const revalidate = 3600;
export const maxDuration = 60;

export default async function Page() {
  const vacancies = await homeVacancies();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteLd)} />
      <Home vacancies={vacancies} />
    </>
  );
}
