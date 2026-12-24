import { CITIES, fmt } from './theme';
import { SITE, CITY } from './seo/pages';
import { VT } from './vacancyText';

const SLUGS = Object.keys(CITY);

export const pay = (v, lang) => {
  if (!v.from && !v.to) return '';
  const t = VT[lang];
  const sum = v.from && v.to && v.to > v.from ? `${fmt(v.from)}–${fmt(v.to)}` : `${t.from} ${fmt(v.from || v.to)}`;
  return `${sum} Kč/${v.per === 'h' ? t.hour : t.month}`;
};

/** Ready text for a group: up to five vacancies in one city with different job titles and a link that shows its source */
export function buildPost(vacancies, city, source, lang) {
  const t = VT[lang], inCity = vacancies.filter((v) => v.city === city);
  const seen = new Set();
  const top = inCity.filter((v) => !v.partTime && pay(v, lang) && !seen.has(v.title[lang]) && seen.add(v.title[lang])).slice(0, 5);
  if (!top.length) return '';
  return [
    `${t.postT}: ${CITIES[lang][city]}`,
    '',
    ...top.map((v) => `• ${v.title[lang]}, ${pay(v, lang)}`),
    '',
    t.postS(inCity.length),
    `${SITE}/${lang}/vakance?city=${SLUGS[city]}&utm_source=${source}`,
  ].join('\n');
}
