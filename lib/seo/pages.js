// Light list of the search landing pages (slugs and link labels). Safe to import on the client.
// The page texts live in cs.js, uk.js and en.js and are used only on the server.
export const SITE = 'https://www.ukolhub.cz';
export const LANGS = ['cs', 'uk', 'en'];

// Ukrainian home page stays on "/", Czech renovation page stays on "/rekonstrukce" (already published addresses)
export const homePath = (lang) => (lang === 'uk' ? '/' : '/' + lang);
export const renoPath = (lang) => (lang === 'cs' ? '/rekonstrukce' : `/${lang}/rekonstrukce`);

// slug → job categories (see CATS in components/shared.jsx) whose listings are shown on the page
export const SERVICES = {
  remeslnik: [0, 1],
  'hodinovy-manzel': [1],
  uklid: [2],
  stehovani: [5],
  'stavebni-prace': [0],
  brigady: [0, 2, 3, 4, 5, 6],
};
// slug → city number in the database
export const CITY = { praha: 0, brno: 1, ostrava: 2, plzen: 3, liberec: 4 };
// Service + city pages exist only where there is original local text. Do not generate the full matrix:
// Google treats near-identical city pages as doorway spam.
export const COMBOS = [['remeslnik', 'praha'], ['hodinovy-manzel', 'praha'], ['uklid', 'praha'], ['stehovani', 'praha'], ['brigady', 'praha']];
export const hasCombo = (s, c) => COMBOS.some(([a, b]) => a === s && b === c);

export const LABELS = {
  cs: {
    services: 'Služby a práce', cities: 'Města',
    remeslnik: 'Řemeslníci', 'hodinovy-manzel': 'Hodinový manžel', uklid: 'Úklid', stehovani: 'Stěhování', 'stavebni-prace': 'Stavební práce', brigady: 'Brigády',
    praha: 'Praha', brno: 'Brno', ostrava: 'Ostrava', plzen: 'Plzeň', liberec: 'Liberec', rekonstrukce: 'Rekonstrukce na klíč',
  },
  uk: {
    services: 'Послуги та робота', cities: 'Міста',
    remeslnik: 'Майстри', 'hodinovy-manzel': 'Майстер на годину', uklid: 'Прибирання', stehovani: 'Переїзди', 'stavebni-prace': 'Будівельні роботи', brigady: 'Підробіток',
    praha: 'Прага', brno: 'Брно', ostrava: 'Острава', plzen: 'Пльзень', liberec: 'Ліберець', rekonstrukce: 'Ремонт під ключ',
  },
  en: {
    services: 'Services and jobs', cities: 'Cities',
    remeslnik: 'Tradespeople', 'hodinovy-manzel': 'Handyman', uklid: 'Cleaning', stehovani: 'Moving', 'stavebni-prace': 'Construction', brigady: 'Part-time jobs',
    praha: 'Prague', brno: 'Brno', ostrava: 'Ostrava', plzen: 'Plzeň', liberec: 'Liberec', rekonstrukce: 'Turnkey renovation',
  },
};

/** hreflang map for a page that exists in all three languages */
export const alternates = (lang, path) => ({
  canonical: path(lang),
  languages: { cs: path('cs'), uk: path('uk'), en: path('en'), 'x-default': path('cs') },
});
