import VacancyList from 'components/VacancyList';
import { Logo, LangLinks } from 'components/shared';
import { getVacancies } from 'lib/vacancies';
import { SITE, homePath } from 'lib/seo/pages';
import { VT } from 'lib/vacancyText';
import { MUTED, INK, LIME, ui } from 'lib/theme';

export const dynamicParams = false;
export const revalidate = 3600;
export const maxDuration = 60;
export const generateStaticParams = () => Object.keys(VT).map((lang) => ({ lang }));

const paths = Object.fromEntries(Object.keys(VT).map((l) => [l, `/${l}/vakance`]));

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { title, desc: description, og } = VT[lang];
  return {
    title, description,
    alternates: { canonical: paths[lang], languages: { ...paths, 'x-default': paths.cs } },
    openGraph: { type: 'website', siteName: 'ÚkolHub', title, description, url: SITE + paths[lang], locale: og, images: ['/og.png'] },
  };
}

export default async function Page({ params }) {
  const { lang } = await params;
  const t = VT[lang];
  const vacancies = await getVacancies();
  return (
    <main style={ui.page}>
      <div style={ui.wrap}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <Logo href={homePath(lang)} />
          <LangLinks lang={lang} paths={paths} />
        </div>
        <header style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 780 }}>
          <h1 style={{ ...ui.h, fontSize: 'clamp(30px, 5vw, 50px)', lineHeight: 1.12, letterSpacing: -1.5 }}>{t.h1}</h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: '#C9CDE0' }}>{t.intro}</p>
        </header>
        <VacancyList vacancies={vacancies} lang={lang} />
        <section style={{ ...ui.card, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ maxWidth: 620 }}><h2 style={{ ...ui.h, fontSize: 22 }}>{t.ctaT}</h2><p style={{ margin: '8px 0 0', color: '#C9CDE0' }}>{t.ctaS}</p></div>
          <a href={`${homePath(lang)}?auth=worker`} style={{ ...ui.btn, background: LIME, color: INK }}>{t.ctaB}</a>
        </section>
        <footer style={{ color: MUTED, fontSize: 13, lineHeight: 1.6 }}>
          {t.source} <a href="https://data.mpsv.cz/web/data/otevrena-data1" rel="noopener" style={{ color: MUTED }}>{t.sourceL}</a>, {t.legal}
        </footer>
      </div>
    </main>
  );
}
