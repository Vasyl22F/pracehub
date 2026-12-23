import cs from './cs';
import uk from './uk';
import en from './en';

const ALL = { cs, uk, en };

export const uiText = (lang) => ALL[lang].ui;

/** Text of a landing page: a service, a city, or a service in a city */
export function content(lang, slug, city) {
  const c = ALL[lang];
  return city ? c.combos[`${slug}/${city}`] : c.services[slug] || c.cities[slug];
}
