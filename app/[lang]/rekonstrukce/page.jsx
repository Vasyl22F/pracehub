import RenoView from 'components/RenoView';
import { renoMeta } from 'lib/seo/meta';

export const dynamicParams = false;
// The Czech version lives on "/rekonstrukce"
export const generateStaticParams = () => [{ lang: 'uk' }, { lang: 'en' }];

export async function generateMetadata({ params }) {
  return renoMeta((await params).lang);
}

export default async function RenovationPage({ params }) {
  return <RenoView lang={(await params).lang} />;
}
