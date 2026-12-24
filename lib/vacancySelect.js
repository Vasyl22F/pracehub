// Picks the vacancies shown on the site from the full MPSV open data file.

// Municipality code (RÚIAN) → city number in the site's lists
const TOWNS = { 554782: 0, 582786: 1, 554821: 2, 554791: 3, 563889: 4 };

// CZ-ISCO prefix → [Ukrainian job title, Czech job title, category]. The longest matching prefix wins.
// Titles are written by hand, so nothing on the site is machine-translated. Codes missing here are not shown.
const JOBS = {
  512: ['Кухар', 'Kuchař/ka', 8], 51203: ['Помічник кухаря', 'Pomocný/á kuchař/ka', 8], 5131: ['Офіціант', 'Číšník/servírka', 8], 513: ['Офіціант або бармен', 'Číšník/servírka, barman/ka', 8], 5132: ['Бармен', 'Barman/ka', 8], 51322: ['Бариста', 'Barista/ka', 8],
  5246: ['Працівник фастфуду', 'Obsluha rychlého občerstvení', 8], 941: ['Працівник кухні', 'Pracovník/ce v kuchyni', 8], 9411: ['Приготування фастфуду', 'Příprava rychlého občerstvení', 8], 9412: ['Помічник на кухні', 'Pomocná síla v kuchyni', 8],
  5141: ['Перукар', 'Kadeřník/ce', 10], 51421: ['Косметолог', 'Kosmetička/kosmetik', 10], 51422: ['Майстер манікюру й педикюру', 'Manikúra a pedikúra', 10], 5223: ['Продавець', 'Prodavač/ka', 10], 52303: ['Касир', 'Pokladní', 10], 5245: ['Працівник автозаправки', 'Obsluha čerpací stanice', 10],
  5414: ['Охоронець', 'Pracovník/ce ostrahy', 10], 54141: ['Вахтер', 'Vrátný/á', 10], 93333: ['Помічник у магазині', 'Pomocná síla v obchodě', 10], 93340: ['Викладка товару', 'Doplňování zboží', 10],
  5152: ['Господарка (економка)', 'Hospodyně', 2], 5153: ['Доглядач будинку', 'Správce objektu', 1], 911: ['Прибиральник', 'Uklízeč/ka', 2], 9112: ['Прибиральник', 'Uklízeč/ka', 2], 91123: ['Покоївка', 'Pokojská/ý', 2], 96131: ['Прибирання вулиць', 'Úklid veřejných prostranství', 2], 9121: ['Прання та прасування', 'Praní a žehlení', 2], 8157: ['Працівник пральні', 'Pracovník/ce prádelny', 2],
  5321: ['Доглядальник', 'Pečovatel/ka', 6], 53295: ['Санітар', 'Sanitář/ka', 6],
  6113: ['Садівник', 'Zahradník/ce', 1], 9214: ['Помічник садівника', 'Pomocná síla v zahradnictví', 1],
  711: ['Будівельник', 'Stavební dělník/ce', 0], 7112: ['Муляр', 'Zedník/ce', 0], 71124: ['Монтажник гіпсокартону', 'Montér/ka sádrokartonu', 0], 7114: ['Бетоняр', 'Betonář/ka', 0], 71192: ['Демонтажник', 'Demoliční práce', 0], 71193: ['Монтажник риштувань', 'Lešenář/ka', 0], 71194: ['Будівельний монтажник', 'Stavební montér/ka', 0],
  7122: ['Плиточник, укладальник підлоги', 'Obkladač/ka, podlahář/ka', 0], 71221: ['Укладальник підлоги', 'Podlahář/ka', 0], 7123: ['Штукатур', 'Štukatér/ka, omítkář/ka', 0], 7126: ['Сантехнік, монтажник', 'Instalatér/ka, topenář/ka', 0], 71270: ['Монтажник кондиціонерів', 'Montér/ka klimatizací', 0], 7131: ['Маляр', 'Malíř/ka', 0],
  7411: ['Електрик', 'Elektrikář/ka', 0], 931: ['Різноробочий на будівництві', 'Pomocné práce na stavbě', 0], 9313: ['Різноробочий на будівництві', 'Pomocné práce na stavbě', 0], 93122: ['Земляні роботи', 'Výkopové práce', 0], 8342: ['Машиніст будівельної техніки', 'Strojník/ce stavebních strojů', 0], 8343: ['Кранівник', 'Jeřábník/ce', 0],
  7212: ['Зварник', 'Svářeč/ka', 9], 7214: ['Монтажник металоконструкцій', 'Montér/ka ocelových konstrukcí', 9], 72222: ['Слюсар', 'Zámečník/ce', 1], 72223: ['Слюсар з обслуговування', 'Provozní zámečník/ce', 1], 72237: ['Оператор верстата з ЧПК', 'Operátor/ka CNC', 9], 7223: ['Верстатник', 'Obráběč/ka kovů', 9], 7224: ['Шліфувальник металу', 'Brusič/ka kovů', 9],
  7231: ['Автомеханік', 'Automechanik/čka', 1], 7233: ['Механік обладнання', 'Mechanik/čka strojů', 1], 7412: ['Електромеханік', 'Elektromechanik/čka', 1], 9122: ['Мийник авто', 'Mytí vozidel', 10], 9622: ['Різноробочий з обслуговування будинків', 'Pomocná síla v údržbě budov', 1],
  7512: ['Пекар', 'Pekař/ka', 9], 75122: ['Кондитер', 'Cukrář/ka', 9], 7522: ['Столяр', 'Truhlář/ka', 9], 7533: ['Швачка', 'Švadlena/krejčí', 9], 7543: ['Контролер якості', 'Kontrolor/ka kvality', 9],
  81: ['Оператор виробництва', 'Operátor/ka výroby', 9], 8183: ['Оператор пакувальної лінії', 'Operátor/ka balicí linky', 9], 82: ['Складальник на виробництві', 'Montážní dělník/ce', 9], 932: ['Робітник на виробництві', 'Dělník/ce ve výrobě', 9], 9321: ['Пакувальник', 'Balič/ka', 9],
  8322: ['Водій', 'Řidič/ka', 4], 83222: ['Таксист', 'Taxikář/ka', 4], 8331: ['Водій автобуса', 'Řidič/ka autobusu', 4], 8332: ['Водій вантажівки', 'Řidič/ka nákladního auta', 4], 83322: ['Водій тягача', 'Řidič/ka tahače', 4], 9621: ["Кур'єр", 'Kurýr/ka', 4],
  8344: ['Комірник', 'Skladník/ce', 3], 83441: ['Водій навантажувача', 'Řidič/ka vysokozdvižného vozíku', 3], 933: ['Помічник на складі', 'Pomocná síla ve skladu', 3], 9333: ['Помічник на складі', 'Pomocná síla ve skladu', 3], 93331: ['Помічник на складі', 'Pomocná síla ve skladu', 3],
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
    const city = TOWNS[town], [uk, cs, cat] = j;
    const employer = v.zamestnavatel?.nazev || '';
    // One ad per employer and job title, and no single job fills the whole list
    const same = `${city}|${uk}|${v.zamestnavatel?.ico || employer || v.portalId}`, kind = `${city}|${uk}`;
    if (seen.has(same) || (perCity[city] || 0) >= PER_CITY || (perJob[kind] || 0) >= PER_JOB) continue;
    seen.add(same);
    perCity[city] = (perCity[city] || 0) + 1;
    perJob[kind] = (perJob[kind] || 0) + 1;
    out.push({
      id: v.portalId, title: { uk, cs }, original: calm(v.pozadovanaProfese.cs.trim()).slice(0, 90), cat, city,
      employer: COMPANY.test(employer) ? employer : '',
      ...wage(v),
      partTime: !(v.pracovnePravniVztahy || []).some((r) => code(r) === 'plny'),
      date: v.datumZmeny,
      url: `https://mpsv.gov.cz/up-cz/volna-mista-v-cr#/volna-mista-detail/${v.portalId}`,
    });
  }
  return out;
}
