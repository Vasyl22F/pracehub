// Words around Úřad práce vacancies. A language listed here has the vacancy page, the home page feed and group posts.
const one = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c);

export const VT = {
  uk: {
    locale: 'uk-UA', og: 'uk_UA', from: 'від', hour: 'год', month: 'міс',
    // Site categories 0–7 plus three that only vacancies have
    cats: { 0: 'Будівництво', 1: 'Ремонт і механіка', 2: 'Прибирання', 3: 'Склад', 4: 'Водії та доставка', 6: 'Догляд', 8: 'Кухня та ресторани', 9: 'Виробництво', 10: 'Магазини та послуги' },
    noPay: 'Зарплату не вказано', partTime: 'неповний день', updated: 'Оновлено', original: 'Відкрити оригінал', open: 'Відкрити', all: 'Усі вакансії', fresh: 'Свіжі вакансії Úřad práce',
    note: 'Оголошення з позначкою Úřad práce узято з відкритих даних чеської служби зайнятості. Вони відкриваються на її сайті.',
    city: 'Місто', anyCity: 'Усі міста', work: 'Робота', anyWork: 'Будь-яка', found: 'Знайдено', more: 'Показати ще',
    nothing: 'За цими умовами вакансій зараз немає. Спробуйте інше місто чи роботу.',
    title: 'Вакансії в Чехії для українців: свіжі дані Úřad práce',
    desc: 'Свіжі вакансії чеського Úřad práce українською: Прага, Брно, Острава, Пльзень, Ліберець. Зарплата, місто й посилання на оригінал.',
    h1: 'Вакансії в Чехії українською',
    intro: 'Це оголошення з відкритих даних чеського Úřad práce, які роботодавці позначили як доступні для людей не з ЄС. Відгукуєтеся напряму роботодавцю на офіційному сайті.',
    ctaT: 'Шукаєте підробіток?', ctaS: 'Зареєструйтеся як майстер і відгукуйтеся на завдання від людей поруч. Без комісії.', ctaB: 'Зареєструватися',
    source: 'Джерело:', sourceL: 'відкриті дані MPSV',
    legal: 'оновлюємо щодня. Назви професій перекладено, чеська назва вказана поруч. ÚkolHub не є роботодавцем чи агентством праці. Перед відгуком перевірте умови в оригіналі.',
    postT: 'Свіжі вакансії',
    postS: (n) => `Усього на сайті ${n} ${one(n, 'вакансія', 'вакансії', 'вакансій')} у цьому місті. Роботодавці погодилися брати людей не з ЄС. Дані чеського Úřad práce, перегляд безкоштовний:`,
  },
  cs: {
    locale: 'cs-CZ', og: 'cs_CZ', from: 'od', hour: 'hod', month: 'měs',
    cats: { 0: 'Stavebnictví', 1: 'Opravy a údržba', 2: 'Úklid', 3: 'Sklad', 4: 'Řidiči a doručování', 6: 'Péče', 8: 'Kuchyně a restaurace', 9: 'Výroba', 10: 'Obchod a služby' },
    noPay: 'Mzda neuvedena', partTime: 'zkrácený úvazek', updated: 'Aktualizováno', original: 'Otevřít originál', open: 'Otevřít', all: 'Všechna volná místa', fresh: 'Nová volná místa z Úřadu práce',
    note: 'Inzeráty s označením Úřad práce pocházejí z otevřených dat Úřadu práce ČR. Otevřou se na jeho webu.',
    city: 'Město', anyCity: 'Všechna města', work: 'Práce', anyWork: 'Jakákoli', found: 'Nalezeno', more: 'Zobrazit další',
    nothing: 'Pro tento výběr teď nejsou žádná volná místa. Zkuste jiné město nebo práci.',
    title: 'Volná místa v Česku: nové nabídky z Úřadu práce',
    desc: 'Nová volná místa z Úřadu práce: Praha, Brno, Ostrava, Plzeň a Liberec. Mzda, město a odkaz na původní inzerát. Vhodné i pro cizince mimo EU.',
    h1: 'Volná místa v Česku',
    intro: 'Nabídky pocházejí z otevřených dat Úřadu práce ČR. Zaměstnavatelé u nich souhlasí i s přijetím cizinců ze zemí mimo EU. Reagujete přímo zaměstnavateli přes oficiální web.',
    ctaT: 'Hledáte přivýdělek?', ctaS: 'Zaregistrujte se jako řemeslník a reagujte na zakázky lidí ve vašem okolí. Bez provize.', ctaB: 'Zaregistrovat se',
    source: 'Zdroj:', sourceL: 'otevřená data MPSV',
    legal: 'aktualizujeme denně. Názvy profesí jsou zjednodušené, původní název je uveden vedle. ÚkolHub není zaměstnavatel ani agentura práce. Než odpovíte, ověřte si podmínky v originálu.',
    postT: 'Nová volná místa',
    postS: (n) => `Na webu ${n >= 2 && n <= 4 ? 'jsou' : 'je'} teď pro toto město ${n} ${n === 1 ? 'nabídka' : n >= 2 && n <= 4 ? 'nabídky' : 'nabídek'}. Zaměstnavatelé přijímají i cizince mimo EU. Data z Úřadu práce, prohlížení je zdarma:`,
  },
};
