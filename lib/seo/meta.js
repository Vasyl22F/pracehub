import { SITE, alternates, homePath, renoPath } from './pages';

const LOCALE = { cs: 'cs_CZ', uk: 'uk_UA', en: 'en_US' };
const brand = (title) => (title.length > 50 ? title : `${title} | ÚkolHub`);

export function pageMeta(lang, path, { title, desc, image = '/og.png' }) {
  return {
    title: brand(title),
    description: desc,
    alternates: alternates(lang, path),
    openGraph: { type: 'website', siteName: 'ÚkolHub', title, description: desc, url: path(lang), locale: LOCALE[lang], images: [image] },
    twitter: { card: 'summary_large_image' },
  };
}

const HOME = {
  uk: { title: 'Робота в Чехії та майстри без посередників', desc: 'Робота й підробіток у Чехії та майстри поруч: ремонт, прибирання, переїзди, склад, доставка. Безкоштовно, українською, без комісії.' },
  cs: { title: 'Řemeslníci, služby a brigády v Česku', desc: 'Hledáte řemeslníka, úklid, stěhování nebo brigádu? Zadejte úkol zdarma nebo najděte práci poblíž. Bez prostředníků a bez provize.' },
  en: { title: 'Tradespeople, services and jobs in Czechia', desc: 'Find a handyman, cleaner or movers in Czechia, or pick up part-time work nearby. Free to use, in English, with no commission.' },
};
export const homeMeta = (lang) => pageMeta(lang, homePath, HOME[lang]);

const RENO = {
  uk: { title: 'Ремонт квартир під ключ у Чехії', desc: 'Ремонт квартир, ванних і кухонь під ключ: демонтаж, електрика, сантехніка, плитка, підлоги, матеріал і вивіз сміття. Отримайте кошторис.' },
  cs: { title: 'Rekonstrukce bytů a koupelen na klíč', desc: 'Rekonstrukce bytů, koupelen a kuchyní na klíč: bourání, elektro, voda, obklady, podlahy, dovoz materiálu a odvoz suti. Získejte rozpočet.' },
  en: { title: 'Turnkey flat renovation in Czechia', desc: 'Turnkey renovation of flats, bathrooms and kitchens: demolition, electrics, plumbing, tiling, floors, materials and waste. Get a quote.' },
};
export const renoMeta = (lang) => pageMeta(lang, renoPath, { ...RENO[lang], image: '/reno/bath-after.jpg' });

/** Safe JSON for a <script type="application/ld+json"> tag */
export const jsonLd = (data) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

export const siteLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': SITE + '/#org', name: 'ÚkolHub', url: SITE + '/', logo: SITE + '/logo.png', email: 'pracehub@gmail.com', telephone: '+420777860189' },
    { '@type': 'WebSite', '@id': SITE + '/#site', name: 'ÚkolHub', alternateName: ['UkolHub', 'ukolhub.cz'], url: SITE + '/', inLanguage: ['cs', 'uk', 'en'], publisher: { '@id': SITE + '/#org' } },
  ],
};

export const crumbsLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});
