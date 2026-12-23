import Home from 'components/Home';
import { homeMeta, jsonLd, siteLd } from 'lib/seo/meta';

export const metadata = homeMeta('uk');

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteLd)} />
      <Home />
    </>
  );
}
