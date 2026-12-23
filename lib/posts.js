import { CITIES, fmt } from './theme';
import { SITE, CITY } from './seo/pages';

const SLUGS = Object.keys(CITY);
const plural = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'вакансія' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'вакансії' : 'вакансій');

export const pay = (v) => {
  if (!v.from && !v.to) return '';
  const sum = v.from && v.to && v.to > v.from ? `${fmt(v.from)}–${fmt(v.to)}` : `від ${fmt(v.from || v.to)}`;
  return `${sum} Kč/${v.per === 'h' ? 'год' : 'міс'}`;
};

/** Ready text for a group: up to five vacancies in one city with different job titles and a link that shows its source */
export function buildPost(vacancies, city, source) {
  const inCity = vacancies.filter((v) => v.city === city);
  const seen = new Set();
  const top = inCity.filter((v) => !v.partTime && pay(v) && !seen.has(v.title) && seen.add(v.title)).slice(0, 5);
  if (!top.length) return '';
  return [
    `Свіжі вакансії: ${CITIES.uk[city]}`,
    '',
    ...top.map((v) => `• ${v.title}, ${pay(v)}`),
    '',
    `Усього на сайті ${inCity.length} ${plural(inCity.length)} у цьому місті. Роботодавці погодилися брати людей не з ЄС. Дані чеського Úřad práce, перегляд безкоштовний:`,
    `${SITE}/uk/vakance?city=${SLUGS[city]}&utm_source=${source}`,
  ].join('\n');
}
