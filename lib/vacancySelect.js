// Picks the vacancies shown on the site from the full MPSV open data file.

// Municipality code (RÚIAN) → city number in the site's lists
const TOWNS = { 554782: 0, 582786: 1, 554821: 2, 554791: 3, 563889: 4 };

// Site categories 0–7 plus three that only vacancies have
export const VACANCY_CATS = { 0: 'Будівництво', 1: 'Ремонт і механіка', 2: 'Прибирання', 3: 'Склад', 4: 'Водії та доставка', 6: 'Догляд', 8: 'Кухня та ресторани', 9: 'Виробництво', 10: 'Магазини та послуги' };

// CZ-ISCO prefix → [Ukrainian job title, category]. The longest matching prefix wins.
// Titles are written by hand, so nothing on the site is machine-translated. Codes missing here are not shown.
const JOBS = {
  512: ['Кухар', 8], 51203: ['Помічник кухаря', 8], 5131: ['Офіціант', 8], 513: ['Офіціант або бармен', 8], 5132: ['Бармен', 8], 51322: ['Бариста', 8],
  5246: ['Працівник фастфуду', 8], 941: ['Працівник кухні', 8], 9411: ['Приготування фастфуду', 8], 9412: ['Помічник на кухні', 8],
  5141: ['Перукар', 10], 51421: ['Косметолог', 10], 51422: ['Майстер манікюру й педикюру', 10], 5223: ['Продавець', 10], 52303: ['Касир', 10], 5245: ['Працівник автозаправки', 10],
  5414: ['Охоронець', 10], 54141: ['Вахтер', 10], 93333: ['Помічник у магазині', 10], 93340: ['Викладка товару', 10],
  5152: ['Господарка (економка)', 2], 5153: ['Доглядач будинку', 1], 911: ['Прибиральник', 2], 9112: ['Прибиральник', 2], 91123: ['Покоївка', 2], 96131: ['Прибирання вулиць', 2], 9121: ['Прання та прасування', 2], 8157: ['Працівник пральні', 2],
  5321: ['Доглядальник', 6], 53295: ['Санітар', 6],
  6113: ['Садівник', 1], 9214: ['Помічник садівника', 1],
  711: ['Будівельник', 0], 7112: ['Муляр', 0], 71124: ['Монтажник гіпсокартону', 0], 7114: ['Бетоняр', 0], 71192: ['Демонтажник', 0], 71193: ['Монтажник риштувань', 0], 71194: ['Будівельний монтажник', 0],
  7122: ['Плиточник, укладальник підлоги', 0], 71221: ['Укладальник підлоги', 0], 7123: ['Штукатур', 0], 7126: ['Сантехнік, монтажник', 0], 71270: ['Монтажник кондиціонерів', 0], 7131: ['Маляр', 0],
  7411: ['Електрик', 0], 931: ['Різноробочий на будівництві', 0], 9313: ['Різноробочий на будівництві', 0], 93122: ['Земляні роботи', 0], 8342: ['Машиніст будівельної техніки', 0], 8343: ['Кранівник', 0],
  7212: ['Зварник', 9], 7214: ['Монтажник металоконструкцій', 9], 72222: ['Слюсар', 1], 72223: ['Слюсар з обслуговування', 1], 72237: ['Оператор верстата з ЧПК', 9], 7223: ['Верстатник', 9], 7224: ['Шліфувальник металу', 9],
  7231: ['Автомеханік', 1], 7233: ['Механік обладнання', 1], 7412: ['Електромеханік', 1], 9122: ['Мийник авто', 10], 9622: ['Різноробочий з обслуговування будинків', 1],
  7512: ['Пекар', 9], 75122: ['Кондитер', 9], 7522: ['Столяр', 9], 7533: ['Швачка', 9], 7543: ['Контролер якості', 9],
  81: ['Оператор виробництва', 9], 8183: ['Оператор пакувальної лінії', 9], 82: ['Складальник на виробництві', 9], 932: ['Робітник на виробництві', 9], 9321: ['Пакувальник', 9],
  8322: ['Водій', 4], 83222: ['Таксист', 4], 8331: ['Водій автобуса', 4], 8332: ['Водій вантажівки', 4], 83322: ['Водій тягача', 4], 9621: ["Кур'єр", 4],
  8344: ['Комірник', 3], 83441: ['Водій навантажувача', 3], 933: ['Помічник на складі', 3], 9333: ['Помічник на складі', 3], 93331: ['Помічник на складі', 3],
};

function job(isco) {
  for (let n = isco.length; n > 1; n--) if (JOBS[isco.slice(0, n)]) return JOBS[isco.slice(0, n)];
  return null;
}

const code = (ref) => ref?.id?.split('/')[1] || '';
const DAY = 864e5;
const PER_CITY = 150, PER_JOB = 15;
// The name of a sole trader is personal data, so only names of companies are shown
const COMPANY = /(^|[\s,])(s\.\s?r\.\s?o|spol\.|a\.\s?s\.|k\.\s?s\.|v\.\s?o\.\s?s|o\.\s?p\.\s?s|z\.\s?[súu]\.|p\.\s?o\.|SE$)|příspěvková|organizační složka|družstvo|nemocnice|akciová/i;
// Employers often type in capitals
const calm = (s) => (s === s.toUpperCase() ? s[0] + s.slice(1).toLowerCase() : s);

function towns(v) {
  const w = v.mistoVykonuPrace || {};
  return [w.obec, ...(w.pracoviste || []).map((p) => p.adresa?.obec)].map(code).filter(Boolean);
}

/** Wage in crowns, or nulls when the number does not fit its unit (some employers mix up hours and months) */
function wage(v) {
  const per = code(v.typMzdy) === 'hod' ? 'h' : 'm';
  const [min, max] = per === 'h' ? [100, 1500] : [5000, 200000];
  const ok = (n) => (n >= min && n <= max ? Math.round(n) : null);
  return { per, from: ok(v.mesicniMzdaOd), to: ok(v.mesicniMzdaDo) };
}

export function selectVacancies(items, now = Date.now()) {
  const perCity = {}, perJob = {}, seen = new Set(), out = [];
  const fresh = items
    .filter((v) => v.cizinecMimoEu && !v.souhlasAgenturyUzivatel && code(v.zverejnovat) === 'ano'
      && now - Date.parse(v.datumZmeny) < 30 * DAY && (!v.expirace || Date.parse(v.expirace) + DAY > now))
    .sort((a, b) => Date.parse(b.datumZmeny) - Date.parse(a.datumZmeny));

  for (const v of fresh) {
    const town = towns(v).find((t) => t in TOWNS);
    const j = town && job(code(v.profeseCzIsco));
    if (!j) continue;
    const city = TOWNS[town], [title, cat] = j;
    const employer = v.zamestnavatel?.nazev || '';
    // One ad per employer and job title, and no single job fills the whole list
    const same = `${city}|${title}|${v.zamestnavatel?.ico || employer || v.portalId}`, kind = `${city}|${title}`;
    if (seen.has(same) || (perCity[city] || 0) >= PER_CITY || (perJob[kind] || 0) >= PER_JOB) continue;
    seen.add(same);
    perCity[city] = (perCity[city] || 0) + 1;
    perJob[kind] = (perJob[kind] || 0) + 1;
    out.push({
      id: v.portalId, title, titleCs: calm(v.pozadovanaProfese.cs.trim()).slice(0, 90), cat, city,
      employer: COMPANY.test(employer) ? employer : '',
      ...wage(v),
      partTime: !(v.pracovnePravniVztahy || []).some((r) => code(r) === 'plny'),
      date: v.datumZmeny,
      url: `https://mpsv.gov.cz/up-cz/volna-mista-v-cr#/volna-mista-detail/${v.portalId}`,
    });
  }
  return out;
}
