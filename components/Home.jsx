'use client';
import React from 'react';
import { trackVisit as recordVisit } from '../lib/track';
import { pay } from '../lib/posts';
import { VT } from '../lib/vacancyText';
import { supabase } from '../lib/supabase';
import { countView } from '../lib/views';
import PostMeta from './PostMeta';
import { css } from '../lib/css';
import { SERVICES, CITY, LABELS, homePath, renoPath } from '../lib/seo/pages';

const GOOGLE_ON = process.env.NEXT_PUBLIC_GOOGLE_AUTH === '1';

const L = {
  uk: {
    lc: 'UA', name: 'Українська', langAria: 'Мова сайту', menu: 'Відкрити меню', close: 'Закрити',
    nav: ['Категорії', 'Вакансії', 'Майстри', 'Як це працює'],
    login: 'Увійти', post: '+ Розмістити оголошення',
    badge: 'Нові завдання щодня по всій Чехії', h1a: 'Робота й підробітки в Чехії —', h1b: 'без посередників',
    sub: 'Розмістіть завдання за хвилину або знайдіть роботу поруч: ремонт, склад, прибирання, переїзди, доставка та інше.',
    q: 'Що потрібно зробити?', allCz: 'Уся Чехія', find: 'Знайти',
    card1t: 'Шукаєте виконавця?', card1s: 'Опишіть завдання, вкажіть бюджет у Kč і отримайте відгуки від майстрів поруч.',
    card2: 'Я майстер — зареєструватися', card3: 'Українською, чеською та англійською',
    fresh: 'Свіжі оголошення', all: 'Усі', urgent: 'Терміново', respond: 'Відгукнутися', neg: 'Договірна', hr: 'год',
    when: ['сьогодні', 'вчора', 'завтра', '2 дні тому'],
    how: 'Як це працює',
    steps: [['Опишіть завдання', 'Що зробити, де і коли. Додайте фото та бюджет у кронах.'], ['Отримайте відгуки', 'Виконавці пропонують ціну. Дивіться рейтинг і відгуки.'], ['Оберіть і домовтеся', 'Спілкуйтеся в чаті та оцініть роботу після завершення.']],
    
    catTitle: 'Оберіть категорію', allCats: 'Усі категорії →',
    cats: [['Будівництво', 'Муляри, бетон, покрівля'], ['Ремонт', 'Плитка, електрика, збірка'], ['Прибирання', 'Квартири, офіси, вікна'], ['Склад', 'Комплектування, вантаж'], ['Доставка', "Кур'єри, авто, вело"], ['Переїзди', 'Вантажники, фургон'], ['Догляд', 'Літні люди, діти, тварини'], ['IT та дизайн', 'Сайти, графіка, тексти']],
    jobs: ['Демонтаж плитки у ванній кімнаті', 'Комплектувальник на склад, нічні зміни', 'Генеральне прибирання квартири 3+kk', 'Переїзд квартири, потрібні 2 вантажники', "Кур'єр з власним авто", 'Збірка кухні IKEA', 'Помічник муляра на 2 тижні', 'Доглядальниця для літньої пані'],
    cities: ['Прага', 'Брно', 'Острава', 'Пльзень', 'Ліберець', 'Інше місто'],
    post: '+ Додати завдання', popular: 'Популярне:', words: ['ремонт', 'прибирання', 'переїзди', 'склад', 'доставка', 'догляд'], h1a: 'Робота в Чехії:', ring: 'ПРАЦЮЙ • ЗАРОБЛЯЙ • ЖИВИ В ЧЕХІЇ • ',
    ctaT: 'Ти майстер? Бери замовлення поруч', ctaS: 'Створіть профіль, оберіть види робіт і відгукуйтеся на завдання у своєму місті.', ctaB: 'Стати майстром',
    proT: 'Майстри поруч', speaks: 'Мови', write: 'Запропонувати завдання', nothing: 'Нічого не знайдено', reset: 'Скинути фільтри',
    loginT: 'Вхід', forgot: 'Забули пароль?', forgotSent: 'Посилання для відновлення надіслано на email', noAcc: 'Немає акаунту?', signup: 'Зареєструватися', welcome: 'Ви увійшли!', welcomeSub: 'Раді бачити вас знову.', resent: 'Код надіслано ще раз ✓',
    infoBody: 'Тут буде текст цього розділу. Це макет, тому зміст поки порожній: додайте свій текст.',
    pros: [['Олег М.', 'Плиточник, ванні під ключ, дрібний ремонт'], ['Ірина К.', 'Генеральне прибирання квартир і офісів'], ['Андрій С.', 'Переїзди, вантажник із фургоном'], ['Наталія П.', 'Догляд за літніми людьми, нічні зміни']],
    postT: 'Нове оголошення', needReg: 'Щоб опублікувати оголошення, спершу зареєструйтеся або увійдіть.', pTitle: 'Що потрібно зробити', pTitlePh: 'Наприклад: покласти плитку у ванній 6 м²', pCat: 'Категорія', pCatPh: 'Оберіть категорію', pDesc: 'Опис завдання', pDescPh: 'Опишіть деталі: обсяг робіт, матеріали, доступ, побажання…', pPhotos: 'Фото', pPhotosHint: 'до 6 фото', pAdd: 'Додати фото', pAddr: 'Адреса', pAddrPh: 'Вулиця, номер будинку, район', pDate: 'Коли (необов’язково)', pBudget: 'Орієнтовна сума', pPer: ['За всю роботу', 'За годину'], pContacts: 'Контакти', pRules: 'Погоджуюсь з правилами розміщення оголошень', pPublish: 'Опублікувати', pCancel: 'Скасувати', pDoneT: 'Оголошення опубліковано!', pDoneS: 'Воно вже у стрічці. Виконавці напишуть вам або зателефонують.', pSee: 'Переглянути у стрічці', newBadge: 'Нове', logout: 'Вийти', toPost: 'Перейти до оголошення', eDesc: 'Мінімум 20 символів', eCat: 'Оберіть категорію', eAddr: 'Вкажіть адресу', eBudget: 'Вкажіть суму в Kč',
    noPros: 'Майстри вже реєструються. Станьте одним із перших, і замовники побачать ваш профіль тут.',
    noJobs: 'Оголошень поки немає. Додайте перше завдання, і виконавці побачать його тут.', stickCta: 'Додайте завдання',
    faqT: "Питання та відповіді", copy: "© 2026 ÚkolHub · Vasyl Feniak, IČO 24585360", footer: [["about", "Про сервіс"], ["rules", "Правила"], ["safety", "Безпека угод"], ["contacts", "Контакти"], ["terms", "Умови використання"], ["privacy", "Конфіденційність (GDPR)"]], pages: {"about": ["Про сервіс", ["ÚkolHub — онлайн-платформа, де люди в Чехії знаходять виконавців для побутових і робочих завдань: ремонт, прибирання, переїзди, склад, доставка, догляд, IT та дизайн.", "Ми з’єднуємо замовників і виконавців напряму, без посередників. Замовник описує завдання й орієнтовну суму, виконавці відгукуються, а сторони домовляються між собою.", "Сайт працює українською, чеською та англійською, щоб усім було зручно.", "ÚkolHub не є роботодавцем чи агентством з працевлаштування і не є стороною угод між користувачами."]], "rules": ["Правила розміщення оголошень", ["1. Розміщувати оголошення можуть лише зареєстровані користувачі від 18 років із підтвердженою електронною поштою.", "2. Оголошення має чесно описувати завдання: обсяг робіт, місто й адресу, орієнтовну суму в кронах. Фото мають стосуватися завдання.", "3. Заборонено: нелегальна робота, послуги для дорослих, азартні ігри, продаж товарів, реклама сторонніх сервісів, спам і дублікати.", "4. Заборонено вимагати від виконавця передоплату, плату «за доступ до роботи», копії документів чи банківські дані.", "5. Виконавець сам відповідає за право на роботу в ЧР і, якщо потрібно, за наявність živnostenský list.", "6. Ми можемо приховати оголошення або заблокувати акаунт, який порушує ці правила."]], "safety": ["Безпека угод", ["Не платіть передоплату незнайомим людям і ніколи не платіть «за оформлення» чи «за доступ до роботи».", "Не передавайте паролі, коди з SMS і дані банківської картки — ÚkolHub ніколи їх не запитує.", "Домовляйтеся про ціну, строки й обсяг робіт письмово до початку роботи.", "Перевіряйте профіль виконавця, а його IČO — у державному реєстрі ARES.", "Помітили щось підозріле? Напишіть нам на pracehub@gmail.com. Якщо ви стали жертвою шахрайства, звертайтеся до поліції ЧР за номером 158."]], "contacts": ["Контакти", ["Підтримка: pracehub@gmail.com", "Телефон: +420 777 860 189", "Оператор сайту: Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice, Чеська Республіка", "Співпраця та реклама: pracehub@gmail.com"]], "terms": ["Умови використання", ["Ці умови регулюють використання сайту ÚkolHub, який провадить Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice (далі «оператор»).", "Реєструючись, ви підтверджуєте, що вам виповнилося 18 років і що вказані дані правдиві.", "Платформа лише з’єднує замовників і виконавців. Договір про виконання роботи укладається безпосередньо між ними; оператор не відповідає за якість, строки чи оплату робіт.", "Користувач відповідає за зміст своїх оголошень і за дотримання законодавства ЧР, зокрема податкового та трудового.", "Оператор може змінювати ці умови. Про суттєві зміни ми заздалегідь повідомляємо зареєстрованих користувачів email.", "Спори вирішуються за правом Чеської Республіки. Споживачі можуть звернутися для позасудового вирішення спорів до Česká obchodní inspekce (www.coi.cz).", "Умови чинні з 10. 12. 2026."]], "privacy": ["Політика конфіденційності (GDPR)", ["Адміністратор персональних даних: Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice, email pracehub@gmail.com.", "Які дані ми обробляємо: ім’я, email, телефон, місто; у виконавців також IČO, види робіт і статус права на роботу; зміст оголошень і фото; технічні дані (IP-адреса, cookies).", "Навіщо: ведення акаунта, публікація оголошень, зв’язок між користувачами, безпека й запобігання шахрайству, виконання юридичних обов’язків.", "Правові підстави: виконання договору (ст. 6(1)(b) GDPR), законний інтерес (ст. 6(1)(f)), юридичний обов’язок (ст. 6(1)(c)); розсилка — лише за вашою згодою (ст. 6(1)(a)), яку можна будь-коли відкликати.", "Строк зберігання: поки діє акаунт і 3 роки після його видалення, якщо закон не вимагає довше.", "Ваші права: доступ, виправлення, видалення, обмеження обробки, перенесення даних, заперечення, а також скарга до Úřad pro ochranu osobních údajů (www.uoou.cz).", "Звернення щодо даних надсилайте на pracehub@gmail.com."]]}, faq: [["Скільки коштує користування?", "Користування ÚkolHub повністю безкоштовне: реєстрація, розміщення оголошень і відгуки. Платних послуг немає."], ["Чи потрібен мені živnostenský list?", "Якщо ви надаєте послуги регулярно і заради заробітку, у Чехії для цього потрібен živnostenský list (IČO) або трудовий договір. Деталі уточнюйте на živnostenský úřad за місцем проживання."], ["Чи можуть працювати люди з тимчасовим захистом?", "Так. Тимчасовий захист у Чехії дає вільний доступ до ринку праці. Для підприємницької діяльності (živnost) діють загальні правила."], ["Як оплачувати роботу?", "Оплату ви погоджуєте напряму з виконавцем. Радимо платити після виконання роботи або поетапно і брати чек чи розписку."], ["Як видалити акаунт і дані?", "Напишіть на pracehub@gmail.com. Ми видалимо акаунт і дані згідно з Політикою конфіденційності."]],
    invKicker: "Для інвесторів у нерухомість", invBtn: "Інвесторам", invT: "Купуєте квартири під ремонт? Ремонт беремо на себе", invS: "Ви знаходите, купуєте й фінансуєте квартиру. Ми робимо ремонт під ключ, доставляємо матеріали й вивозимо будівельне сміття. Кожен займається тим, у чому сильний.", invYou: "Ваша частина", invWe: "Наша частина", invYouL: ["Пошук і вибір квартири", "Купівля та юридичне оформлення", "Фінансування ремонту й матеріалів", "Продаж або оренда після ремонту"], invWeL: ["Огляд об’єкта й кошторис до початку робіт", "Ремонт під ключ: демонтаж, електрика, сантехніка, плитка, оздоблення", "Закупівля й доставка матеріалів на об’єкт", "Вивіз будівельного сміття та прибирання після ремонту", "Фотозвіти й контроль строків на кожному етапі"], invStepsT: "Як ми працюємо", invSteps: [["Заявка", "Надсилаєте адресу або посилання на квартиру."], ["Огляд і кошторис", "Оглядаємо об’єкт, складаємо кошторис і графік."], ["Договір", "Фіксуємо обсяг, ціну, строки й етапи оплати."], ["Ремонт і здача", "Робимо ремонт, возимо матеріали, вивозимо сміття й здаємо готову квартиру."]], invFormT: "Обговорити співпрацю", invName: "Ім’я або компанія", invCity: "Де об’єкт", invCount: "Скільки об’єктів на рік", invCountOpts: ["1", "2–5", "6 і більше"], invMsg: "Коментар (необов’язково)", invMsgPh: "Наприклад: 2+kk, 54 м², потрібен повний ремонт", invConsent: "Погоджуюсь з обробкою персональних даних згідно з ", invSend: "Надіслати заявку", invDoneT: "Заявку надіслано!", invDoneS: "Ми зв’яжемося з вами email або телефоном і домовимося про огляд об’єкта.", invAgain: "Надіслати ще одну", invNote: "ÚkolHub не залучає інвестиції й не надає фінансових порад: пошук, купівля та фінансування повністю на стороні інвестора.",
    feats: ['Безкоштовно', 'UA · CZ · EN', 'Без комісії'], footTag: 'Робота й підробітки в Чехії без посередників. Знаходьте виконавців і замовлення поруч.', footInfo: 'Інформація', footContact: 'Контакти',
    loading: 'Будуємо для вас',
    checkMailT: 'Перевірте пошту', checkMailS: 'Ми надіслали лист для підтвердження. Відкрийте його та натисніть посилання, щоб активувати акаунт.', checkMailPost: ' Після підтвердження форма оголошення відкриється сама.', publishing: 'Публікуємо…', eServer: 'Щось пішло не так. Спробуйте ще раз.', eLogin: 'Невірний email або пароль.', eExists: 'Акаунт з цим email уже існує. Спробуйте увійти.', eNotConfirmed: 'Спершу підтвердіть email за посиланням із листа.',
    regTitle: 'Реєстрація', roleQ: 'Хто ви?', customer: 'Замовник', customerSub: 'Розміщую завдання і шукаю виконавця', worker: 'Майстер / виконавець', workerSub: 'Шукаю замовлення та підробітки',
    stepNames: ['Роль', 'Дані', 'Підтвердження'], google: 'Продовжити з Google', or: 'або',
    name: "Ім'я та прізвище", email: 'Email', phone: 'Телефон', city: 'Місто', pw: 'Пароль', showPw: 'Показати пароль',
    pwHints: ['Мінімум 8 символів', 'Велика літера', 'Цифра'],
    legal: 'Форма діяльності', legalOpts: ['Фізична особа', 'OSVČ (živnost)', 'Компанія (s.r.o.)'], legalNote: 'Для регулярних платних послуг у Чехії потрібен živnostenský list (IČO).',
    ico: 'IČO (8 цифр)', rtw: 'Право на роботу в Чехії', rtwOpts: ['Оберіть варіант', 'Громадянин ЧР / ЄС', 'Тимчасовий захист', 'Дозвіл на проживання / роботу'],
    services: 'Види робіт', termsA: 'Приймаю ', termsL: 'Умови використання', and: ' та ', privL: 'Політику конфіденційності (GDPR)',
    adult: 'Мені виповнилося 18 років', right: 'Підтверджую, що маю право працювати в Чехії', news: 'Хочу отримувати новини та пропозиції (необов’язково)',
    create: 'Створити акаунт', back: 'Назад', have: 'Вже маєте акаунт?',
    verifyT: 'Підтвердіть телефон', verifySub: 'Ми надіслали 6-значний код на номер', code: 'Код із SMS', confirm: 'Підтвердити', resend: 'Надіслати код ще раз',
    doneT: 'Акаунт створено!', doneCust: 'Тепер можна розмістити перше завдання.', doneWork: 'Заповніть профіль, щоб отримувати замовлення.', doneBtn: 'Перейти на сайт',
    e: { req: 'Заповніть це поле', email: 'Невірний формат email', phone: 'Вкажіть номер у форматі +420 123 456 789', pw: 'Пароль не відповідає вимогам', ico: 'Невірний IČO: перевірте 8 цифр і контрольну цифру', rtw: 'Оберіть варіант', cats: 'Оберіть хоча б один вид робіт', consent: 'Потрібна ваша згода з позначеними пунктами', code: 'Введіть 6 цифр із SMS' }
  },
  cs: {
    lc: 'CZ', name: 'Čeština', langAria: 'Jazyk webu', menu: 'Otevřít menu', close: 'Zavřít',
    nav: ['Kategorie', 'Zakázky', 'Řemeslníci', 'Jak to funguje'],
    login: 'Přihlásit', post: '+ Přidat zakázku',
    badge: 'Nové zakázky každý den po celé ČR', h1a: 'Práce a brigády v Česku —', h1b: 'bez prostředníků',
    sub: 'Zadejte úkol za minutu nebo najděte práci poblíž: opravy, sklad, úklid, stěhování, doručování a další.',
    q: 'Co je potřeba udělat?', allCz: 'Celá ČR', find: 'Hledat',
    card1t: 'Hledáte řemeslníka?', card1s: 'Popište úkol, uveďte rozpočet v Kč a získejte nabídky od lidí z okolí.',
    card2: 'Jsem řemeslník — registrace', card3: 'Česky, ukrajinsky i anglicky',
    fresh: 'Nejnovější zakázky', all: 'Vše', urgent: 'Spěchá', respond: 'Reagovat', neg: 'Dohodou', hr: 'hod',
    when: ['dnes', 'včera', 'zítra', 'před 2 dny'],
    how: 'Jak to funguje',
    steps: [['Popište úkol', 'Co, kde a kdy. Přidejte fotky a rozpočet v korunách.'], ['Získejte nabídky', 'Řemeslníci nabídnou cenu. Prohlédněte si hodnocení a recenze.'], ['Vyberte a domluvte se', 'Komunikujte v chatu a po dokončení práci ohodnoťte.']],
    
    catTitle: 'Vyberte kategorii', allCats: 'Všechny kategorie →',
    cats: [['Stavebnictví', 'Zedníci, beton, střechy'], ['Opravy', 'Obklady, elektro, montáž'], ['Úklid', 'Byty, kanceláře, okna'], ['Sklad', 'Kompletace, nakládka'], ['Doručování', 'Kurýři, auto, kolo'], ['Stěhování', 'Stěhováci, dodávka'], ['Péče', 'Senioři, děti, zvířata'], ['IT a design', 'Weby, grafika, texty']],
    jobs: ['Demontáž obkladů v koupelně', 'Kompletace na skladě, noční směny', 'Generální úklid bytu 3+kk', 'Stěhování bytu, potřeba 2 stěhováci', 'Kurýr s vlastním autem', 'Montáž kuchyně IKEA', 'Pomocník zedníka na 2 týdny', 'Pečovatelka pro starší paní'],
    cities: ['Praha', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Jiné město'],
    post: '+ Přidat zakázku', popular: 'Oblíbené:', words: ['opravy', 'úklid', 'stěhování', 'sklad', 'doručování', 'péče'], h1a: 'Práce v Česku:', ring: 'PRACUJ • VYDĚLÁVEJ • ŽIJ V ČESKU • ',
    ctaT: 'Jste řemeslník? Berte zakázky poblíž', ctaS: 'Vytvořte si profil, vyberte druhy prací a reagujte na zakázky ve svém městě.', ctaB: 'Stát se řemeslníkem',
    proT: 'Řemeslníci poblíž', speaks: 'Jazyky', write: 'Nabídnout zakázku', nothing: 'Nic nenalezeno', reset: 'Zrušit filtry',
    loginT: 'Přihlášení', forgot: 'Zapomněli jste heslo?', forgotSent: 'Odkaz pro obnovení jsme poslali na e-mail', noAcc: 'Nemáte účet?', signup: 'Zaregistrovat se', welcome: 'Jste přihlášeni!', welcomeSub: 'Rádi vás zase vidíme.', resent: 'Kód odeslán znovu ✓',
    infoBody: 'Zde bude text této sekce. Jde o maketu, obsah zatím chybí: doplňte vlastní text.',
    pros: [['Oleh M.', 'Obkladač, koupelny na klíč, drobné opravy'], ['Iryna K.', 'Generální úklid bytů a kanceláří'], ['Andrij S.', 'Stěhování, stěhovák s dodávkou'], ['Natalija P.', 'Péče o seniory, noční směny']],
    postT: 'Nový inzerát', needReg: 'Pro zveřejnění inzerátu se nejdřív zaregistrujte nebo přihlaste.', pTitle: 'Co je potřeba udělat', pTitlePh: 'Např.: položit obklad v koupelně 6 m²', pCat: 'Kategorie', pCatPh: 'Vyberte kategorii', pDesc: 'Popis úkolu', pDescPh: 'Popište detaily: rozsah, materiál, přístup, přání…', pPhotos: 'Fotky', pPhotosHint: 'až 6 fotek', pAdd: 'Přidat fotky', pAddr: 'Adresa', pAddrPh: 'Ulice, číslo domu, čtvrť', pDate: 'Kdy (nepovinné)', pBudget: 'Orientační cena', pPer: ['Za celou práci', 'Za hodinu'], pContacts: 'Kontakty', pRules: 'Souhlasím s pravidly zveřejňování inzerátů', pPublish: 'Zveřejnit', pCancel: 'Zrušit', pDoneT: 'Inzerát je zveřejněn!', pDoneS: 'Už je v přehledu. Řemeslníci vám napíšou nebo zavolají.', pSee: 'Zobrazit v přehledu', newBadge: 'Nový', logout: 'Odhlásit', toPost: 'Pokračovat k inzerátu', eDesc: 'Alespoň 20 znaků', eCat: 'Vyberte kategorii', eAddr: 'Zadejte adresu', eBudget: 'Zadejte částku v Kč',
    noPros: 'Řemeslníci se právě registrují. Buďte mezi prvními a zadavatelé uvidí váš profil tady.',
    noJobs: 'Zatím tu nejsou žádné inzeráty. Přidejte první úkol a řemeslníci ho uvidí tady.', stickCta: 'Přidejte úkol',
    faqT: "Časté dotazy", copy: "© 2026 ÚkolHub · Vasyl Feniak, IČO 24585360", footer: [["about", "O službě"], ["rules", "Pravidla"], ["safety", "Bezpečné obchody"], ["contacts", "Kontakty"], ["terms", "Podmínky použití"], ["privacy", "Ochrana údajů (GDPR)"]], pages: {"about": ["O službě", ["ÚkolHub je online platforma, kde lidé v Česku najdou řemeslníky a pracovníky pro domácí i pracovní úkoly: opravy, úklid, stěhování, sklad, doručování, péči, IT a design.", "Spojujeme zadavatele a pracovníky přímo, bez prostředníků. Zadavatel popíše úkol a orientační cenu, pracovníci reagují a strany se domluví mezi sebou.", "Web funguje česky, ukrajinsky a anglicky, aby se v něm vyznal každý.", "ÚkolHub není zaměstnavatel ani agentura práce a není stranou dohod mezi uživateli."]], "rules": ["Pravidla zveřejňování inzerátů", ["1. Inzeráty mohou zveřejňovat pouze registrovaní uživatelé starší 18 let s ověřeným e-mailem.", "2. Inzerát musí pravdivě popisovat úkol: rozsah práce, město a adresu, orientační cenu v korunách. Fotky se musí týkat úkolu.", "3. Zakázáno: nelegální práce, služby pro dospělé, hazard, prodej zboží, reklama jiných služeb, spam a duplicity.", "4. Zakázáno je požadovat po pracovníkovi zálohu, poplatek „za přístup k práci“, kopie dokladů nebo bankovní údaje.", "5. Pracovník sám odpovídá za oprávnění pracovat v ČR a případně za živnostenský list.", "6. Inzerát nebo účet porušující pravidla můžeme skrýt či zablokovat."]], "safety": ["Bezpečné obchody", ["Neposílejte zálohy neznámým lidem a nikdy neplaťte „za vyřízení“ nebo „za přístup k práci“.", "Nesdílejte hesla, kódy z SMS ani údaje o platební kartě — ÚkolHub je po vás nikdy nebude chtít.", "Cenu, termín a rozsah práce si domluvte písemně ještě před začátkem.", "Prověřte profil pracovníka a jeho IČO ve veřejném rejstříku ARES.", "Něco vám přijde podezřelé? Napište nám na pracehub@gmail.com. Pokud jste se stali obětí podvodu, volejte Policii ČR na 158."]], "contacts": ["Kontakty", ["Podpora: pracehub@gmail.com", "Telefon: +420 777 860 189", "Provozovatel: Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice, Česká republika", "Spolupráce a reklama: pracehub@gmail.com"]], "terms": ["Podmínky použití", ["Tyto podmínky upravují používání webu ÚkolHub, který provozuje Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice (dále „provozovatel“).", "Registrací potvrzujete, že je vám alespoň 18 let a že uvedené údaje jsou pravdivé.", "Platforma pouze propojuje zadavatele a pracovníky. Smlouva o provedení práce vzniká přímo mezi nimi; provozovatel neodpovídá za kvalitu, termíny ani platby.", "Uživatel odpovídá za obsah svých inzerátů a za dodržování právních předpisů ČR, zejména daňových a pracovněprávních.", "Provozovatel může tyto podmínky měnit. O podstatných změnách předem informuje registrované uživatele e-mailem.", "Spory se řídí právem České republiky. Spotřebitelé se mohou obrátit na Českou obchodní inspekci (www.coi.cz) k mimosoudnímu řešení sporů.", "Podmínky jsou účinné od 10. 12. 2026."]], "privacy": ["Zásady ochrany osobních údajů (GDPR)", ["Správce osobních údajů: Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice, e-mail pracehub@gmail.com.", "Jaké údaje zpracováváme: jméno, e-mail, telefon, město; u pracovníků také IČO, druhy prací a oprávnění k práci; obsah inzerátů a fotky; technické údaje (IP adresa, cookies).", "Proč: vedení účtu, zveřejňování inzerátů, komunikace mezi uživateli, bezpečnost a prevence podvodů, plnění právních povinností.", "Právní základ: plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR), oprávněný zájem (písm. f), právní povinnost (písm. c); newsletter pouze s vaším souhlasem (písm. a), který můžete kdykoli odvolat.", "Doba uložení: po dobu trvání účtu a 3 roky po jeho zrušení, pokud zákon nevyžaduje déle.", "Vaše práva: přístup, oprava, výmaz, omezení zpracování, přenositelnost, námitka a stížnost u Úřadu pro ochranu osobních údajů (www.uoou.cz).", "Žádosti týkající se údajů posílejte na pracehub@gmail.com."]]}, faq: [["Kolik používání stojí?", "Používání ÚkolHub je zcela zdarma: registrace, zveřejnění inzerátů i reakce. Žádné placené služby nejsou."], ["Potřebuji živnostenský list?", "Pokud služby poskytujete soustavně a za účelem zisku, potřebujete v ČR živnostenský list (IČO) nebo pracovní smlouvu. Podrobnosti vám řekne živnostenský úřad v místě bydliště."], ["Mohou pracovat lidé s dočasnou ochranou?", "Ano. Dočasná ochrana v ČR dává volný přístup na trh práce. Pro podnikání (živnost) platí obecná pravidla."], ["Jak platit za práci?", "Platbu si domlouváte přímo s pracovníkem. Doporučujeme platit po dokončení práce nebo po etapách a brát si doklad."], ["Jak zrušit účet a údaje?", "Napište na pracehub@gmail.com. Účet a údaje smažeme podle Zásad ochrany osobních údajů."]],
    invKicker: "Pro investory do nemovitostí", invBtn: "Investorům", invT: "Kupujete byty k rekonstrukci? Rekonstrukci zařídíme my", invS: "Vy byt najdete, koupíte a financujete. My uděláme rekonstrukci na klíč, dovezeme materiál a odvezeme stavební odpad. Každý dělá to, co umí nejlépe.", invYou: "Vaše část", invWe: "Naše část", invYouL: ["Vyhledání a výběr bytu", "Koupě a právní vyřízení", "Financování rekonstrukce a materiálu", "Prodej nebo pronájem po rekonstrukci"], invWeL: ["Prohlídka a rozpočet před zahájením prací", "Rekonstrukce na klíč: bourání, elektro, voda, obklady, dokončovací práce", "Nákup a dovoz materiálu na stavbu", "Odvoz stavební suti a úklid po rekonstrukci", "Fotoreporty a kontrola termínů v každé fázi"], invStepsT: "Jak spolupracujeme", invSteps: [["Poptávka", "Pošlete adresu nebo odkaz na byt."], ["Prohlídka a rozpočet", "Prohlédneme byt, připravíme rozpočet a harmonogram."], ["Smlouva", "Sjednáme rozsah, cenu, termíny a platby po etapách."], ["Rekonstrukce a předání", "Zrekonstruujeme, dovezeme materiál, odvezeme suť a předáme hotový byt."]], invFormT: "Domluvit spolupráci", invName: "Jméno nebo firma", invCity: "Kde je nemovitost", invCount: "Kolik bytů ročně", invCountOpts: ["1", "2–5", "6 a více"], invMsg: "Poznámka (nepovinné)", invMsgPh: "Např.: 2+kk, 54 m², kompletní rekonstrukce", invConsent: "Souhlasím se zpracováním osobních údajů podle ", invSend: "Odeslat poptávku", invDoneT: "Poptávka odeslána!", invDoneS: "Ozveme se vám e-mailem nebo telefonem a domluvíme prohlídku.", invAgain: "Odeslat další", invNote: "ÚkolHub nezprostředkovává investice ani neposkytuje finanční poradenství: vyhledání, koupě a financování jsou plně na straně investora.",
    feats: ['Zdarma', 'UA · CZ · EN', 'Bez provize'], footTag: 'Práce a brigády v Česku bez prostředníků. Najděte řemeslníky i zakázky poblíž.', footInfo: 'Informace', footContact: 'Kontakty',
    loading: 'Stavíme pro vás',
    checkMailT: 'Zkontrolujte e-mail', checkMailS: 'Poslali jsme vám potvrzovací e-mail. Otevřete ho a klikněte na odkaz pro aktivaci účtu.', checkMailPost: ' Po potvrzení se formulář inzerátu otevře sám.', publishing: 'Zveřejňujeme…', eServer: 'Něco se pokazilo. Zkuste to znovu.', eLogin: 'Nesprávný e-mail nebo heslo.', eExists: 'Účet s tímto e-mailem už existuje. Zkuste se přihlásit.', eNotConfirmed: 'Nejdřív potvrďte e-mail odkazem ze zprávy.',
    regTitle: 'Registrace', roleQ: 'Kdo jste?', customer: 'Zadavatel', customerSub: 'Zadávám úkoly a hledám řemeslníka', worker: 'Řemeslník / pracovník', workerSub: 'Hledám zakázky a brigády',
    stepNames: ['Role', 'Údaje', 'Ověření'], google: 'Pokračovat přes Google', or: 'nebo',
    name: 'Jméno a příjmení', email: 'E-mail', phone: 'Telefon', city: 'Město', pw: 'Heslo', showPw: 'Zobrazit heslo',
    pwHints: ['Alespoň 8 znaků', 'Velké písmeno', 'Číslice'],
    legal: 'Forma podnikání', legalOpts: ['Fyzická osoba', 'OSVČ (živnost)', 'Firma (s.r.o.)'], legalNote: 'Pro opakované placené služby v ČR je potřeba živnostenský list (IČO).',
    ico: 'IČO (8 číslic)', rtw: 'Oprávnění k práci v ČR', rtwOpts: ['Vyberte možnost', 'Občan ČR / EU', 'Dočasná ochrana', 'Povolení k pobytu / práci'],
    services: 'Druhy prací', termsA: 'Souhlasím s ', termsL: 'Podmínkami použití', and: ' a ', privL: 'Zásadami ochrany osobních údajů (GDPR)',
    adult: 'Je mi alespoň 18 let', right: 'Potvrzuji, že mám oprávnění pracovat v ČR', news: 'Chci dostávat novinky a nabídky (nepovinné)',
    create: 'Vytvořit účet', back: 'Zpět', have: 'Už máte účet?',
    verifyT: 'Ověřte telefon', verifySub: 'Poslali jsme 6místný kód na číslo', code: 'Kód z SMS', confirm: 'Ověřit', resend: 'Poslat kód znovu',
    doneT: 'Účet je vytvořen!', doneCust: 'Teď můžete zadat první úkol.', doneWork: 'Vyplňte profil, ať dostáváte zakázky.', doneBtn: 'Přejít na web',
    e: { req: 'Vyplňte toto pole', email: 'Neplatný formát e-mailu', phone: 'Zadejte číslo ve formátu +420 123 456 789', pw: 'Heslo nesplňuje požadavky', ico: 'Neplatné IČO: zkontrolujte 8 číslic a kontrolní číslici', rtw: 'Vyberte možnost', cats: 'Vyberte alespoň jeden druh práce', consent: 'Je potřeba váš souhlas s označenými body', code: 'Zadejte 6 číslic z SMS' }
  },
  en: {
    lc: 'EN', name: 'English', langAria: 'Site language', menu: 'Open menu', close: 'Close',
    nav: ['Categories', 'Jobs', 'Pros', 'How it works'],
    login: 'Log in', post: '+ Post a task',
    badge: 'New tasks every day across Czechia', h1a: 'Jobs and gigs in Czechia —', h1b: 'no middlemen',
    sub: 'Post a task in a minute or find work nearby: repairs, warehouse, cleaning, moving, delivery and more.',
    q: 'What needs doing?', allCz: 'All of Czechia', find: 'Search',
    card1t: 'Need a pro?', card1s: 'Describe the task, set a budget in CZK and get offers from people nearby.',
    card2: "I'm a pro — sign up", card3: 'In Ukrainian, Czech and English',
    fresh: 'Latest jobs', all: 'All', urgent: 'Urgent', respond: 'Apply', neg: 'Negotiable', hr: 'h',
    when: ['today', 'yesterday', 'tomorrow', '2 days ago'],
    how: 'How it works',
    steps: [['Describe the task', 'What, where and when. Add photos and a budget in CZK.'], ['Get offers', 'Pros quote a price. Check their ratings and reviews.'], ['Choose and agree', 'Chat, then rate the work once it is done.']],
    
    catTitle: 'Choose a category', allCats: 'All categories →',
    cats: [['Construction', 'Masonry, concrete, roofing'], ['Repairs', 'Tiling, electrics, assembly'], ['Cleaning', 'Flats, offices, windows'], ['Warehouse', 'Picking, loading'], ['Delivery', 'Couriers, car, bike'], ['Moving', 'Movers, van'], ['Care', 'Seniors, children, pets'], ['IT & design', 'Websites, graphics, copy']],
    jobs: ['Remove bathroom tiles', 'Warehouse picker, night shifts', 'Deep clean of a 3+kk flat', 'Flat move, 2 movers needed', 'Courier with own car', 'Assemble an IKEA kitchen', "Bricklayer's helper for 2 weeks", 'Carer for an elderly lady'],
    cities: ['Prague', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Other city'],
    post: '+ Post a task', popular: 'Popular:', words: ['repairs', 'cleaning', 'moving', 'warehouse', 'delivery', 'care'], h1a: 'Jobs in Czechia:', ring: 'WORK • EARN • LIVE IN CZECHIA • WORK • ',
    ctaT: 'A pro? Take jobs near you', ctaS: 'Create a profile, pick your types of work and respond to tasks in your city.', ctaB: 'Become a pro',
    proT: 'Pros nearby', speaks: 'Languages', write: 'Offer a task', nothing: 'Nothing found', reset: 'Clear filters',
    loginT: 'Log in', forgot: 'Forgot password?', forgotSent: 'We sent a reset link to your email', noAcc: 'No account yet?', signup: 'Sign up', welcome: 'You are logged in!', welcomeSub: 'Good to see you again.', resent: 'Code sent again ✓',
    infoBody: 'The text of this section goes here. This is a mockup, so the content is still empty: add your own text.',
    pros: [['Oleh M.', 'Tiler, full bathroom fit-outs, small repairs'], ['Iryna K.', 'Deep cleaning of flats and offices'], ['Andrii S.', 'Moving, mover with a van'], ['Nataliia P.', 'Elderly care, night shifts']],
    postT: 'New listing', needReg: 'To publish a listing, please sign up or log in first.', pTitle: 'What needs doing', pTitlePh: 'E.g.: tile a 6 m² bathroom', pCat: 'Category', pCatPh: 'Choose a category', pDesc: 'Description', pDescPh: 'Describe the details: scope, materials, access, wishes…', pPhotos: 'Photos', pPhotosHint: 'up to 6 photos', pAdd: 'Add photos', pAddr: 'Address', pAddrPh: 'Street, house number, district', pDate: 'When (optional)', pBudget: 'Approximate budget', pPer: ['Whole job', 'Per hour'], pContacts: 'Contacts', pRules: 'I agree to the listing rules', pPublish: 'Publish', pCancel: 'Cancel', pDoneT: 'Listing published!', pDoneS: 'It is already in the feed. Pros will message or call you.', pSee: 'View in feed', newBadge: 'New', logout: 'Log out', toPost: 'Continue to listing', eDesc: 'At least 20 characters', eCat: 'Choose a category', eAddr: 'Enter the address', eBudget: 'Enter an amount in CZK',
    noPros: 'Pros are signing up now. Be one of the first and customers will see your profile here.',
    noJobs: 'No listings yet. Post the first task and pros will see it here.', stickCta: 'Post a task',
    faqT: "FAQ", copy: "© 2026 ÚkolHub · Vasyl Feniak, IČO 24585360", footer: [["about", "About"], ["rules", "Rules"], ["safety", "Safe deals"], ["contacts", "Contact"], ["terms", "Terms of use"], ["privacy", "Privacy (GDPR)"]], pages: {"about": ["About", ["ÚkolHub is an online platform where people in Czechia find pros for home and work tasks: repairs, cleaning, moving, warehouse, delivery, care, IT and design.", "We connect customers and pros directly, with no middlemen. The customer describes the task and an approximate budget, pros respond, and both sides agree between themselves.", "The site works in Ukrainian, Czech and English so everyone feels at home.", "ÚkolHub is not an employer or a recruitment agency and is not a party to agreements between users."]], "rules": ["Listing rules", ["1. Only registered users aged 18+ with a verified email address can post listings.", "2. A listing must describe the task honestly: scope, city and address, approximate budget in CZK. Photos must relate to the task.", "3. Not allowed: illegal work, adult services, gambling, selling goods, advertising other services, spam and duplicates.", "4. Asking a pro for a deposit, a fee “for access to the job”, copies of documents or bank details is not allowed.", "5. Pros are responsible for their right to work in Czechia and, where needed, a trade licence (živnostenský list).", "6. We may hide listings or block accounts that break these rules."]], "safety": ["Safe deals", ["Never send deposits to strangers and never pay “processing” or “job access” fees.", "Never share passwords, SMS codes or card details — ÚkolHub will never ask for them.", "Agree on price, timing and scope in writing before the work starts.", "Check the pro’s profile and their IČO in the public ARES register.", "Something looks suspicious? Write to pracehub@gmail.com. If you have been defrauded, call the Czech police on 158."]], "contacts": ["Contact", ["Support: pracehub@gmail.com", "Phone: +420 777 860 189", "Operator: Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice, Czech Republic", "Partnerships and ads: pracehub@gmail.com"]], "terms": ["Terms of use", ["These terms govern the use of ÚkolHub, operated by Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice (the “operator”).", "By signing up you confirm you are 18 or older and that your details are true.", "The platform only connects customers and pros. The agreement to carry out work is made directly between them; the operator is not liable for quality, timing or payment.", "Users are responsible for the content of their listings and for complying with Czech law, including tax and labour law.", "The operator may change these terms and will notify registered users of material changes by email in advance.", "Disputes are governed by Czech law. Consumers may use the Czech Trade Inspection Authority (www.coi.cz) for out-of-court dispute resolution.", "Effective from 10 December 2026."]], "privacy": ["Privacy policy (GDPR)", ["Data controller: Vasyl Feniak, IČO 24585360, Slunečnicová 2974/1, 106 00 Praha 10 – Záběhlice, email pracehub@gmail.com.", "What we process: name, email, phone, city; for pros also IČO, types of work and right-to-work status; listing content and photos; technical data (IP address, cookies).", "Why: running your account, publishing listings, communication between users, security and fraud prevention, legal obligations.", "Legal bases: contract (Art. 6(1)(b) GDPR), legitimate interest (6(1)(f)), legal obligation (6(1)(c)); newsletters only with your consent (6(1)(a)), which you can withdraw at any time.", "Retention: while your account exists and 3 years after it is deleted, unless the law requires longer.", "Your rights: access, rectification, erasure, restriction, portability, objection, and a complaint to the Czech Office for Personal Data Protection (www.uoou.cz).", "Send data requests to pracehub@gmail.com."]]}, faq: [["How much does it cost?", "ÚkolHub is completely free: signing up, posting listings and responding. There are no paid features."], ["Do I need a trade licence (živnostenský list)?", "If you provide services regularly for profit, in Czechia you need a trade licence (IČO) or an employment contract. Your local trade licensing office (živnostenský úřad) can give details."], ["Can people with temporary protection work?", "Yes. Temporary protection in Czechia gives free access to the labour market. General rules apply to self-employment (živnost)."], ["How do I pay for the work?", "You agree on payment directly with the pro. We recommend paying after the work is done or in stages, and getting a receipt."], ["How do I delete my account and data?", "Write to pracehub@gmail.com. We will delete your account and data in line with the Privacy policy."]],
    invKicker: "For property investors", invBtn: "Investors", invT: "Buying flats to renovate? We handle the renovation", invS: "You find, buy and finance the flat. We do a turnkey renovation, deliver materials and remove construction waste. Everyone does what they do best.", invYou: "Your part", invWe: "Our part", invYouL: ["Finding and choosing the flat", "Purchase and legal paperwork", "Financing the renovation and materials", "Selling or renting after the renovation"], invWeL: ["Site visit and cost estimate before work starts", "Turnkey renovation: demolition, electrics, plumbing, tiling, finishing", "Buying and delivering materials to the site", "Construction waste removal and final cleaning", "Photo reports and deadline control at every stage"], invStepsT: "How we work", invSteps: [["Request", "Send us the address or a link to the flat."], ["Visit and estimate", "We inspect the flat and prepare a budget and schedule."], ["Contract", "We agree scope, price, deadlines and staged payments."], ["Renovation and handover", "We renovate, deliver materials, remove waste and hand over the finished flat."]], invFormT: "Discuss a partnership", invName: "Name or company", invCity: "Property location", invCount: "Flats per year", invCountOpts: ["1", "2–5", "6 or more"], invMsg: "Comment (optional)", invMsgPh: "E.g.: 2+kk, 54 m², full renovation needed", invConsent: "I agree to the processing of personal data under the ", invSend: "Send request", invDoneT: "Request sent!", invDoneS: "We will contact you by email or phone to arrange a site visit.", invAgain: "Send another", invNote: "ÚkolHub does not raise investment or give financial advice: finding, buying and financing the property are entirely the investor’s side.",
    feats: ['Free', 'UA · CZ · EN', 'No commission'], footTag: 'Jobs and gigs in Czechia with no middlemen. Find pros and tasks near you.', footInfo: 'Information', footContact: 'Contact',
    loading: 'Building it for you',
    checkMailT: 'Check your email', checkMailS: 'We sent you a confirmation email. Open it and click the link to activate your account.', checkMailPost: ' Once confirmed, the listing form will open by itself.', publishing: 'Publishing…', eServer: 'Something went wrong. Please try again.', eLogin: 'Wrong email or password.', eExists: 'An account with this email already exists. Try logging in.', eNotConfirmed: 'Please confirm your email using the link we sent first.',
    regTitle: 'Sign up', roleQ: 'Who are you?', customer: 'Customer', customerSub: 'I post tasks and look for a pro', worker: 'Pro / worker', workerSub: "I'm looking for jobs and gigs",
    stepNames: ['Role', 'Details', 'Verify'], google: 'Continue with Google', or: 'or',
    name: 'Full name', email: 'Email', phone: 'Phone', city: 'City', pw: 'Password', showPw: 'Show password',
    pwHints: ['8+ characters', 'Uppercase letter', 'Digit'],
    legal: 'Business form', legalOpts: ['Private person', 'OSVČ (živnost)', 'Company (s.r.o.)'], legalNote: 'Providing paid services regularly in Czechia requires a trade licence (živnostenský list, IČO).',
    ico: 'IČO (8 digits)', rtw: 'Right to work in Czechia', rtwOpts: ['Choose an option', 'Czech / EU citizen', 'Temporary protection', 'Residence or work permit'],
    services: 'Types of work', termsA: 'I accept the ', termsL: 'Terms of use', and: ' and ', privL: 'Privacy policy (GDPR)',
    adult: 'I am 18 or older', right: 'I confirm I have the right to work in Czechia', news: 'Send me news and offers (optional)',
    create: 'Create account', back: 'Back', have: 'Already have an account?',
    verifyT: 'Verify your phone', verifySub: 'We sent a 6-digit code to', code: 'SMS code', confirm: 'Verify', resend: 'Resend code',
    doneT: 'Account created!', doneCust: 'You can now post your first task.', doneWork: 'Complete your profile to start getting jobs.', doneBtn: 'Go to site',
    e: { req: 'Please fill in this field', email: 'Invalid email format', phone: 'Use the format +420 123 456 789', pw: 'Password does not meet the requirements', ico: 'Invalid IČO: check the 8 digits and the check digit', rtw: 'Choose an option', cats: 'Choose at least one type of work', consent: 'Your consent to the marked items is required', code: 'Enter the 6 digits from the SMS' }
  }
};
const KEEP = [];
const JOBS = [[1, 0, 3, 6500, 'job', false], [3, 1, 1, 190, 'h', false], [2, 0, 3, 2800, 'job', false], [5, 2, 2, 4500, 'job', true], [4, 3, 0, 230, 'h', false], [1, 0, 3, 3200, 'job', false], [0, 1, 1, 220, 'h', false], [6, 4, 0, 0, 'neg', false]];
const DISTRICT = [' 4', '', ' 6', '', '', ' 9', '', ''];
const icoOk = (v) => { const d = (v || '').replace(/\s/g, ''); if (!/^\d{8}$/.test(d)) return false; let s = 0; for (let i = 0; i < 7; i++) s += +d[i] * (8 - i); return (11 - s % 11) % 10 === +d[7]; };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const PROS = [];
const go = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
const SEC = ['cats', 'jobs', 'pros', 'how'];
const PF0 = { title: '', cat: '-1', date: '', desc: '', city: '0', addr: '', budget: '', per: 0, phone: '', email: '', rules: false };

// Rotating hero word. Lives in its own component so the timer re-renders only this word, not the whole page.
function SlotWord({ words }) {
  const [n, setN] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => setN((x) => (x + 1) % 6), 2200); return () => clearInterval(t); }, []);
  return (<span style={css(`display: flex; flex-direction: column; transform: translateY(-${(n % 6) * 1.15}em); transition: transform .8s cubic-bezier(.68,-0.55,.27,1.55); will-change: transform`)}>{(words || []).map((w, i) => (<span key={i} className="word" style={css(`height: 1.15em; line-height: 1.15em; color: #D4FF3A; white-space: nowrap`)}>{w}</span>))}</span>);
}
const XTRA = { uk: { admin: 'Адмін-панель', my: 'Мої оголошення і відгуки', reno: 'Ремонт', renoLong: 'Ремонт під ключ', renoK: '🤝 Партнер ÚkolHub · Proficomplet', renoT: 'Ремонт під ключ від бригади Proficomplet', renoS: 'Демонтаж, електрика, сантехніка, плитка, підлоги, матеріал і вивіз сміття. Одна бригада, один договір, фотозвіти на кожному етапі.', renoCta: 'Розрахувати ремонт', renoB: 'ДО', renoA: 'ПІСЛЯ' }, cs: { admin: 'Administrace', my: 'Moje inzeráty a reakce', reno: 'Rekonstrukce', renoLong: 'Rekonstrukce na klíč', renoK: '🤝 Partner ÚkolHub · Proficomplet', renoT: 'Rekonstrukce na klíč od party Proficomplet', renoS: 'Bourání, elektro, voda, obklady, podlahy, materiál i odvoz suti. Jedna parta, jedna smlouva, fotoreporty z každé fáze.', renoCta: 'Spočítat rekonstrukci', renoB: 'PŘED', renoA: 'PO' }, en: { admin: 'Admin panel', my: 'My listings & responses', reno: 'Renovation', renoLong: 'Turnkey renovation', renoK: '🤝 ÚkolHub partner · Proficomplet', renoT: 'Turnkey renovation by Proficomplet', renoS: 'Demolition, electrics, plumbing, tiling, floors, materials and waste removal. One crew, one contract, photo reports at every stage.', renoCta: 'Plan my renovation', renoB: 'BEFORE', renoA: 'AFTER' } };
const ICONS = ['M3 21h18M6 21V8l6-4 6 4v13M10 21v-5h4v5', 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z', 'M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8zM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z', 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8', 'M1 6h13v10H1zM14 10h4l3 3v3h-7M5.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M3 10h8v10H3zM13 4h8v16h-8zM3 14h8M13 10h8', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14'];
const FEAT_ICONS = ['M20 12V8H4v12h8M4 8l2-4h12l2 4M16 19l2 2 4-4', 'M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z', 'M19 5L5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'];
const BRICKS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) BRICKS.push({ x: c * 60 + (r % 2 ? 30 : 0) - (r % 2 && c === 3 ? 0 : 0), y: r * 30, delay: ((r * 4 + c) * 85) + 'ms', bg: ['#D4FF3A', '#7B61FF', '#FFFFFF', '#B9A8FF'][(r + c) % 4] });
const STORE = { get(k) { try { const v = window.localStorage.getItem('pracehub_' + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }, set(k, v) { try { if (v === null) window.localStorage.removeItem('pracehub_' + k); else window.localStorage.setItem('pracehub_' + k, JSON.stringify(v)); } catch (e) {} } };
const PAL = ['#D4FF3A', '#B9A8FF', '#FFB4A2', '#8FE3FF'];
// The customer came to post a listing but must confirm the e-mail first: remember it for three days
const POST_WAIT = 3 * 86400000;
const EMPTY = { name: '', email: '', phone: '+420 ', city: '0', pw: '', ico: '', rtw: '0', terms: false, adult: false, right: false, news: false, code: '' };

class Home extends React.Component {
  constructor(p) { super(p); this.state = { busy: false, authError: '', pError: '', invError: '', emailSent: false, photoFiles: [], loader: 'on', lang: p.initialLang || 'uk', word: 0, faq: 0, invest: false, inv: { name: '', email: '', phone: '', city: '0', count: 0, msg: '', ok: false }, invTried: false, invSent: false, user: null, pendingPost: false, post: null, pf: { ...PF0 }, photos: [], pTried: false, myJobs: [], query: '', cityQ: '-1', applied: { q: '', city: -1 }, info: null, forgotSent: false, resent: false, loginTried: false, active: 1, hover: null, mega: false, mobile: false, cat: null, auth: false, step: 0, role: null, tried: false, codeTried: false, legal: 0, svc: [], pwShow: false, form: { ...EMPTY } }; }
  componentDidMount() { const sl = STORE.get('lang'); if (this.props.initialLang) { if (!sl) STORE.set('lang', this.state.lang); } else if (sl && L[sl]) this.setState({ lang: sl }); this.initBackend(); this.readAuthParams(); this.lt1 = setTimeout(() => this.setState({ loader: "out" }), 2300); this.lt2 = setTimeout(() => this.setState({ loader: 'off' }), 2950); }
  componentDidUpdate(pp, ps) { if (ps.lang !== this.state.lang) { STORE.set('lang', this.state.lang); document.documentElement.lang = this.state.lang; } }
  async initBackend() {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    if (data && data.session) this.setUserFromSession(data.session);
    const wait = STORE.get('want_post');
    if (wait && data && data.session) {
      STORE.set('want_post', null);
      if (Date.now() - wait < POST_WAIT) this.wantPost = true;
    }
    // Runs after React has stored the user, so a signed-in visitor gets the listing form, not the sign-up window
    if (this.wantPost) { this.wantPost = false; this.setState({}, () => this.postAd()); }
    const sub = supabase.auth.onAuthStateChange((_ev, session) => { if (session) this.setUserFromSession(session); else { this.adminChecked = null; this.setState({ user: null, isAdmin: false }); } });
    this.authSub = sub.data && sub.data.subscription;
    this.loadJobs();
    this.trackVisit();
  }
  trackVisit() {
    // Live "online now" counter for the admin panel (Supabase Realtime presence, no personal data)
    try {
      const key = Math.random().toString(36).slice(2);
      this.presence = supabase.channel('online', { config: { presence: { key } } });
      this.presence.subscribe((status) => { if (status === 'SUBSCRIBED') this.presence.track({ at: Date.now() }); });
    } catch (e) {}
    recordVisit();
  }
  readAuthParams() {
    // /?auth=login&next=/job/<id> opens the login window and returns to the listing afterwards
    try {
      const q = new URLSearchParams(window.location.search), nx = q.get('next'), a = q.get('auth');
      if (nx && (/^\/job\/[0-9a-f-]{36}$/.test(nx) || nx === '/my')) this.nextUrl = nx;
      if (q.get('post') === '1') this.wantPost = true;
      if (a === 'login') this.open(null, 'login'); else if (a === 'worker') this.open('worker'); else if (a === 'signup') this.open(null);
      if (a || nx || this.wantPost) window.history.replaceState(null, '', window.location.pathname);
    } catch (e) {}
  }
  setUserFromSession(session) {
    const u = session.user, m = u.user_metadata || {};
    this.setState({ user: { id: u.id, name: m.name || u.email, email: u.email, phone: m.phone || '' } });
    if (this.adminChecked !== u.id) {
      this.adminChecked = u.id;
      supabase.from('admins').select('user_id').eq('user_id', u.id).maybeSingle().then(({ data }) => this.setState({ isAdmin: !!data }), () => {});
    }
  }
  async loadJobs() {
    const { data, error } = await supabase.from('jobs').select('id, title, category, city, budget, per, photos, created_at').eq('status', 'active').order('created_at', { ascending: false }).limit(60);
    if (error || !data) return;
    this.setState({ myJobs: data.map(j => ({ id: j.id, title: j.title, cat: j.category, city: j.city, budget: j.budget, per: j.per, photo: (j.photos && j.photos[0]) || '', created: j.created_at })) });
  }
  async signUp() {
    const s = this.state, f = s.form, t = L[s.lang];
    if (!supabase) { this.setState({ step: 3, user: { name: f.name, email: f.email.trim(), phone: f.phone } }); return; }
    this.setState({ busy: true, authError: '' });
    const { data, error } = await supabase.auth.signUp({ email: f.email.trim(), password: f.pw, options: { emailRedirectTo: window.location.origin + (this.nextUrl || ''), data: { name: f.name.trim(), phone: f.phone.trim(), role: s.role, city: +f.city, legal: s.legal, ico: f.ico, rtw: +f.rtw, services: s.svc, newsletter: !!f.news, lang: s.lang } } });
    if (error) { this.setState({ busy: false, authError: /registered|exists/i.test(error.message) ? t.eExists : t.eServer + ' (' + error.message + ')' }); return; }
    if (data.user && data.user.identities && data.user.identities.length === 0) { this.setState({ busy: false, authError: t.eExists }); return; }
    if (data.session && this.nextUrl) { window.location.href = this.nextUrl; return; }
    if (data.session) this.setState({ busy: false, step: 3, emailSent: false });
    else { if (s.pendingPost) STORE.set('want_post', Date.now()); this.setState({ busy: false, step: 3, emailSent: true }); }
  }
  async logIn() {
    const s = this.state, f = s.form, t = L[s.lang];
    if (!supabase) { this.setState({ step: 3, loggedIn: true, user: { name: f.email, email: f.email.trim(), phone: '' } }); return; }
    this.setState({ busy: true, authError: '' });
    const { error } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.pw });
    if (error) { this.setState({ busy: false, authError: /confirm/i.test(error.message) ? t.eNotConfirmed : t.eLogin }); return; }
    if (this.nextUrl) { window.location.href = this.nextUrl; return; }
    this.setState({ busy: false, step: 3, loggedIn: true, emailSent: false });
  }
  async publishJob() {
    STORE.set('want_post', null);
    const s = this.state, P = s.pf, t = L[s.lang];
    const local = { title: P.title.trim(), cat: +P.cat, city: +P.city, budget: +P.budget, per: P.per, photo: s.photos[0] || '' };
    if (!supabase) { this.setState(st => ({ post: 'done', cat: null, applied: { q: '', city: -1 }, myJobs: [local, ...st.myJobs] })); return; }
    this.setState({ busy: true, pError: '' });
    try {
      const { data: sess } = await supabase.auth.getSession();
      const uid = sess && sess.session && sess.session.user.id;
      if (!uid) throw new Error('auth');
      const urls = [];
      for (let i = 0; i < s.photoFiles.length; i++) {
        const file = s.photoFiles[i];
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        const path = uid + '/' + Date.now() + '-' + i + '.' + ext;
        const up = await supabase.storage.from('job-photos').upload(path, file, { contentType: file.type, upsert: false });
        if (up.error) throw up.error;
        urls.push(supabase.storage.from('job-photos').getPublicUrl(path).data.publicUrl);
      }
      const ins = await supabase.from('jobs').insert({ user_id: uid, title: local.title, category: local.cat, description: P.desc.trim(), city: local.city, work_date: P.date || null, budget: local.budget, per: P.per, photos: urls }).select('id, created_at').single();
      if (ins.error) throw ins.error;
      const priv = await supabase.from('job_private').insert({ job_id: ins.data.id, address: P.addr.trim(), phone: P.phone.trim(), email: P.email.trim() });
      if (priv.error) throw priv.error;
      this.setState(st => ({ busy: false, post: 'done', cat: null, applied: { q: '', city: -1 }, myJobs: [{ ...local, id: ins.data.id, photo: urls[0] || '', created: ins.data.created_at }, ...st.myJobs] }));
    } catch (err) { this.setState({ busy: false, pError: t.eServer + (err && err.message ? ' (' + err.message + ')' : '') }); }
  }
  async sendLead() {
    const s = this.state, I = s.inv, t = L[s.lang];
    if (!supabase) { this.setState({ invSent: true }); return; }
    this.setState({ busy: true, invError: '' });
    const { error } = await supabase.from('investor_leads').insert({ name: I.name.trim(), email: I.email.trim(), phone: I.phone.trim(), city: +I.city, flats_per_year: I.count, message: I.msg.trim(), lang: s.lang });
    if (error) this.setState({ busy: false, invError: t.eServer });
    else this.setState({ busy: false, invSent: true });
  }
  componentWillUnmount() { if (this.presence && supabase) supabase.removeChannel(this.presence);  if (this.authSub) this.authSub.unsubscribe(); clearInterval(this.timer); clearTimeout(this.lt1); clearTimeout(this.lt2); }
  openPost() { const u = this.state.user; this.setState({ post: 'form', pTried: false, pError: '', mobile: false, photos: [], photoFiles: [], pf: { ...PF0, phone: u ? u.phone : '', email: u ? u.email : '' } }); }
  postAd() { if (this.state.user) this.openPost(); else this.open('customer', null, true); }
  open(role, step, pending) { this.setState({ pendingPost: !!pending, authError: '', emailSent: false, busy: false, auth: true, mobile: false, forgotSent: false, resent: false, loginTried: false, step: step || (role ? 1 : 0), loggedIn: false, role: role, tried: false, codeTried: false, form: { ...EMPTY }, svc: [], legal: 0 }); }
  renderVals() {
    const s = this.state, t = L[s.lang], f = s.form;
    const set = (k) => (e) => { const v = e.target.value; this.setState(st => ({ form: { ...st.form, [k]: v } })); };
    const tog = (k) => () => this.setState(st => ({ form: { ...st.form, [k]: !st.form[k] } }));
    const shown = s.hover ?? (s.mega ? 0 : s.active);
    const isW = s.role === 'worker';
    const pwChecks = [f.pw.length >= 8, /[A-ZА-ЯĚŠČŘŽÝÁÍÉÚŮ]/.test(f.pw), /\d/.test(f.pw)];
    const digits = f.phone.replace(/\D/g, '');
    const v = {
      name: f.name.trim().length >= 2, email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()),
      phone: /^(420)?\d{9}$/.test(digits) || (digits.length >= 10 && digits.length <= 13 && !digits.startsWith('420')),
      pw: pwChecks.every(Boolean), ico: !isW || s.legal === 0 || icoOk(f.ico), rtw: !isW || f.rtw !== '0', svc: !isW || s.svc.length > 0,
      consent: f.terms && f.adult && (!isW || f.right)
    };
    const allOk = Object.values(v).every(Boolean);
    const tr = s.tried, red = '#D93025', grey = '#D8DCE8';
    const fieldDefs = [['name', t.name, 'text', 'name', '', f.name.trim() ? t.e.req : t.e.req], ['email', t.email, 'email', 'email', 'name@email.cz', f.email.trim() ? t.e.email : t.e.req], ['phone', t.phone, 'tel', 'tel', '+420 123 456 789', t.e.phone]];
    const consents = [{ k: 'adult', label: t.adult, star: '*' }];
    if (isW) consents.push({ k: 'right', label: t.right, star: '*' });
    consents.push({ k: 'news', label: t.news, star: '' });
    const pill = (on) => ({ bg: on ? '#0B1020' : '#FFFFFF', fg: on ? '#FFFFFF' : '#0B1020' });
    const P = s.pf, pT = s.pTried, pdig = P.phone.replace(/\D/g, '');
    const pv = { title: P.title.trim().length >= 5, cat: P.cat !== '-1', desc: P.desc.trim().length >= 20, addr: P.addr.trim().length >= 5, budget: +P.budget > 0, phone: /^(420)?\d{9}$/.test(pdig) || (pdig.length >= 10 && pdig.length <= 13 && !pdig.startsWith('420')), email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(P.email.trim()), rules: P.rules };
    const pOk = Object.values(pv).every(Boolean);
    const pe = {}, pb = {}, pSet = {};
    Object.keys(pv).forEach(k => { pe[k] = pT && !pv[k]; pb[k] = pe[k] ? red : grey; });
    ['title', 'cat', 'date', 'desc', 'city', 'addr', 'budget', 'phone', 'email'].forEach(k => { pSet[k] = (e) => { const val = e.target.value; this.setState(st => ({ pf: { ...st.pf, [k]: val } })); }; });
    const mine = s.myJobs.filter(m => (s.cat === null || m.cat === s.cat)).map(m => ({ cat: t.cats[m.cat][0], color: PAL[m.cat % 4], title: m.title, city: t.cities[m.city], meta: m.id ? { id: m.id, date: m.created, lang: s.lang } : null, price: fmt(m.budget) + ' Kč' + (m.per ? '/' + t.hr : ''), urgent: false, isNew: true, photo: m.photo, hasPhoto: !!m.photo, border: '#7B61FF', delay: '0ms', go: () => { if (m.id) window.location.href = '/job/' + m.id; } }));
    const I = s.inv, idg = I.phone.replace(/\D/g, '');
    const iErrRaw = { name: I.name.trim().length < 2, email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(I.email.trim()), phone: !(/^(420)?\d{9}$/.test(idg) || (idg.length >= 10 && idg.length <= 13 && !idg.startsWith('420'))), ok: !I.ok };
    const iErr = Object.keys(iErrRaw).reduce((o, k) => { o[k] = s.invTried && iErrRaw[k]; return o; }, {});
    const jobsList = JOBS.map((j, i) => ({ j, i })).filter(x => KEEP.includes(x.i) && (s.cat === null || x.j[0] === s.cat) && (s.applied.city < 0 || x.j[1] === s.applied.city) && (!s.applied.q || t.jobs[x.i].toLowerCase().includes(s.applied.q) || t.cats[x.j[0]][0].toLowerCase().includes(s.applied.q)));
    // Úřad práce vacancies fill the feed below people's own listings. Always marked with their source.
    const filtered = s.cat !== null || !!s.applied.q || s.applied.city >= 0, titles = new Set();
    const vt = VT[s.lang], allVac = vt ? this.props.vacancies || [] : [];
    const vac = allVac.filter(v => (s.cat === null || v.cat === s.cat) && (s.applied.city < 0 || v.city === s.applied.city) && (!s.applied.q || (v.title[s.lang] + ' ' + v.original + ' ' + vt.cats[v.cat]).toLowerCase().includes(s.applied.q)))
      .filter(v => filtered || (!titles.has(v.title[s.lang]) && titles.add(v.title[s.lang]))).slice(0, 8)
      .map((v, n) => ({ cat: vt.cats[v.cat], color: PAL[v.cat % 4], title: v.title[s.lang], city: t.cities[v.city], meta: { id: v.id, date: v.date, label: vt.updated, lang: s.lang }, price: (pay(v, s.lang) || t.neg).replace(/(\d) (?=\d)/g, '$1\u00a0').replace(vt.from + ' ', vt.from + '\u00a0').replace('–', '– '), urgent: false, isNew: false, source: 'Úřad práce', hasPhoto: false, photo: '', border: '#262A40', delay: (n * 60) + 'ms', go: () => { countView(v.id); window.open(v.url, '_blank', 'noopener'); } }));
    return {
      t, noJobs: jobsList.length + mine.length + vac.length === 0, hasVacancies: vac.length > 0,
      vt, vacHref: '/' + s.lang + '/vakance' + (s.applied.city >= 0 ? '?city=' + Object.keys(CITY)[s.applied.city] : ''),
            langs: Object.keys(L).map(k => ({ lc: L[k].lc, name: L[k].name, on: s.lang === k, fg: s.lang === k ? '#FFFFFF' : '#A9AEC4', pick: () => { this.setState({ lang: k }); window.history.replaceState(null, '', homePath(k)); } })),
      langX: Object.keys(L).indexOf(s.lang) * 46,
      slotY: (s.word % 6) * 1.15,
      popular: [1, 2, 5, 3].map(i => ({ name: t.cats[i][0], pick: () => { this.setState({ cat: i }); go('jobs'); } })),
      stickers: [[1, '0px', '70px', '-6deg', '6s', '0s', '#FFFFFF', '#0B0D17'], [5, '100px', '210px', '5deg', '7s', '.8s', '#D4FF3A', '#0B0D17'], [6, '20px', '350px', '-3deg', '6.5s', '1.6s', '#7B61FF', '#FFFFFF']].map(a => ({ cat: t.cats[a[0]][0], title: t.cats[a[0]][1], city: t.stickCta, price: '→', x: a[1], y: a[2], r: a[3], dur: a[4], delay: a[5], bg: a[6], fg: a[7] })),
      indX: shown * 104,
      leaveNav: () => this.setState({ hover: null }),
      navItems: t.nav.map((lab, i) => ({ label: lab, hasMenu: i === 0, rot: s.mega && i === 0 ? 180 : 0, color: shown === i ? '#0B0D17' : '#C9CDE0', enter: () => this.setState({ hover: i }), click: () => { if (i === 0) this.setState({ mega: !s.mega }); else { this.setState({ active: i, mega: false }); go(SEC[i]); } } })),
      renoHref: renoPath(s.lang),
      seoLinks: [
        { title: LABELS[s.lang].services, links: [...Object.keys(SERVICES).map(k => ({ href: `/${s.lang}/${k}`, label: LABELS[s.lang][k] })), { href: renoPath(s.lang), label: LABELS[s.lang].rekonstrukce }] },
        { title: LABELS[s.lang].cities, links: Object.keys(CITY).map(k => ({ href: `/${s.lang}/${k}`, label: LABELS[s.lang][k] })) },
      ],
      megaOpen: s.mega,
      cats: t.cats.map((c, i) => ({ name: c[0], hint: c[1], icon: ICONS[i], color: PAL[i % 4], num: String(i + 1).padStart(2, '0'), delay: (i * 45) + 'ms', pick: () => { this.setState({ cat: i, mega: false, active: 1 }); go('jobs'); } })),
      mobileOpen: s.mobile, toggleMobile: () => this.setState({ mobile: !s.mobile }),
      mobItems: t.nav.map((lab, i) => ({ label: lab, num: '0' + (i + 1), go: () => { this.setState({ mobile: false, active: i }); setTimeout(() => go(SEC[i]), 50); }, delay: (80 + i * 70) + 'ms' })),
      marquee: [...t.cats.map(c => c[0]), ...t.cats.map(c => c[0])],
      cityList: t.cities.slice(0, 5).map((c, i) => ({ v: String(i), label: c })),
      query: s.query, cityQ: s.cityQ,
      setQuery: (e) => this.setState({ query: e.target.value }), setCityQ: (e) => this.setState({ cityQ: e.target.value }),
      doSearch: (e) => { e.preventDefault(); this.setState({ applied: { q: s.query.trim().toLowerCase(), city: +s.cityQ }, active: 1 }); go('jobs'); },
      resetFilters: () => this.setState({ cat: null, query: '', cityQ: '-1', applied: { q: '', city: -1 } }),
      hasFilter: s.cat !== null || !!s.applied.q || s.applied.city >= 0,
      goCats: () => { this.setState({ mega: false }); go('cats'); },
      pros: PROS.map((p, i) => ({ name: t.pros[i][0], spec: t.pros[i][1], ini: t.pros[i][0][0], city: t.cities[p[1]], langs: p[2], color: PAL[p[0] % 4], delay: (i * 80) + 'ms' })),
      noPros: PROS.length === 0, emptyText: (s.cat !== null || s.applied.q || s.applied.city >= 0) && (s.myJobs.length || allVac.length) ? t.nothing : t.noJobs,
      footLinks: t.footer.map(f => ({ label: f[1], open: () => this.setState({ info: f[0] }) })),
      copyLine: t.copy,
      loaderOn: s.loader !== 'off', loaderOpacity: s.loader === 'on' ? 1 : 0,
      bricks: BRICKS,
      feats: t.feats.map((f, i) => ({ label: f, icon: FEAT_ICONS[i] })),
      investOpen: s.invest, openInvest: () => this.setState({ invest: true, mobile: false, mega: false }), closeInvest: () => this.setState({ invest: false }),
      invYouL: t.invYouL.map((x, i) => ({ text: x, delay: (i * 80) + 'ms' })), invWeL: t.invWeL.map((x, i) => ({ text: x, delay: (200 + i * 80) + 'ms' })),
      invSteps: t.invSteps.map((x, i) => ({ num: '0' + (i + 1), title: x[0], text: x[1], delay: (i * 120) + 'ms' })),
      inv: s.inv, invForm: !s.invSent, invSent: s.invSent,
      iSet: ['name', 'email', 'phone', 'city', 'msg'].reduce((o, k) => { o[k] = (e) => { const val = e.target.value; this.setState(st => ({ inv: { ...st.inv, [k]: val } })); }; return o; }, {}),
      iErr: iErr, iBorder: Object.keys(iErr).reduce((o, k) => { o[k] = iErr[k] ? red : '#D8DCE8'; return o; }, {}),
      invCountOpts: t.invCountOpts.map((l, i) => ({ label: l, on: s.inv.count === i, bg: s.inv.count === i ? '#0B0D17' : '#FFFFFF', fg: s.inv.count === i ? '#FFFFFF' : '#0B0D17', pick: () => this.setState(st => ({ inv: { ...st.inv, count: i } })) })),
      togInvOk: () => this.setState(st => ({ inv: { ...st.inv, ok: !st.inv.ok } })),
      sendInv: (e) => { e.preventDefault(); if (Object.values(iErrRaw).some(Boolean)) this.setState({ invTried: true }); else this.sendLead(); },
      invAgain: () => this.setState({ invSent: false, invTried: false, inv: { name: '', email: '', phone: '', city: '0', count: 0, msg: '', ok: false } }),
      openPrivacy: (e) => { e.preventDefault(); this.setState({ info: 'privacy' }); },
      faqItems: t.faq.map((q, i) => ({ q: q[0], a: q[1], open: s.faq === i, rot: s.faq === i ? 45 : 0, bg: s.faq === i ? '#D4FF3A' : '#151827', fg: s.faq === i ? '#0B0D17' : '#FFFFFF', toggle: () => this.setState({ faq: s.faq === i ? null : i }) })),
      infoOpen: !!s.info, infoTitle: s.info ? t.pages[s.info][0] : '', infoParas: s.info ? t.pages[s.info][1] : [], closeInfo: () => this.setState({ info: null }),
      openTerms: (e) => { e.preventDefault(); this.setState({ info: 'terms' }); }, openPriv: (e) => { e.preventDefault(); this.setState({ info: 'privacy' }); }, openRules: (e) => { e.preventDefault(); this.setState({ info: 'rules' }); },
      chips: [null, 0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ name: i === null ? t.all : t.cats[i][0], bg: i === s.cat ? '#D4FF3A' : 'transparent', fg: i === s.cat ? '#0B0D17' : '#FFFFFF', border: i === s.cat ? '#D4FF3A' : '#333852', pick: () => this.setState({ cat: i }) })),
      jobs: mine.concat(jobsList.map((x, n) => { const j = x.j; return { cat: t.cats[j[0]][0], color: PAL[j[0] % 4], title: t.jobs[x.i], city: t.cities[j[1]] + DISTRICT[x.i], when: t.when[j[2]], price: j[4] === 'neg' ? t.neg : fmt(j[3]) + ' Kč' + (j[4] === 'h' ? '/' + t.hr : ''), urgent: j[5], delay: (n * 60) + 'ms' , go: () => this.open('worker'), isNew: false, hasPhoto: false, photo: '', border: '#262A40' }; }), vac),
      steps: t.steps.map((st, i) => ({ num: '0' + (i + 1), title: st[0], text: st[1], delay: (i * 150) + 'ms', bg: ['#D4FF3A', '#7B61FF', '#FFFFFF'][i], fg: ['#0B0D17', '#FFFFFF', '#0B0D17'][i] })),
      openLogin: () => this.open(null, 'login'), openCustomer: () => this.postAd(), openWorker: () => this.open('worker'), openSignup: () => this.open(null),
      authOpen: s.auth, closeAuth: () => this.setState({ auth: false }), stop: (e) => e.stopPropagation(),
      progress: [12, 50, 82, 100][s.step] || 100,
      showSteps: s.step !== 'login' && !(s.step === 3 && s.loggedIn), isLogin: s.step === 'login',
      modalTitle: s.step === 'login' || (s.step === 3 && s.loggedIn) ? t.loginT : t.regTitle,
      toLogin: () => this.setState({ step: 'login', loginTried: false, authError: '' }), toSignup: () => this.setState({ step: 0, loggedIn: false, authError: '' }),
      setEmail: set('email'),
      lEmailErr: s.loginTried && !v.email, lEmailBorder: s.loginTried && !v.email ? red : grey, lPwErr: s.loginTried && !f.pw, lPwBorder: s.loginTried && !f.pw ? red : grey,
      doLogin: (e) => { e.preventDefault(); if (v.email && f.pw) this.logIn(); else this.setState({ loginTried: true }); },
      googleLogin: () => { if (supabase) supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }); },
      forgot: async () => { if (!v.email) { this.setState({ loginTried: true }); return; } if (supabase) await supabase.auth.resetPasswordForEmail(f.email.trim(), { redirectTo: window.location.origin + '/reset' }); this.setState({ forgotSent: true }); }, forgotLabel: s.forgotSent ? t.forgotSent : t.forgot,
      resend: () => this.setState({ resent: true }), resendLabel: s.resent ? t.resent : t.resend,
      doneTitle: s.emailSent ? t.checkMailT : (s.loggedIn ? t.welcome : t.doneT),
      pendingPost: s.pendingPost && s.step !== 3,
      doneBtnLabel: s.pendingPost && !s.emailSent ? t.toPost : t.doneBtn,
      finishAuth: () => { const p = s.pendingPost && !s.emailSent; this.setState({ auth: false, pendingPost: false }); if (p) setTimeout(() => this.openPost(), 30); },
      noUser: !s.user, hasUser: !!s.user, userIni: s.user ? (s.user.name || '?')[0].toUpperCase() : '',
      userName: s.user ? s.user.name : '', userEmail: s.user ? s.user.email : '', userFirst: s.user ? String(s.user.name || '').split(/[\s@]/)[0] : '',
      userMenu: !!s.userMenu, isAdmin: !!s.isAdmin, x: XTRA[s.lang] || XTRA.uk,
      toggleUserMenu: () => this.setState(st => ({ userMenu: !st.userMenu })), closeUserMenu: () => this.setState({ userMenu: false }),
      openPostMenu: () => { this.setState({ userMenu: false }); this.postAd(); },
      logout: () => { if (supabase) supabase.auth.signOut(); this.setState({ user: null, userMenu: false, isAdmin: false, mobile: false }); },
      postOpen: !!s.post, postForm: s.post === 'form', postDone: s.post === 'done', closePost: () => this.setState({ post: null }),
      pf: s.pf, pSet: pSet, pb: pb, pe: pe,
      descCount: s.pf.desc.length, descErrText: pe.desc ? t.eDesc : '',
      catOpts: t.cats.map((c, i) => ({ v: String(i), label: c[0] })),
      perOpts: t.pPer.map((l, i) => ({ label: l, on: s.pf.per === i, bg: s.pf.per === i ? '#0B0D17' : 'transparent', fg: s.pf.per === i ? '#FFFFFF' : '#0B0D17', pick: () => this.setState(st => ({ pf: { ...st.pf, per: i } })) })),
      togRules: () => this.setState(st => ({ pf: { ...st.pf, rules: !st.pf.rules } })),
      photoList: s.photos.map((u, i) => ({ url: u, remove: () => this.setState(st => ({ photos: st.photos.filter((_, k) => k !== i), photoFiles: st.photoFiles.filter((_, k) => k !== i) })) })),
      canAddPhoto: s.photos.length < 6,
      addPhotos: (e) => { const fs = Array.from(e.target.files || []).filter(x => /^image\//.test(x.type) && x.size <= 8 * 1024 * 1024); const urls = fs.map(x => URL.createObjectURL(x)); e.target.value = ''; this.setState(st => ({ photos: [...st.photos, ...urls].slice(0, 6), photoFiles: [...st.photoFiles, ...fs].slice(0, 6) })); },
      publish: (e) => { e.preventDefault(); if (!pOk) { this.setState({ pTried: true }); return; } if (!s.busy) this.publishJob(); },
      seeFeed: () => { this.setState({ post: null }); setTimeout(() => go('jobs'), 50); },
      stepLbls: t.stepNames.map((n, i) => ({ label: n, color: i <= s.step ? '#3B3BF5' : '#8A90A6' })),
      isRole: s.step === 0, isData: s.step === 1, isVerify: s.step === 2, isDone: s.step === 3,
      roles: [['customer', t.customer, t.customerSub, 'З', '#3B3BF5', '#FFFFFF'], ['worker', t.worker, t.workerSub, 'М', '#D4FF3A', '#0B1020']].map((r, i) => ({ title: r[1], sub: r[2], mark: s.lang === 'uk' ? r[3] : (i ? 'P' : 'C'), iconBg: r[4], iconFg: r[5], delay: (i * 80) + 'ms', border: s.role === r[0] ? '#3B3BF5' : '#E1E4EE', bg: s.role === r[0] ? '#F4F5FF' : '#FFFFFF', pick: () => this.setState({ role: r[0], step: 1, tried: false }) })),
      roleName: isW ? t.worker : t.customer, isWorker: isW,
      submit: (e) => { e.preventDefault(); if (!allOk) { this.setState({ tried: true }); return; } if (!s.busy) this.signUp(); },
      back: () => this.setState({ step: Math.max(0, s.step - 1) }),
      form: f,
      fields: fieldDefs.map(d => { const bad = tr && !v[d[0]]; return { label: d[1], type: d[2], ac: d[3], ph: d[4], value: f[d[0]], change: set(d[0]), hasErr: bad, err: d[5], border: bad ? red : grey }; }),
      cityOpts: t.cities.map((c, i) => ({ v: String(i), label: c })), setCity: set('city'),
      legalOpts: t.legalOpts.map((l, i) => ({ label: l, on: s.legal === i, ...pill(s.legal === i), pick: () => this.setState({ legal: i }) })),
      needIco: s.legal !== 0, setIco: (e) => { const val = e.target.value.replace(/\D/g, '').slice(0, 8); this.setState(st => ({ form: { ...st.form, ico: val } })); },
      icoErr: tr && !v.ico, icoBorder: tr && !v.ico ? red : (icoOk(f.ico) ? '#18A957' : grey),
      rtwOpts: t.rtwOpts.map((o, i) => ({ v: String(i), label: o })), setRtw: set('rtw'), rtwErr: tr && !v.rtw, rtwBorder: tr && !v.rtw ? red : grey,
      svcChips: t.cats.map((c, i) => { const on = s.svc.includes(i); return { label: c[0], on, bg: on ? '#3B3BF5' : '#FFFFFF', fg: on ? '#FFFFFF' : '#0B1020', border: on ? '#3B3BF5' : grey, pick: () => this.setState(st => ({ svc: st.svc.includes(i) ? st.svc.filter(x => x !== i) : [...st.svc, i] })) }; }),
      svcErr: tr && !v.svc,
      pwType: s.pwShow ? 'text' : 'password', togglePw: () => this.setState({ pwShow: !s.pwShow }), setPw: set('pw'), pwBorder: tr && !v.pw ? red : grey,
      pwHints: t.pwHints.map((h, i) => ({ label: h, color: pwChecks[i] ? '#137A3F' : (tr ? '#B3261E' : '#6B7186'), dot: pwChecks[i] ? '#18A957' : '#C9CDDA' })),
      togTerms: tog('terms'),
      consents: consents.map(c => ({ label: c.label, star: c.star, on: f[c.k], toggle: tog(c.k) })),
      consentErr: tr && !v.consent,
      setCode: (e) => { const val = e.target.value.replace(/\D/g, '').slice(0, 6); this.setState(st => ({ form: { ...st.form, code: val } })); },
      codeErr: s.codeTried && f.code.length !== 6, codeBorder: s.codeTried && f.code.length !== 6 ? red : grey,
      verify: (e) => { e.preventDefault(); if (f.code.length === 6) this.setState({ step: 3, user: { name: f.name, email: f.email.trim(), phone: f.phone } }); else this.setState({ codeTried: true }); },
      doneText: s.emailSent ? t.checkMailS + (s.pendingPost ? t.checkMailPost : '') : (s.loggedIn ? t.welcomeSub : (isW ? t.doneWork : t.doneCust)),
      authError: s.authError, googleOn: !!supabase && GOOGLE_ON, busy: s.busy, busyOpacity: s.busy ? 0.6 : 1, publishLabel: s.busy ? t.publishing : t.pPublish + ' →', pError: s.pError, invError: s.invError
    };
  }

  render() {
    const V = this.renderVals();
    return (
<div id="top" style={css(`position: relative; min-height: 100vh; background-color: #0B0D17; background-image: radial-gradient(#1C2135 1.2px, transparent 1.2px); background-size: 26px 26px; color: #FFFFFF; font-family: var(--font-manrope), system-ui, sans-serif; overflow-x: clip`)}>
{/* HEADER */}
<header style={css(`position: sticky; top: 0; z-index: 30; padding: 14px 24px 0`)}>
<div className="glass" style={css(`max-width: 1240px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 8px; background: #151827; border: 1px solid rgba(255,255,255,.08); border-radius: 22px; padding: 10px 10px 10px 18px; box-shadow: 0 12px 40px rgba(0,0,0,.35)`)}>
<a href="#top" className="ic" style={css(`display: flex; align-items: center; gap: 10px; text-decoration: none; color: #FFFFFF`)}>
<svg className="" width="42" height="42" viewBox="0 0 40 40" aria-hidden="true" style={css(`flex: none; overflow: visible`)}><rect width="40" height="40" rx="12" fill="#D4FF3A"></rect><path d="M10.5 7.5V20a9.5 9.5 0 0 0 19 0V7.5" fill="none" stroke="#0B0D17" strokeWidth="7" strokeLinecap="round"></path><g className="pin" style={css(`transform-origin: 20px 18px`)}><g transform="translate(13.4 11.75) scale(.55)"><path d="M12 1a9.5 9.5 0 0 1 9.5 9.5C21.5 17.2 12 25 12 25S2.5 17.2 2.5 10.5A9.5 9.5 0 0 1 12 1z" fill="#7B61FF"></path><circle cx="12" cy="10.5" r="3.8" fill="#D4FF3A"></circle></g></g></svg>
<span className="wm" style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.5px`)}>Úkol<span style={css(`color: #D4FF3A`)}>Hub</span></span>
</a>
<nav className="desk" aria-label="Menu" onMouseLeave={V.leaveNav} style={css(`position: relative; display: flex; padding: 5px; background: #1C2033; border-radius: 16px`)}>
<div className="ind" aria-hidden="true" style={css(`position: absolute; top: 5px; left: 5px; width: 104px; height: 42px; border-radius: 12px; background: #D4FF3A; transform: translateX(${V.indX}px)`)}></div>
{(V.navItems || []).map((item, $index) => (<React.Fragment key={$index}>
<button className="nav-i" onMouseEnter={item.enter} onClick={item.click} style={css(`position: relative; width: 104px; height: 42px; border: 0; background: transparent; font: 700 13.5px var(--font-manrope), sans-serif; color: ${item.color}; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px`)}>{item.label}{item.hasMenu ? (<><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true" style={css(`transition: transform .4s; transform: rotate(${item.rot}deg)`)}><path d="m6 9 6 6 6-6"></path></svg></>) : null}</button>
</React.Fragment>))}
</nav>
<div style={css(`display: flex; align-items: center; gap: 8px`)}>
<div role="group" aria-label={V.t.langAria} style={css(`position: relative; display: flex; padding: 4px; background: #1C2033; border-radius: 14px`)}>
<div className="ind" aria-hidden="true" style={css(`position: absolute; top: 4px; left: 4px; width: 46px; height: 38px; border-radius: 10px; background: #7B61FF; transform: translateX(${V.langX}px)`)}></div>
{(V.langs || []).map((l, $index) => (<React.Fragment key={$index}><button className="lng" onClick={l.pick} aria-pressed={l.on} title={l.name} style={css(`position: relative; width: 46px; height: 38px; border: 0; background: transparent; color: ${l.fg}; font: 800 13px var(--font-manrope), sans-serif; cursor: pointer`)}>{l.lc}</button></React.Fragment>))}
</div>
<a className="desk" href={V.renoHref} style={css(`height: 46px; padding: 0 12px; border-radius: 12px; background: linear-gradient(90deg,#D4FF3A,#B9ADFF,#7B61FF,#D4FF3A); background-size: 200% 100%; animation: shine 4s linear infinite; color: #0B0D17; font: 800 14px var(--font-manrope), sans-serif; text-decoration: none; display: flex; align-items: center; gap: 7px; white-space: nowrap; box-shadow: 0 8px 24px rgba(123,97,255,.35)`)}>🔨 {V.x.reno}</a><button className="desk cta" onClick={V.openInvest} style={css(`height: 46px; padding: 0 14px; border-radius: 12px; border: 1.5px solid #D4FF3A; background: transparent; color: #D4FF3A; font: 800 14px var(--font-manrope), sans-serif; cursor: pointer; display: flex; align-items: center; gap: 7px`)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"></path><path d="M15 7h6v6"></path></svg>{V.t.invBtn}</button>
{V.noUser ? (<><button className="desk" onClick={V.openLogin} style={css(`height: 46px; padding: 0 16px; border-radius: 12px; border: 1px solid #333852; background: transparent; font: 700 14px var(--font-manrope), sans-serif; color: #FFFFFF; cursor: pointer`)}>{V.t.login}</button></>) : null}
{V.hasUser ? (<><div className="desk" onMouseLeave={V.closeUserMenu} style={css(`position: relative`)}><button onClick={V.toggleUserMenu} aria-expanded={V.userMenu} style={css(`height: 46px; padding: 0 12px 0 6px; border-radius: 12px; border: 1px solid #333852; background: transparent; font: 700 14px var(--font-manrope), sans-serif; color: #FFFFFF; cursor: pointer; display: flex; align-items: center; gap: 8px; animation: pop .4s both`)}><span style={css(`width: 34px; height: 34px; border-radius: 10px; background: #D4FF3A; color: #0B0D17; display: flex; align-items: center; justify-content: center; font: 800 14px var(--font-unbounded), sans-serif`)}>{V.userIni}</span><span style={css(`max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`)}>{V.userFirst}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></button>
{V.userMenu ? (<div style={css(`position: absolute; right: 0; top: 52px; min-width: 240px; background: #FFFFFF; color: #0B0D17; border-radius: 16px; padding: 8px; box-shadow: 0 24px 60px rgba(0,0,0,.45); z-index: 60; animation: drop .25s both; display: flex; flex-direction: column`)}><div style={css(`padding: 10px 12px 12px; border-bottom: 1px solid #E6E8F0; margin-bottom: 6px`)}><div style={css(`font: 800 15px var(--font-manrope), sans-serif`)}>{V.userName}</div><div style={css(`font: 500 13px var(--font-manrope), sans-serif; color: #5B6078; overflow: hidden; text-overflow: ellipsis`)}>{V.userEmail}</div></div>
<button onClick={V.openPostMenu} style={css(`text-align: left; border: 0; background: transparent; padding: 11px 12px; border-radius: 10px; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; color: #0B0D17`)}>{V.t.post}</button>
<a href="/my" style={css(`padding: 11px 12px; border-radius: 10px; font: 700 14px var(--font-manrope), sans-serif; color: #0B0D17; text-decoration: none`)}>{V.x.my}</a>{V.isAdmin ? (<a href="/admin" style={css(`padding: 11px 12px; border-radius: 10px; font: 700 14px var(--font-manrope), sans-serif; color: #3B3BF5; text-decoration: none`)}>{V.x.admin}</a>) : null}
<button onClick={V.logout} style={css(`text-align: left; border: 0; background: transparent; padding: 11px 12px; border-radius: 10px; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; color: #B3261E`)}>{V.t.logout}</button></div>) : null}</div></>) : null}
<button className="desk cta" onClick={V.openCustomer} style={css(`height: 46px; padding: 0 14px; border-radius: 12px; border: 0; background: #7B61FF; color: #FFFFFF; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; white-space: nowrap`)}>{V.t.post}</button>
{V.hasUser ? (<button className="burger" aria-label={V.userName} onClick={V.toggleMobile} style={css(`width: 46px; height: 46px; border-radius: 12px; border: 1px solid #333852; background: transparent; align-items: center; justify-content: center; cursor: pointer; padding: 0`)}><span style={css(`width: 34px; height: 34px; border-radius: 10px; background: #D4FF3A; color: #0B0D17; display: flex; align-items: center; justify-content: center; font: 800 14px var(--font-unbounded), sans-serif`)}>{V.userIni}</span></button>) : null}
<button className="burger" aria-label={V.t.menu} onClick={V.toggleMobile} style={css(`width: 46px; height: 46px; border-radius: 12px; border: 0; background: #D4FF3A; align-items: center; justify-content: center; cursor: pointer`)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0B0D17" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h16"></path></svg></button>
</div>
</div>
{/* MEGA MENU */}
{V.megaOpen ? (<>
<div style={css(`max-width: 1240px; margin: 10px auto 0; background: #FFFFFF; color: #0B0D17; border-radius: 22px; padding: 22px; box-shadow: 0 30px 70px rgba(0,0,0,.5); animation: drop .4s cubic-bezier(.2,.8,.2,1) both; position: absolute; left: 24px; right: 24px`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 16px`)}><span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 700; font-size: 18px`)}>{V.t.catTitle}</span><button onClick={V.goCats} style={css(`border: 0; background: transparent; cursor: pointer; font: 700 14px var(--font-manrope), sans-serif; color: #3B3BF5; padding: 10px 0`)}>{V.t.allCats}</button></div>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px`)}>
{(V.cats || []).map((c, $index) => (<React.Fragment key={$index}>
<button className="tile" onClick={c.pick} style={css(`animation-delay: ${c.delay}; text-align: left; border: 0; border-radius: 16px; background: #F1F2F7; color: #0B0D17; padding: 16px 18px; display: flex; align-items: center; gap: 14px; cursor: pointer; font-family: var(--font-manrope), sans-serif`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-size: 13px; color: #0B0D17; background: ${c.color}; border-radius: 8px; padding: 6px 8px`)}>{c.num}</span>
<span style={css(`flex: 1; display: flex; flex-direction: column; gap: 2px`)}><span style={css(`font-weight: 700; font-size: 16px`)}>{c.name}</span><span style={css(`font-size: 13px; opacity: .7`)}>{c.hint}</span></span>
<svg className="arr" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
</button>
</React.Fragment>))}
</div>
</div>
</>) : null}
{/* MOBILE MENU */}
{V.mobileOpen ? (<>
<div style={css(`position: fixed; inset: 0; z-index: 50; background: #7B61FF; color: #FFFFFF; padding: 24px; display: flex; flex-direction: column; gap: 6px; animation: drop .35s ease both; overflow-y: auto`)}>
<button aria-label={V.t.close} onClick={V.toggleMobile} style={css(`align-self: flex-end; width: 48px; height: 48px; border-radius: 14px; border: 0; background: #D4FF3A; cursor: pointer; display: flex; align-items: center; justify-content: center`)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B0D17" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
{(V.mobItems || []).map((m, $index) => (<React.Fragment key={$index}>
<button onClick={m.go} style={css(`animation: rise .55s cubic-bezier(.2,.8,.2,1) both; animation-delay: ${m.delay}; color: #FFFFFF; background: transparent; border: 0; border-bottom: 2px solid rgba(255,255,255,.25); text-align: left; cursor: pointer; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 34px; padding: 14px 0; display: flex; justify-content: space-between; align-items: center`)}>{m.label}<span style={css(`font-size: 14px; color: #D4FF3A`)}>{m.num}</span></button>
</React.Fragment>))}
<a href={V.renoHref} style={css(`margin-top: 16px; height: 56px; border-radius: 16px; background: linear-gradient(90deg,#D4FF3A,#B9ADFF,#7B61FF,#D4FF3A); background-size: 200% 100%; animation: shine 4s linear infinite; color: #0B0D17; font: 800 16px var(--font-manrope), sans-serif; display: flex; align-items: center; justify-content: center; text-decoration: none`)}>🔨 {V.x.renoLong} →</a><button onClick={V.openInvest} style={css(`height: 56px; border-radius: 16px; border: 2px solid #D4FF3A; background: #D4FF3A; color: #0B0D17; font: 800 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.invBtn} →</button>
{V.noUser ? (<button onClick={V.openLogin} style={css(`height: 56px; border-radius: 16px; border: 2px solid #FFFFFF; background: transparent; color: #FFFFFF; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.login} / {V.t.regTitle}</button>) : (<><div style={css(`display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 16px; border: 2px solid rgba(255,255,255,.35); color: #FFFFFF`)}><span style={css(`width: 40px; height: 40px; border-radius: 12px; background: #D4FF3A; color: #0B0D17; display: flex; align-items: center; justify-content: center; font: 800 16px var(--font-unbounded), sans-serif; flex: none`)}>{V.userIni}</span><span style={css(`display: flex; flex-direction: column; min-width: 0; flex: 1`)}><b style={css(`font: 800 16px var(--font-manrope), sans-serif; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`)}>{V.userName}</b><span style={css(`font: 500 13px var(--font-manrope), sans-serif; opacity: .8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`)}>{V.userEmail}</span></span><button onClick={V.logout} style={css(`border: 0; background: transparent; color: #FFFFFF; font: 700 14px var(--font-manrope), sans-serif; text-decoration: underline; cursor: pointer; flex: none`)}>{V.t.logout}</button></div><a href="/my" style={css(`height: 56px; border-radius: 16px; background: #D4FF3A; color: #0B0D17; font: 800 16px var(--font-manrope), sans-serif; display: flex; align-items: center; justify-content: center; text-decoration: none`)}>{V.x.my}</a>{V.isAdmin ? (<a href="/admin" style={css(`height: 56px; border-radius: 16px; border: 2px solid #FFFFFF; color: #FFFFFF; font: 700 16px var(--font-manrope), sans-serif; display: flex; align-items: center; justify-content: center; text-decoration: none`)}>{V.x.admin}</a>) : null}</>)}
<button onClick={V.openCustomer} style={css(`height: 56px; border-radius: 16px; border: 0; background: #0B0D17; color: #D4FF3A; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.post}</button>
</div>
</>) : null}
</header>
{/* HERO */}
<section style={css(`position: relative; padding: 64px 24px 56px`)}>
<div aria-hidden="true" style={css(`position: absolute; left: -120px; top: -60px; width: 520px; height: 520px; border-radius: 50%; background: radial-gradient(closest-side, rgba(123,97,255,.42), rgba(123,97,255,0)); will-change: transform; animation: drift 14s ease-in-out infinite; pointer-events: none`)}></div>
<div aria-hidden="true" style={css(`position: absolute; right: -80px; top: 160px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(closest-side, rgba(212,255,58,.2), rgba(212,255,58,0)); will-change: transform; animation: drift 18s ease-in-out infinite reverse; pointer-events: none`)}></div>
<svg aria-hidden="true" width="90" height="90" viewBox="0 0 100 100" style={css(`position: absolute; left: 46%; top: 30px; animation: spin 14s linear infinite`)}><path d="M50 0v100M0 50h100M15 15l70 70M85 15 15 85" stroke="#7B61FF" strokeWidth="10" strokeLinecap="round"></path></svg>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 40px; align-items: center`)}>
<div style={css(`flex: 999 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 24px`)}>
<span style={css(`align-self: flex-start; display: flex; align-items: center; gap: 8px; border: 1px solid #333852; border-radius: 99px; padding: 8px 14px; font-weight: 600; font-size: 14px; color: #C9CDE0; animation: rise .6s both`)}><span style={css(`width: 8px; height: 8px; border-radius: 50%; background: #D4FF3A; animation: pulse 1.6s infinite`)}></span>{V.t.badge}</span>
<h1 style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(40px, 5.4vw, 74px); line-height: 1.08; letter-spacing: -2px; animation: rise .7s .1s both`)}>{V.t.h1a}<br /><span style={css(`display: inline-block; height: 1.15em; overflow: hidden; vertical-align: bottom`)}><SlotWord words={V.t.words} /></span></h1>
<p style={css(`margin: 0; font-size: 19px; line-height: 1.55; color: #A9AEC4; max-width: 580px; animation: rise .7s .2s both`)}>{V.t.sub}</p>
<form onSubmit={V.doSearch} style={css(`display: flex; flex-wrap: wrap; gap: 8px; background: #FFFFFF; border-radius: 20px; padding: 8px; max-width: 760px; animation: rise .7s .3s both; box-shadow: 8px 8px 0 #7B61FF`)}>
<label style={css(`flex: 1 1 260px; display: flex; align-items: center; gap: 10px; padding: 0 14px`)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B7186" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg><span className="sr">{V.t.q}</span><input value={V.query} onChange={V.setQuery} placeholder={V.t.q} style={css(`flex: 1; min-width: 0; border: 0; outline: none; font: 500 16px var(--font-manrope), sans-serif; height: 52px; background: transparent; color: #0B0D17`)} /></label>
<label style={css(`flex: 0 1 180px; display: flex; align-items: center; padding: 0 14px; border-left: 1.5px solid #E6E8F0`)}><span className="sr">{V.t.city}</span><select value={V.cityQ} onChange={V.setCityQ} style={css(`flex: 1; border: 0; outline: none; font: 600 15px var(--font-manrope), sans-serif; height: 52px; background: transparent; color: #0B0D17`)}><option value="-1">{V.t.allCz}</option>{(V.cityList || []).map((o, $index) => (<React.Fragment key={$index}><option value={o.v}>{o.label}</option></React.Fragment>))}</select></label>
<button type="submit" className="cta" style={css(`height: 52px; padding: 0 28px; border: 0; border-radius: 14px; background: #0B0D17; color: #D4FF3A; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.find}</button>
</form>
<div style={css(`display: flex; flex-wrap: wrap; gap: 8px; align-items: center; animation: rise .7s .4s both`)}>
<span style={css(`font-size: 14px; color: #A9AEC4`)}>{V.t.popular}</span>
{(V.popular || []).map((p, $index) => (<React.Fragment key={$index}><button className="chip" onClick={p.pick} style={css(`height: 36px; padding: 0 14px; border-radius: 99px; border: 1px solid #333852; background: transparent; color: #FFFFFF; font: 600 13px var(--font-manrope), sans-serif; cursor: pointer`)}>{p.name}</button></React.Fragment>))}
</div>
<div style={css(`display: flex; flex-wrap: wrap; gap: 10px 26px; animation: rise .7s .5s both`)}>
{(V.feats || []).map((ft, $index) => (<React.Fragment key={$index}><span style={css(`display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 700; color: #C9CDE0`)}><span style={css(`width: 30px; height: 30px; border-radius: 10px; background: rgba(212,255,58,.12); color: #D4FF3A; display: flex; align-items: center; justify-content: center`)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ft.icon}></path></svg></span>{ft.label}</span></React.Fragment>))}
</div>
</div>
<div className="hero-art" style={css(`flex: 1 1 380px; position: relative; height: 480px`)}>
<svg aria-hidden="true" viewBox="0 0 200 200" width="170" height="170" style={css(`position: absolute; right: 0; top: 0; animation: spin 18s linear infinite`)}><defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"></path></defs><circle cx="100" cy="100" r="98" fill="#D4FF3A"></circle><text style={css(`font: 800 15.5px var(--font-unbounded), sans-serif; letter-spacing: 2px`)} fill="#0B0D17"><textPath href="#circ">{V.t.ring}</textPath></text><path d="M100 70v60M70 100h60" stroke="#0B0D17" strokeWidth="10" strokeLinecap="round"></path></svg>
{(V.stickers || []).map((st, $index) => (<React.Fragment key={$index}>
<div className="stk" style={css(`position: absolute; left: ${st.x}; top: ${st.y}; width: 250px; --r: ${st.r}; animation: float ${st.dur} ease-in-out infinite; animation-delay: ${st.delay}; background: ${st.bg}; color: ${st.fg}; border-radius: 22px; padding: 18px; box-shadow: 0 20px 40px rgba(0,0,0,.4); display: flex; flex-direction: column; gap: 10px`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: center`)}><span style={css(`font-size: 12px; font-weight: 800; letter-spacing: .5px; text-transform: uppercase; opacity: .75`)}>{st.cat}</span><span style={css(`font: 700 15px var(--font-unbounded), sans-serif`)}>{st.price}</span></div>
<span style={css(`font-weight: 700; font-size: 17px; line-height: 1.3`)}>{st.title}</span>
<span style={css(`font-size: 13px; opacity: .75`)}>{st.city}</span>
</div>
</React.Fragment>))}
</div>
</div>
</section>
{/* TAPES */}
<div aria-hidden="true" style={css(`position: relative; overflow: hidden; padding: 34px 0 44px`)}>
<div style={css(`background: #D4FF3A; transform: rotate(-2.5deg); margin: 0 -40px; padding: 16px 0; overflow: hidden`)}>
<div style={css(`display: flex; gap: 36px; width: max-content; animation: marq 30s linear infinite; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 24px; color: #0B0D17; white-space: nowrap; text-transform: uppercase`)}>{(V.marquee || []).map((w, $index) => (<React.Fragment key={$index}><span>{w} ✺</span></React.Fragment>))}</div>
</div>
<div style={css(`background: #7B61FF; transform: rotate(2deg); margin: -26px -40px 0; padding: 16px 0; overflow: hidden`)}>
<div style={css(`display: flex; gap: 36px; width: max-content; animation: marq 34s linear infinite reverse; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 24px; color: #FFFFFF; white-space: nowrap; text-transform: uppercase`)}>{(V.marquee || []).map((w, $index) => (<React.Fragment key={$index}><span>{w} ●</span></React.Fragment>))}</div>
</div>
</div>
{/* CATEGORIES BENTO */}
<section id="cats" style={css(`padding: 40px 24px 24px`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px`)}>
<h2 className="rv" style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -1px`)}>{V.t.catTitle}</h2>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 14px`)}>
{(V.cats || []).map((c, $index) => (<React.Fragment key={$index}>
<button className="bento rv" onClick={c.pick} style={css(`text-align: left; min-height: 170px; border: 1px solid #262A40; border-radius: 24px; background: linear-gradient(160deg, #1A1E32, #121525); color: #FFFFFF; padding: 22px; display: flex; flex-direction: column; justify-content: space-between; gap: 18px; cursor: pointer; font-family: var(--font-manrope), sans-serif; animation: rise .6s both; animation-delay: ${c.delay}`)}>
<span style={css(`display: flex; justify-content: space-between; align-items: flex-start`)}><span className="bn" style={css(`width: 52px; height: 52px; border-radius: 16px; background: ${c.color}; color: #0B0D17; display: flex; align-items: center; justify-content: center`)}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={c.icon}></path></svg></span><span style={css(`margin-left: auto; margin-right: 12px; font: 700 13px var(--font-unbounded), sans-serif; opacity: .45`)}>{c.num}</span><svg className="arr" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>
<span style={css(`display: flex; flex-direction: column; gap: 4px`)}><span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 700; font-size: 20px`)}>{c.name}</span><span style={css(`font-size: 14px; opacity: .7`)}>{c.hint}</span></span>
</button>
</React.Fragment>))}
</div>
</div>
</section>
{/* LISTINGS */}
<section id="jobs" style={css(`padding: 56px 24px`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px`)}>
<div style={css(`display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px`)}>
<h2 className="rv" style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -1px`)}>{V.t.fresh}</h2>
<div style={css(`display: flex; flex-wrap: wrap; gap: 8px`)}>
{(V.chips || []).map((ch, $index) => (<React.Fragment key={$index}>
<button className="chip" onClick={ch.pick} style={css(`height: 40px; padding: 0 16px; border-radius: 99px; border: 1px solid ${ch.border}; background: ${ch.bg}; color: ${ch.fg}; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer`)}>{ch.name}</button>
</React.Fragment>))}
</div>
</div>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px`)}>
{(V.jobs || []).map((j, $index) => (<React.Fragment key={$index}>
<article className="card" onClick={j.go} style={css(`cursor: pointer; animation: rise .5s cubic-bezier(.2,.8,.2,1) both; animation-delay: ${j.delay}; background: linear-gradient(160deg, #1A1E32, #121525); border: 1px solid ${j.border}; border-radius: 24px; padding: 22px; display: flex; flex-direction: column; gap: 14px`)}>
{j.hasPhoto ? (<><img src={j.photo} alt="" style={css(`width: 100%; height: 150px; object-fit: cover; border-radius: 16px`)} /></>) : null}
<div style={css(`display: flex; justify-content: space-between; align-items: center; gap: 8px`)}>
<span style={css(`font-size: 12px; font-weight: 800; color: #0B0D17; background: ${j.color}; border-radius: 8px; padding: 5px 10px`)}>{j.cat}</span>
{j.isNew ? (<><span style={css(`font-size: 12px; font-weight: 800; color: #0B0D17; background: #FFFFFF; border-radius: 8px; padding: 5px 10px; animation: pop .5s both`)}>★ {V.t.newBadge}</span></>) : null}
{j.source ? (<><span style={css(`font-size: 12px; font-weight: 700; color: #C9CDE0; border: 1px solid #333852; border-radius: 8px; padding: 4px 9px`)}>{j.source}</span></>) : null}
{j.urgent ? (<><span style={css(`display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 800; color: #FF8A70`)}><span style={css(`width: 8px; height: 8px; border-radius: 50%; background: #FF6B4A; animation: pulse 1.1s infinite`)}></span>{V.t.urgent}</span></>) : null}
</div>
<h3 style={css(`margin: 0; font-size: 19px; line-height: 1.3; font-weight: 700`)}>{j.title}</h3>
<div style={css(`display: flex; align-items: center; gap: 6px; font-size: 14px; color: #A9AEC4`)}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"></path><circle cx="12" cy="9" r="2.5"></circle></svg>{j.city}{j.when ? ` · ${j.when}` : ''}</div>
{j.meta ? <PostMeta {...j.meta} /> : null}
<div style={css(`margin-top: auto; display: flex; justify-content: space-between; align-items: center; padding-top: 14px; border-top: 1px dashed #333852`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 700; font-size: ${j.source ? 16 : 18}px; color: #D4FF3A`)}>{j.price}</span>
<button onClick={(e) => { e.stopPropagation(); j.go(); }} className="cta" style={css(`height: 42px; padding: 0 14px; border-radius: 12px; border: 0; background: #FFFFFF; color: #0B0D17; font: 800 14px var(--font-manrope), sans-serif; cursor: pointer; display: flex; align-items: center; gap: 6px`)}>{j.source ? V.vt.open : V.t.respond}<svg className="arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
</div>
</article>
</React.Fragment>))}
</div>
{V.hasVacancies ? (<>
<div style={css(`display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px`)}>
<span style={css(`font-size: 14px; line-height: 1.5; color: #A9AEC4; max-width: 640px`)}>{V.vt.note}</span>
<a href={V.vacHref} className="cta" style={css(`height: 46px; padding: 0 20px; border-radius: 12px; border: 1px solid #333852; color: #FFFFFF; font: 800 15px var(--font-manrope), sans-serif; text-decoration: none; display: inline-flex; align-items: center`)}>{V.vt.all}</a>
</div>
</>) : null}
{V.noJobs ? (<>
<div style={css(`border: 1px dashed #333852; border-radius: 24px; padding: 40px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; animation: rise .4s both`)}><span style={css(`font-family: var(--font-unbounded), sans-serif; font-size: 20px; line-height: 1.35; max-width: 560px`)}>{V.emptyText}</span>{V.hasFilter ? (<><button onClick={V.resetFilters} className="cta" style={css(`height: 46px; padding: 0 20px; border-radius: 12px; border: 1px solid #333852; background: transparent; color: #FFFFFF; font: 800 15px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.reset}</button></>) : null}<button onClick={V.openCustomer} className="cta" style={css(`height: 50px; padding: 0 24px; border-radius: 14px; border: 0; background: #D4FF3A; color: #0B0D17; font: 800 15px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.post}</button></div>
</>) : null}
{V.hasFilter ? (<><button onClick={V.resetFilters} style={css(`align-self: flex-start; border: 0; background: transparent; color: #D4FF3A; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; padding: 8px 0`)}>✕ {V.t.reset}</button></>) : null}
</div>
</section>
{/* PROS */}
<section id="pros" style={css(`padding: 24px 24px 56px`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px`)}>
<h2 className="rv" style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -1px`)}>{V.t.proT}</h2>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 16px`)}>
{V.noPros ? (<>
<div style={css(`grid-column: 1 / -1; border: 1px dashed #333852; border-radius: 24px; padding: 40px 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; animation: rise .5s both`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-size: 20px; line-height: 1.35; max-width: 560px`)}>{V.t.noPros}</span>
<button onClick={V.openWorker} className="cta" style={css(`height: 50px; padding: 0 24px; border-radius: 14px; border: 0; background: #D4FF3A; color: #0B0D17; font: 800 15px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.ctaB} →</button>
</div>
</>) : null}
{(V.pros || []).map((pr, $index) => (<React.Fragment key={$index}>
<article className="card" style={css(`background: #151827; border: 1px solid #262A40; border-radius: 24px; padding: 22px; display: flex; flex-direction: column; gap: 14px; animation: rise .5s both; animation-delay: ${pr.delay}`)}>
<div style={css(`display: flex; align-items: center; gap: 14px`)}><span style={css(`width: 56px; height: 56px; border-radius: 18px; background: ${pr.color}; color: #0B0D17; display: flex; align-items: center; justify-content: center; font: 800 20px var(--font-unbounded), sans-serif`)}>{pr.ini}</span><span style={css(`display: flex; flex-direction: column; gap: 3px`)}><span style={css(`font-weight: 700; font-size: 18px`)}>{pr.name}</span><span style={css(`font-size: 14px; color: #A9AEC4`)}>{pr.city}</span></span></div>
<span style={css(`font-size: 15px; line-height: 1.5; color: #C9CDE0`)}>{pr.spec}</span>
<span style={css(`font-size: 13px; font-weight: 700; color: #A9AEC4`)}>{V.t.speaks}: {pr.langs}</span>
<button onClick={V.openCustomer} className="cta" style={css(`margin-top: auto; height: 44px; border-radius: 12px; border: 1px solid #333852; background: transparent; color: #FFFFFF; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.write}</button>
</article>
</React.Fragment>))}
</div>
</div>
</section>
{/* HOW IT WORKS */}
<section id="how" style={css(`padding: 24px 24px 56px`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 32px`)}>
<h2 className="rv" style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -1px`)}>{V.t.how}</h2>
<div style={css(`position: relative`)}>
<svg aria-hidden="true" className="desk" width="100%" height="20" preserveAspectRatio="none" viewBox="0 0 1000 20" style={css(`position: absolute; left: 0; top: 48px; z-index: 0`)}><path d="M60 10H940" stroke="#7B61FF" strokeWidth="3" strokeDasharray="10 10" style={css(`animation: dash 1.2s linear infinite`)}></path></svg>
<div style={css(`position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px`)}>
{(V.steps || []).map((s, $index) => (<React.Fragment key={$index}>
<div style={css(`display: flex; flex-direction: column; gap: 14px; animation: rise .6s both; animation-delay: ${s.delay}`)}>
<span style={css(`width: 116px; height: 116px; border-radius: 50%; background: ${s.bg}; color: ${s.fg}; display: flex; align-items: center; justify-content: center; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 38px; border: 6px solid #0B0D17`)}>{s.num}</span>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 700; font-size: 21px`)}>{s.title}</span>
<span style={css(`color: #A9AEC4; line-height: 1.6; font-size: 16px; max-width: 340px`)}>{s.text}</span>
</div>
</React.Fragment>))}
</div>
</div>
</div>
</section>
{/* INVESTORS PAGE */}
{V.investOpen ? (<>
<section id="invest" role="dialog" aria-modal="true" aria-label={V.t.invBtn} style={css(`position: fixed; inset: 0; z-index: 55; background: #0B0D17; overflow-y: auto; padding: 18px 24px 64px; animation: fade .3s both`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; animation: rise .5s cubic-bezier(.2,.8,.2,1) both`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #151827; border: 1px solid #262A40; border-radius: 22px; padding: 10px 10px 10px 18px`)}>
<span style={css(`display: flex; align-items: center; gap: 10px`)}><svg className="" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style={css(`flex: none; overflow: visible`)}><rect width="40" height="40" rx="12" fill="#D4FF3A"></rect><path d="M10.5 7.5V20a9.5 9.5 0 0 0 19 0V7.5" fill="none" stroke="#0B0D17" strokeWidth="7" strokeLinecap="round"></path><g className="pin" style={css(`transform-origin: 20px 18px`)}><g transform="translate(13.4 11.75) scale(.55)"><path d="M12 1a9.5 9.5 0 0 1 9.5 9.5C21.5 17.2 12 25 12 25S2.5 17.2 2.5 10.5A9.5 9.5 0 0 1 12 1z" fill="#7B61FF"></path><circle cx="12" cy="10.5" r="3.8" fill="#D4FF3A"></circle></g></g></svg><span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 20px`)}>Úkol<span style={css(`color: #D4FF3A`)}>Hub</span> <span style={css(`color: #A9AEC4; font-weight: 500; font-size: 15px`)}>/ {V.t.invBtn}</span></span></span>
<button onClick={V.closeInvest} className="cta" style={css(`height: 46px; padding: 0 18px; border-radius: 12px; border: 0; background: #D4FF3A; color: #0B0D17; font: 800 14px var(--font-manrope), sans-serif; cursor: pointer`)}>← {V.t.back}</button>
</div>
<div style={css(`display: flex; flex-direction: column; gap: 14px; max-width: 820px`)}>
<span style={css(`align-self: flex-start; font-size: 13px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #0B0D17; background: #D4FF3A; border-radius: 99px; padding: 7px 14px`)}>{V.t.invKicker}</span>
<h2 style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(30px, 3.6vw, 48px); line-height: 1.1; letter-spacing: -1px`)}>{V.t.invT}</h2>
<p style={css(`margin: 0; font-size: 18px; line-height: 1.6; color: #A9AEC4`)}>{V.t.invS}</p>
</div>
<div style={css(`display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch`)}>
<div style={css(`flex: 1 1 320px; background: #FFFFFF; color: #0B0D17; border-radius: 28px; padding: 28px; display: flex; flex-direction: column; gap: 16px`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 22px`)}>{V.t.invYou}</span>
{(V.invYouL || []).map((y, $index) => (<React.Fragment key={$index}><div style={css(`display: flex; gap: 12px; align-items: flex-start; font-size: 16px; line-height: 1.45; animation: rise .5s both; animation-delay: ${y.delay}`)}><span style={css(`flex: none; width: 26px; height: 26px; border-radius: 8px; background: #EEF0F7; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px`)}>✓</span>{y.text}</div></React.Fragment>))}
</div>
<div aria-hidden="true" style={css(`flex: 0 0 auto; align-self: center; width: 72px; height: 72px; border-radius: 50%; background: #7B61FF; display: flex; align-items: center; justify-content: center; font: 800 34px var(--font-unbounded), sans-serif; color: #FFFFFF; animation: spin 10s linear infinite`)}>+</div>
<div style={css(`flex: 1.3 1 360px; background: #D4FF3A; color: #0B0D17; border-radius: 28px; padding: 28px; display: flex; flex-direction: column; gap: 16px`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 22px`)}>{V.t.invWe}</span>
{(V.invWeL || []).map((w, $index) => (<React.Fragment key={$index}><div style={css(`display: flex; gap: 12px; align-items: flex-start; font-size: 16px; line-height: 1.45; font-weight: 600; animation: rise .5s both; animation-delay: ${w.delay}`)}><span style={css(`flex: none; width: 26px; height: 26px; border-radius: 8px; background: #0B0D17; color: #D4FF3A; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px`)}>✓</span>{w.text}</div></React.Fragment>))}
</div>
</div>
<div style={css(`display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start`)}>
<div style={css(`flex: 1 1 420px; display: flex; flex-direction: column; gap: 18px`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 700; font-size: 22px`)}>{V.t.invStepsT}</span>
{(V.invSteps || []).map((is, $index) => (<React.Fragment key={$index}>
<div style={css(`display: flex; gap: 16px; align-items: flex-start; animation: rise .5s both; animation-delay: ${is.delay}`)}><span style={css(`flex: none; width: 52px; height: 52px; border-radius: 16px; border: 2px solid #7B61FF; color: #B9A8FF; display: flex; align-items: center; justify-content: center; font: 800 16px var(--font-unbounded), sans-serif`)}>{is.num}</span><span style={css(`display: flex; flex-direction: column; gap: 4px; padding-top: 4px`)}><span style={css(`font-weight: 800; font-size: 17px`)}>{is.title}</span><span style={css(`color: #A9AEC4; line-height: 1.5`)}>{is.text}</span></span></div>
</React.Fragment>))}
<p style={css(`margin: 6px 0 0; font-size: 13px; line-height: 1.55; color: #8A90A6; max-width: 520px`)}>{V.t.invNote}</p>
</div>
<div style={css(`flex: 1 1 440px; background: #FFFFFF; color: #0B0D17; border-radius: 28px; padding: 28px; box-sizing: border-box; box-shadow: 10px 10px 0 #7B61FF`)}>
{V.invForm ? (<>
<form onSubmit={V.sendInv} noValidate={true} style={css(`display: flex; flex-direction: column; gap: 14px`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 22px`)}>{V.t.invFormT}</span>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.invName} *<input className="fld" value={V.inv.name} onChange={V.iSet.name} autoComplete="organization" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.iBorder.name}`)} />{V.iErr.name ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.req}</span></>) : null}</label>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px`)}>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.email} *<input className="fld" type="email" value={V.inv.email} onChange={V.iSet.email} autoComplete="email" placeholder="name@email.cz" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.iBorder.email}`)} />{V.iErr.email ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.email}</span></>) : null}</label>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.phone} *<input className="fld" type="tel" value={V.inv.phone} onChange={V.iSet.phone} autoComplete="tel" placeholder="+420 123 456 789" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.iBorder.phone}`)} />{V.iErr.phone ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.phone}</span></>) : null}</label>
</div>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.invCity}<select className="fld" value={V.inv.city} onChange={V.iSet.city} style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid #D8DCE8`)}>{(V.cityOpts || []).map((o, $index) => (<React.Fragment key={$index}><option value={o.v}>{o.label}</option></React.Fragment>))}</select></label>
<div style={css(`display: flex; flex-direction: column; gap: 6px`)}><span style={css(`font-weight: 700; font-size: 14px`)}>{V.t.invCount}</span><div style={css(`display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; background: #EEF0F7; border-radius: 12px; padding: 4px`)}>{(V.invCountOpts || []).map((ic, $index) => (<React.Fragment key={$index}><button type="button" className="chip" onClick={ic.pick} aria-pressed={ic.on} style={css(`height: 40px; border: 0; border-radius: 9px; background: ${ic.bg}; color: ${ic.fg}; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer`)}>{ic.label}</button></React.Fragment>))}</div></div>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.invMsg}<textarea className="fld" value={V.inv.msg} onChange={V.iSet.msg} placeholder={V.t.invMsgPh} rows="3" maxLength="1000" style={css(`border-radius: 12px; padding: 12px 14px; font: 500 15px/1.5 var(--font-manrope), sans-serif; color: #0B0D17; resize: vertical; border: 1.5px solid #D8DCE8`)}></textarea></label>
<label style={css(`display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; cursor: pointer`)}><input type="checkbox" checked={V.inv.ok} onChange={V.togInvOk} style={css(`width: 20px; height: 20px; margin: 1px 0 0; accent-color: #7B61FF; flex: none`)} /><span>{V.t.invConsent}<a href="#" onClick={V.openPrivacy} style={css(`color: #3B3BF5`)}>{V.t.privL}</a> <span style={css(`color: #B3261E`)}>*</span></span></label>
{V.iErr.ok ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.consent}</span></>) : null}
{V.invError ? (<><div role="alert" style={css(`background: #FDECEA; color: #8C1D18; border-radius: 14px; padding: 12px 14px; font-size: 14px; font-weight: 600`)}>{V.invError}</div></>) : null}
<button type="submit" disabled={V.busy} className="cta" style={css(`height: 54px; border-radius: 14px; border: 0; background: #7B61FF; color: #FFFFFF; font: 800 16px var(--font-manrope), sans-serif; cursor: pointer; opacity: ${V.busyOpacity}`)}>{V.t.invSend} →</button>
</form>
</>) : null}
{V.invSent ? (<>
<div style={css(`display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; padding: 28px 0`)}>
<span style={css(`width: 88px; height: 88px; border-radius: 50%; background: #D4FF3A; display: flex; align-items: center; justify-content: center; animation: pop .6s cubic-bezier(.2,.8,.2,1) both`)}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B0D17" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></span>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-size: 22px`)}>{V.t.invDoneT}</span>
<span style={css(`font-size: 15px; color: #454B60; line-height: 1.5; max-width: 360px`)}>{V.t.invDoneS}</span>
<button onClick={V.invAgain} style={css(`border: 0; background: transparent; color: #3B3BF5; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; padding: 10px`)}>{V.t.invAgain}</button>
</div>
</>) : null}
</div>
</div>
</div>
</section>
</>) : null}
{/* FAQ */}
<section id="faq" style={css(`padding: 0 24px 64px`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 32px`)}>
<h2 style={css(`flex: 1 1 300px; margin: 0; font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -1px`)}>{V.t.faqT}</h2>
<div style={css(`flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 10px`)}>
{(V.faqItems || []).map((fq, $index) => (<React.Fragment key={$index}>
<div style={css(`border-radius: 20px; background: ${fq.bg}; color: ${fq.fg}; border: 1px solid #262A40; transition: background .35s, color .35s`)}>
<button onClick={fq.toggle} aria-expanded={fq.open} style={css(`width: 100%; border: 0; background: transparent; color: inherit; text-align: left; padding: 20px 22px; display: flex; justify-content: space-between; align-items: center; gap: 16px; cursor: pointer; font: 700 17px var(--font-manrope), sans-serif`)}>{fq.q}<span aria-hidden="true" style={css(`flex: none; font: 800 26px var(--font-unbounded), sans-serif; line-height: 1; transition: transform .4s cubic-bezier(.68,-0.55,.27,1.55); transform: rotate(${fq.rot}deg)`)}>+</span></button>
{fq.open ? (<><p style={css(`margin: 0; padding: 0 22px 22px; font-size: 16px; line-height: 1.6; animation: rise .4s both`)}>{fq.a}</p></>) : null}
</div>
</React.Fragment>))}
</div>
</div>
</section>
{/* CTA BAND */}
<section style={css(`padding: 0 24px 64px`)}>
<div style={css(`position: relative; overflow: hidden; max-width: 1240px; margin: 0 auto; background: #7B61FF; border-radius: 36px; padding: 56px 44px; display: flex; flex-wrap: wrap; gap: 28px; align-items: center; justify-content: space-between`)}>
<svg aria-hidden="true" width="260" height="260" viewBox="0 0 100 100" style={css(`position: absolute; right: -60px; bottom: -80px; opacity: .35; animation: spin 20s linear infinite`)}><path d="M50 0v100M0 50h100M15 15l70 70M85 15 15 85" stroke="#D4FF3A" strokeWidth="8" strokeLinecap="round"></path></svg>
<div style={css(`position: relative; flex: 1 1 480px; display: flex; flex-direction: column; gap: 12px`)}>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(28px, 3.4vw, 46px); line-height: 1.1; letter-spacing: -1px`)}>{V.t.ctaT}</span>
<span style={css(`font-size: 18px; line-height: 1.5; color: #EEEBFF; max-width: 560px`)}>{V.t.ctaS}</span>
</div>
<button onClick={V.openWorker} className="cta" style={css(`position: relative; height: 64px; padding: 0 32px; border-radius: 18px; border: 0; background: #D4FF3A; color: #0B0D17; font: 800 18px var(--font-manrope), sans-serif; cursor: pointer; box-shadow: 6px 6px 0 #0B0D17`)}>{V.t.ctaB} →</button>
</div>
</section>
<footer style={css(`position: relative; overflow: hidden; padding: 56px 24px 32px; border-top: 1px solid #262A40; background: #080A12`)}>
<div style={css(`max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 40px`)}>
<div style={css(`display: flex; flex-wrap: wrap; gap: 32px 48px; justify-content: space-between`)}>
<div style={css(`flex: 1 1 280px; display: flex; flex-direction: column; gap: 14px; max-width: 360px`)}>
<span className="ic" style={css(`display: flex; align-items: center; gap: 12px`)}><svg className="" width="46" height="46" viewBox="0 0 40 40" aria-hidden="true" style={css(`flex: none; overflow: visible`)}><rect width="40" height="40" rx="12" fill="#D4FF3A"></rect><path d="M10.5 7.5V20a9.5 9.5 0 0 0 19 0V7.5" fill="none" stroke="#0B0D17" strokeWidth="7" strokeLinecap="round"></path><g className="pin" style={css(`transform-origin: 20px 18px`)}><g transform="translate(13.4 11.75) scale(.55)"><path d="M12 1a9.5 9.5 0 0 1 9.5 9.5C21.5 17.2 12 25 12 25S2.5 17.2 2.5 10.5A9.5 9.5 0 0 1 12 1z" fill="#7B61FF"></path><circle cx="12" cy="10.5" r="3.8" fill="#D4FF3A"></circle></g></g></svg><span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 24px`)}>Úkol<span style={css(`color: #D4FF3A`)}>Hub</span></span></span>
<span style={css(`color: #A9AEC4; line-height: 1.6; font-size: 15px`)}>{V.t.footTag}</span>
<button onClick={V.openCustomer} className="cta" style={css(`align-self: flex-start; height: 46px; padding: 0 18px; border-radius: 12px; border: 0; background: #D4FF3A; color: #0B0D17; font: 800 14px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.post}</button>
</div>
{V.seoLinks.map((col) => (<nav key={col.title} aria-label={col.title} style={css(`flex: 1 1 160px; display: flex; flex-direction: column; gap: 4px`)}>
<span style={css(`font-size: 12px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: #6B7186; margin-bottom: 6px`)}>{col.title}</span>
{col.links.map((a) => (<a key={a.href} className="flink" href={a.href} style={css(`color: #C9CDE0; font: 600 15px var(--font-manrope), sans-serif; text-decoration: none; padding: 6px 0`)}>{a.label}</a>))}
</nav>))}
<div style={css(`flex: 1 1 200px; display: flex; flex-direction: column; gap: 4px`)}>
<span style={css(`font-size: 12px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: #6B7186; margin-bottom: 6px`)}>{V.t.footInfo}</span>
{(V.footLinks || []).map((fl, $index) => (<React.Fragment key={$index}><button className="flink" onClick={fl.open} style={css(`align-self: flex-start; border: 0; background: transparent; color: #C9CDE0; font: 600 15px var(--font-manrope), sans-serif; cursor: pointer; padding: 6px 0; text-align: left`)}>{fl.label}</button></React.Fragment>))}
</div>
<div style={css(`flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px; font-size: 15px; color: #C9CDE0`)}>
<span style={css(`font-size: 12px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: #6B7186; margin-bottom: 2px`)}>{V.t.footContact}</span>
<a className="flink" href="mailto:pracehub@gmail.com" style={css(`color: #C9CDE0; text-decoration: none; padding: 4px 0`)}>pracehub@gmail.com</a>
<a className="flink" href="tel:+420777860189" style={css(`color: #C9CDE0; text-decoration: none; padding: 4px 0`)}>+420 777 860 189</a>
<span style={css(`line-height: 1.5; color: #A9AEC4`)}>Slunečnicová 2974/1<br />106 00 Praha 10 – Záběhlice</span>
</div>
</div>
<div aria-hidden="true" style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: clamp(56px, 13vw, 190px); line-height: .9; letter-spacing: -4px; color: transparent; -webkit-text-stroke: 1.5px #262A40; white-space: nowrap; user-select: none`)}>ÚKOLHUB</div>
<div style={css(`display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; font-size: 13px; color: #6B7186; border-top: 1px solid #1C2033; padding-top: 20px`)}><span>{V.copyLine}</span><span>UA · CZ · EN</span></div>
</div>
</footer>
{/* LOADER */}
{V.loaderOn ? (<>
<div role="status" aria-label={V.t.loading} style={css(`position: fixed; inset: 0; z-index: 100; background-color: #0B0D17; background-image: radial-gradient(#1C2135 1.2px, transparent 1.2px); background-size: 26px 26px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; opacity: ${V.loaderOpacity}; transition: opacity .6s ease`)}>
<div style={css(`position: relative; width: 268px; height: 130px`)}>
{(V.bricks || []).map((b, $index) => (<React.Fragment key={$index}><span style={css(`position: absolute; left: ${b.x}px; bottom: ${b.y}px; width: 56px; height: 26px; border-radius: 6px; background: ${b.bg}; box-shadow: inset 0 -4px 0 rgba(0,0,0,.18); animation: brick .55s cubic-bezier(.3,.9,.4,1) both; animation-delay: ${b.delay}`)}></span></React.Fragment>))}
</div>
<div style={css(`display: flex; flex-direction: column; align-items: center; gap: 10px; animation: rise .6s 1.5s both`)}>
<span className="logo-anim" style={css(`display: flex; align-items: center; gap: 12px`)}><svg className="" width="48" height="48" viewBox="0 0 40 40" aria-hidden="true" style={css(`flex: none; overflow: visible`)}><rect width="40" height="40" rx="12" fill="#D4FF3A"></rect><path d="M10.5 7.5V20a9.5 9.5 0 0 0 19 0V7.5" fill="none" stroke="#0B0D17" strokeWidth="7" strokeLinecap="round"></path><g className="pin" style={css(`transform-origin: 20px 18px`)}><g transform="translate(13.4 11.75) scale(.55)"><path d="M12 1a9.5 9.5 0 0 1 9.5 9.5C21.5 17.2 12 25 12 25S2.5 17.2 2.5 10.5A9.5 9.5 0 0 1 12 1z" fill="#7B61FF"></path><circle cx="12" cy="10.5" r="3.8" fill="#D4FF3A"></circle></g></g></svg><span style={css(`font-family: var(--font-unbounded), sans-serif; font-weight: 800; font-size: 30px; color: #FFFFFF`)}>Úkol<span style={css(`color: #D4FF3A`)}>Hub</span></span></span>
<span style={css(`font-size: 15px; font-weight: 600; color: #A9AEC4`)}>{V.t.loading}<span style={css(`animation: dots 1s infinite`)}>.</span><span style={css(`animation: dots 1s .2s infinite`)}>.</span><span style={css(`animation: dots 1s .4s infinite`)}>.</span></span>
</div>
</div>
</>) : null}
{/* INFO MODAL */}
{V.infoOpen ? (<>
<div onClick={V.closeInfo} style={css(`position: fixed; inset: 0; z-index: 60; background: rgba(11,13,23,.6); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: fade .25s both`)}>
<div role="dialog" aria-modal="true" aria-label={V.infoTitle} onClick={V.stop} style={css(`width: 100%; max-width: 640px; background: #FFFFFF; color: #0B0D17; border-radius: 28px; padding: 28px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px; animation: drop .4s cubic-bezier(.2,.8,.2,1) both`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: center; gap: 12px`)}><h2 style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-size: 22px`)}>{V.infoTitle}</h2><button aria-label={V.t.close} onClick={V.closeInfo} style={css(`width: 44px; height: 44px; border-radius: 12px; border: 0; background: #EEF0F7; cursor: pointer; font-size: 18px`)}>✕</button></div>
<div style={css(`display: flex; flex-direction: column; gap: 12px; max-height: 60vh; overflow-y: auto; padding-right: 4px`)}>{(V.infoParas || []).map((ip, $index) => (<React.Fragment key={$index}><p style={css(`margin: 0; font-size: 15px; line-height: 1.6; color: #2A2F45`)}>{ip}</p></React.Fragment>))}</div>
</div>
</div>
</>) : null}
{/* POST MODAL */}
{V.postOpen ? (<>
<div onClick={V.closePost} style={css(`position: fixed; inset: 0; z-index: 60; background: rgba(11,13,23,.6); backdrop-filter: blur(6px); display: flex; align-items: flex-start; justify-content: center; padding: 32px 16px; overflow-y: auto; animation: fade .25s both`)}>
<div role="dialog" aria-modal="true" aria-label={V.t.postT} onClick={V.stop} style={css(`width: 100%; max-width: 720px; background: #FFFFFF; color: #0B0D17; border-radius: 28px; padding: 28px; box-sizing: border-box; display: flex; flex-direction: column; gap: 20px; animation: drop .4s cubic-bezier(.2,.8,.2,1) both`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: center; gap: 12px`)}><h2 style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-size: 24px; letter-spacing: -0.5px`)}>{V.t.postT}</h2><button aria-label={V.t.close} onClick={V.closePost} style={css(`width: 44px; height: 44px; border-radius: 12px; border: 0; background: #EEF0F7; cursor: pointer; font-size: 18px`)}>✕</button></div>
{V.postForm ? (<>
<form onSubmit={V.publish} noValidate={true} style={css(`display: flex; flex-direction: column; gap: 18px; animation: rise .4s both`)}>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.pTitle} *
<input className="fld" value={V.pf.title} onChange={V.pSet.title} placeholder={V.t.pTitlePh} maxLength="90" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.pb.title}`)} />
{V.pe.title ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.req}</span></>) : null}
</label>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px`)}>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.pCat} *
<select className="fld" value={V.pf.cat} onChange={V.pSet.cat} style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.pb.cat}`)}><option value="-1">{V.t.pCatPh}</option>{(V.catOpts || []).map((o, $index) => (<React.Fragment key={$index}><option value={o.v}>{o.label}</option></React.Fragment>))}</select>
{V.pe.cat ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.eCat}</span></>) : null}
</label>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.pDate}
<input className="fld" type="date" value={V.pf.date} onChange={V.pSet.date} style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid #D8DCE8`)} />
</label>
</div>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.pDesc} *
<textarea className="fld" value={V.pf.desc} onChange={V.pSet.desc} placeholder={V.t.pDescPh} maxLength="2000" rows="5" style={css(`border-radius: 12px; padding: 12px 14px; font: 500 15px/1.5 var(--font-manrope), sans-serif; color: #0B0D17; resize: vertical; border: 1.5px solid ${V.pb.desc}`)}></textarea>
<span style={css(`display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: #6B7186`)}><span>{V.descErrText}</span><span>{V.descCount} / 2000</span></span>
</label>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}>
<span style={css(`font-weight: 700; font-size: 14px`)}>{V.t.pPhotos} <span style={css(`font-weight: 500; color: #6B7186`)}>· {V.t.pPhotosHint}</span></span>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px`)}>
{(V.photoList || []).map((ph, $index) => (<React.Fragment key={$index}>
<div style={css(`position: relative; aspect-ratio: 1; border-radius: 14px; overflow: hidden; animation: pop .4s both`)}><img src={ph.url} alt="" style={css(`width: 100%; height: 100%; object-fit: cover`)} /><button type="button" onClick={ph.remove} aria-label="✕" style={css(`position: absolute; top: 4px; right: 4px; width: 28px; height: 28px; border-radius: 8px; border: 0; background: rgba(11,13,23,.75); color: #FFFFFF; cursor: pointer`)}>✕</button></div>
</React.Fragment>))}
{V.canAddPhoto ? (<>
<label className="cta" style={css(`aspect-ratio: 1; border-radius: 14px; border: 2px dashed #B9A8FF; background: #F4F1FF; color: #5B45D6; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-size: 12px; font-weight: 700; text-align: center; padding: 6px`)}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="3"></rect><circle cx="12" cy="12.5" r="3.5"></circle><path d="M8 5l1.5-2h5L16 5"></path></svg>{V.t.pAdd}<input type="file" accept="image/*" multiple={true} onChange={V.addPhotos} className="sr" /></label>
</>) : null}
</div>
</div>
<div style={css(`display: flex; flex-direction: column; gap: 10px; background: #F4F6FB; border-radius: 18px; padding: 16px`)}>
<span style={css(`font-weight: 800; font-size: 15px`)}>{V.t.pAddr} *</span>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px`)}>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}><span className="sr">{V.t.city}</span><select className="fld" value={V.pf.city} onChange={V.pSet.city} style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid #D8DCE8`)}>{(V.cityOpts || []).map((o, $index) => (<React.Fragment key={$index}><option value={o.v}>{o.label}</option></React.Fragment>))}</select></label>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}><span className="sr">{V.t.pAddr}</span><input className="fld" value={V.pf.addr} onChange={V.pSet.addr} placeholder={V.t.pAddrPh} autoComplete="street-address" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.pb.addr}`)} /></label>
</div>
{V.pe.addr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.eAddr}</span></>) : null}
</div>
<div style={css(`display: flex; flex-direction: column; gap: 10px`)}>
<span style={css(`font-weight: 800; font-size: 15px`)}>{V.t.pBudget} *</span>
<div style={css(`display: flex; flex-wrap: wrap; gap: 10px; align-items: center`)}>
<label style={css(`flex: 1 1 200px; position: relative; display: flex`)}><span className="sr">{V.t.pBudget}</span><input className="fld" type="number" inputMode="numeric" min="1" step="50" value={V.pf.budget} onChange={V.pSet.budget} placeholder="5000" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; padding-right: 50px; font-family: var(--font-unbounded), sans-serif; font-weight: 700; border: 1.5px solid ${V.pb.budget}`)} /><span style={css(`position: absolute; right: 14px; top: 14px; font-weight: 800; color: #6B7186`)}>Kč</span></label>
<div style={css(`display: flex; gap: 4px; background: #EEF0F7; border-radius: 12px; padding: 4px`)}>{(V.perOpts || []).map((po, $index) => (<React.Fragment key={$index}><button type="button" className="chip" onClick={po.pick} aria-pressed={po.on} style={css(`height: 40px; padding: 0 12px; border: 0; border-radius: 9px; background: ${po.bg}; color: ${po.fg}; font: 700 13px var(--font-manrope), sans-serif; cursor: pointer`)}>{po.label}</button></React.Fragment>))}</div>
</div>
{V.pe.budget ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.eBudget}</span></>) : null}
</div>
<div style={css(`display: flex; flex-direction: column; gap: 10px`)}>
<span style={css(`font-weight: 800; font-size: 15px`)}>{V.t.pContacts} *</span>
<div style={css(`display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px`)}>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.phone}<input className="fld" type="tel" autoComplete="tel" value={V.pf.phone} onChange={V.pSet.phone} placeholder="+420 123 456 789" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.pb.phone}`)} />{V.pe.phone ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.phone}</span></>) : null}</label>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.email}<input className="fld" type="email" autoComplete="email" value={V.pf.email} onChange={V.pSet.email} placeholder="name@email.cz" style={css(`height: 48px; border-radius: 12px; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B0D17; background: #FFFFFF; box-sizing: border-box; width: 100%; border: 1.5px solid ${V.pb.email}`)} />{V.pe.email ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.email}</span></>) : null}</label>
</div>
</div>
{V.pError ? (<><div role="alert" style={css(`background: #FDECEA; color: #8C1D18; border-radius: 14px; padding: 12px 14px; font-size: 14px; font-weight: 600`)}>{V.pError}</div></>) : null}
<label style={css(`display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; cursor: pointer`)}><input type="checkbox" checked={V.pf.rules} onChange={V.togRules} style={css(`width: 20px; height: 20px; margin: 1px 0 0; accent-color: #3B3BF5; flex: none`)} /><span><a href="#" onClick={V.openRules} style={css(`color: #3B3BF5`)}>{V.t.pRules}</a> <span style={css(`color: #B3261E`)}>*</span></span></label>
{V.pe.rules ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.consent}</span></>) : null}
<div style={css(`display: flex; gap: 10px`)}>
<button type="button" onClick={V.closePost} style={css(`height: 54px; padding: 0 20px; border-radius: 14px; border: 0; background: #EEF0F7; font: 700 15px var(--font-manrope), sans-serif; color: #0B0D17; cursor: pointer`)}>{V.t.pCancel}</button>
<button type="submit" disabled={V.busy} className="cta" style={css(`flex: 1; height: 54px; border-radius: 14px; border: 0; background: #7B61FF; color: #FFFFFF; font: 800 16px var(--font-manrope), sans-serif; cursor: pointer; opacity: ${V.busyOpacity}`)}>{V.publishLabel}</button>
</div>
</form>
</>) : null}
{V.postDone ? (<>
<div style={css(`display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; padding: 12px 0`)}>
<span style={css(`width: 96px; height: 96px; border-radius: 50%; background: #7B61FF; display: flex; align-items: center; justify-content: center; animation: pop .6s cubic-bezier(.2,.8,.2,1) both`)}><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#D4FF3A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></span>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-size: 22px`)}>{V.t.pDoneT}</span>
<span style={css(`font-size: 15px; color: #454B60; line-height: 1.5; max-width: 420px`)}>{V.t.pDoneS}</span>
<button onClick={V.seeFeed} className="cta" style={css(`margin-top: 6px; height: 52px; padding: 0 28px; border-radius: 14px; border: 0; background: #0B0D17; color: #D4FF3A; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.pSee}</button>
</div>
</>) : null}
</div>
</div>
</>) : null}
{/* REGISTRATION MODAL */}
{V.authOpen ? (<>
<div onClick={V.closeAuth} style={css(`position: fixed; inset: 0; z-index: 60; background: rgba(11,16,32,.55); backdrop-filter: blur(6px); display: flex; align-items: flex-start; justify-content: center; padding: 32px 16px; overflow-y: auto; animation: fade .25s both`)}>
<div role="dialog" aria-modal="true" aria-label={V.t.regTitle} onClick={V.stop} style={css(`width: 100%; max-width: 580px; background: #FFFFFF; color: #0B0D17; border-radius: 28px; padding: 28px; box-sizing: border-box; display: flex; flex-direction: column; gap: 20px; animation: drop .4s cubic-bezier(.2,.8,.2,1) both`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: center; gap: 12px`)}>
<h2 style={css(`margin: 0; font-family: var(--font-unbounded), sans-serif; font-size: 24px; letter-spacing: -0.5px`)}>{V.modalTitle}</h2>
<button aria-label={V.t.close} onClick={V.closeAuth} style={css(`width: 44px; height: 44px; border-radius: 12px; border: 0; background: #EEF0F7; cursor: pointer; display: flex; align-items: center; justify-content: center`)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B1020" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
</div>
{V.showSteps ? (<><div style={css(`display: flex; flex-direction: column; gap: 8px`)}>
<div style={css(`display: flex; justify-content: space-between; font-size: 13px; font-weight: 700`)}>{(V.stepLbls || []).map((sl, $index) => (<React.Fragment key={$index}><span style={css(`color: ${sl.color}`)}>{sl.label}</span></React.Fragment>))}</div>
<div style={css(`height: 6px; border-radius: 99px; background: #EEF0F7; overflow: hidden`)}><div style={css(`height: 100%; width: ${V.progress}%; background: #3B3BF5; border-radius: 99px; transition: width .5s cubic-bezier(.65,0,.2,1)`)}></div></div>
</div></>) : null}
{V.pendingPost ? (<><div style={css(`display: flex; gap: 10px; align-items: flex-start; background: #F4F1FF; border-radius: 14px; padding: 12px 14px; font-size: 14px; line-height: 1.45; color: #3A2D99; font-weight: 600`)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" style={css(`flex: none; margin-top: 1px`)}><rect x="4" y="10" width="16" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path></svg>{V.t.needReg}</div></>) : null}
{V.authError ? (<><div role="alert" style={css(`background: #FDECEA; color: #8C1D18; border-radius: 14px; padding: 12px 14px; font-size: 14px; font-weight: 600; line-height: 1.45`)}>{V.authError}</div></>) : null}
{/* step 0: role */}
{V.isRole ? (<>
<div style={css(`display: flex; flex-direction: column; gap: 12px`)}>
<span style={css(`font-weight: 700; font-size: 17px`)}>{V.t.roleQ}</span>
{(V.roles || []).map((r, $index) => (<React.Fragment key={$index}>
<button className="role" onClick={r.pick} style={css(`animation: rise .45s both; animation-delay: ${r.delay}; text-align: left; border: 2px solid ${r.border}; background: ${r.bg}; border-radius: 20px; padding: 18px; display: flex; align-items: center; gap: 16px; cursor: pointer; font-family: var(--font-manrope), sans-serif; color: #0B1020`)}>
<span style={css(`width: 52px; height: 52px; flex: none; border-radius: 16px; background: ${r.iconBg}; color: ${r.iconFg}; display: flex; align-items: center; justify-content: center; font-family: var(--font-unbounded), sans-serif; font-size: 20px`)}>{r.mark}</span>
<span style={css(`flex: 1; display: flex; flex-direction: column; gap: 3px`)}><span style={css(`font-weight: 700; font-size: 17px`)}>{r.title}</span><span style={css(`font-size: 14px; color: #5A6076`)}>{r.sub}</span></span>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B3BF5" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
</button>
</React.Fragment>))}
<span style={css(`font-size: 14px; color: #5A6076; text-align: center`)}>{V.t.have} <button onClick={V.toLogin} style={css(`border: 0; background: transparent; color: #3B3BF5; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; padding: 8px 2px`)}>{V.t.login}</button></span>
</div>
</>) : null}
{/* step 1: data */}
{V.isData ? (<>
<form onSubmit={V.submit} noValidate={true} style={css(`display: flex; flex-direction: column; gap: 16px; animation: rise .4s both`)}>
<span style={css(`align-self: flex-start; font-size: 13px; font-weight: 700; background: #E4E6FF; color: #3B3BF5; border-radius: 8px; padding: 5px 10px`)}>{V.roleName}</span>
{V.googleOn ? (<><button type="button" onClick={V.googleLogin} style={css(`height: 48px; border-radius: 12px; border: 1.5px solid #D8DCE8; background: #FFFFFF; font: 700 15px var(--font-manrope), sans-serif; color: #0B1020; display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer`)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B1020" strokeWidth="2.2" aria-hidden="true"><path d="M20 12.2c0-.6 0-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6v2.1h2.8c1.6-1.5 2.4-3.7 2.4-6.3z"></path><path d="M12 20.5c2.3 0 4.2-.8 5.6-2l-2.8-2.1c-.8.5-1.7.8-2.8.8a4.9 4.9 0 0 1-4.6-3.4H4.5v2.2A8.5 8.5 0 0 0 12 20.5z"></path></svg>{V.t.google}</button>
<div style={css(`display: flex; align-items: center; gap: 12px; color: #6B7186; font-size: 13px`)}><span style={css(`flex: 1; height: 1px; background: #E1E4EE`)}></span>{V.t.or}<span style={css(`flex: 1; height: 1px; background: #E1E4EE`)}></span></div></>) : null}
<div style={css(`display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px`)}>
{(V.fields || []).map((f, $index) => (<React.Fragment key={$index}>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{f.label}
<input className="fld" type={f.type} value={f.value} onChange={f.change} placeholder={f.ph} autoComplete={f.ac} aria-invalid={f.hasErr} style={css(`height: 48px; border-radius: 12px; border: 1.5px solid ${f.border}; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; color: #0B1020; background: #FFFFFF; box-sizing: border-box; width: 100%`)} />
{f.hasErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{f.err}</span></>) : null}
</label>
</React.Fragment>))}
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.city}
<select className="fld" value={V.form.city} onChange={V.setCity} style={css(`height: 48px; border-radius: 12px; border: 1.5px solid #D8DCE8; padding: 0 12px; font: 500 15px var(--font-manrope), sans-serif; color: #0B1020; background: #FFFFFF`)}>{(V.cityOpts || []).map((o, $index) => (<React.Fragment key={$index}><option value={o.v}>{o.label}</option></React.Fragment>))}</select>
</label>
</div>
{V.isWorker ? (<>
<div style={css(`display: flex; flex-direction: column; gap: 14px; background: #F4F6FB; border-radius: 18px; padding: 16px`)}>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}>
<span style={css(`font-weight: 700; font-size: 14px`)}>{V.t.legal}</span>
<div style={css(`display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; background: #FFFFFF; border-radius: 14px; padding: 4px`)}>
{(V.legalOpts || []).map((lo, $index) => (<React.Fragment key={$index}><button type="button" className="chip" onClick={lo.pick} aria-pressed={lo.on} style={css(`min-height: 44px; border: 0; border-radius: 10px; background: ${lo.bg}; color: ${lo.fg}; font: 700 13px var(--font-manrope), sans-serif; cursor: pointer; padding: 4px 6px`)}>{lo.label}</button></React.Fragment>))}
</div>
<span style={css(`font-size: 13px; color: #5A6076; line-height: 1.45`)}>{V.t.legalNote}</span>
</div>
{V.needIco ? (<>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px; animation: rise .35s both`)}>{V.t.ico}
<input className="fld" inputMode="numeric" maxLength="8" value={V.form.ico} onChange={V.setIco} placeholder="12345678" style={css(`height: 48px; border-radius: 12px; border: 1.5px solid ${V.icoBorder}; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; letter-spacing: 2px; background: #FFFFFF`)} />
{V.icoErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.ico}</span></>) : null}
</label>
</>) : null}
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.rtw}
<select className="fld" value={V.form.rtw} onChange={V.setRtw} style={css(`height: 48px; border-radius: 12px; border: 1.5px solid ${V.rtwBorder}; padding: 0 12px; font: 500 15px var(--font-manrope), sans-serif; background: #FFFFFF; color: #0B1020`)}>{(V.rtwOpts || []).map((o, $index) => (<React.Fragment key={$index}><option value={o.v}>{o.label}</option></React.Fragment>))}</select>
{V.rtwErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.rtw}</span></>) : null}
</label>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}>
<span style={css(`font-weight: 700; font-size: 14px`)}>{V.t.services}</span>
<div style={css(`display: flex; flex-wrap: wrap; gap: 6px`)}>{(V.svcChips || []).map((sv, $index) => (<React.Fragment key={$index}><button type="button" className="chip" onClick={sv.pick} aria-pressed={sv.on} style={css(`height: 38px; padding: 0 14px; border-radius: 99px; border: 1.5px solid ${sv.border}; background: ${sv.bg}; color: ${sv.fg}; font: 600 13px var(--font-manrope), sans-serif; cursor: pointer`)}>{sv.label}</button></React.Fragment>))}</div>
{V.svcErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.cats}</span></>) : null}
</div>
</div>
</>) : null}
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.pw}
<span style={css(`position: relative; display: flex`)}>
<input className="fld" type={V.pwType} value={V.form.pw} onChange={V.setPw} autoComplete="new-password" style={css(`flex: 1; height: 48px; border-radius: 12px; border: 1.5px solid ${V.pwBorder}; padding: 0 52px 0 14px; font: 500 15px var(--font-manrope), sans-serif; background: #FFFFFF; min-width: 0`)} />
<button type="button" onClick={V.togglePw} aria-label={V.t.showPw} style={css(`position: absolute; right: 2px; top: 2px; width: 44px; height: 44px; border: 0; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center`)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5A6076" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
</span>
</label>
<div style={css(`display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: -6px`)}>
{(V.pwHints || []).map((h, $index) => (<React.Fragment key={$index}><span style={css(`display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: ${h.color}; transition: color .3s`)}><span style={css(`width: 16px; height: 16px; border-radius: 50%; background: ${h.dot}; color: #FFFFFF; font-size: 11px; display: flex; align-items: center; justify-content: center; transition: background .3s`)}>✓</span>{h.label}</span></React.Fragment>))}
</div>
<div style={css(`display: flex; flex-direction: column; gap: 10px; border-top: 1.5px solid #EEF0F7; padding-top: 14px`)}>
<label style={css(`display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; cursor: pointer`)}><input type="checkbox" checked={V.form.terms} onChange={V.togTerms} style={css(`width: 20px; height: 20px; margin: 1px 0 0; accent-color: #3B3BF5; flex: none`)} /><span>{V.t.termsA}<a href="#" onClick={V.openTerms}>{V.t.termsL}</a>{V.t.and}<a href="#" onClick={V.openPriv}>{V.t.privL}</a> <span style={css(`color: #B3261E`)}>*</span></span></label>
{(V.consents || []).map((cn, $index) => (<React.Fragment key={$index}>
<label style={css(`display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; cursor: pointer`)}><input type="checkbox" checked={cn.on} onChange={cn.toggle} style={css(`width: 20px; height: 20px; margin: 1px 0 0; accent-color: #3B3BF5; flex: none`)} /><span>{cn.label} <span style={css(`color: #B3261E`)}>{cn.star}</span></span></label>
</React.Fragment>))}
{V.consentErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.consent}</span></>) : null}
</div>
<div style={css(`display: flex; gap: 10px`)}>
<button type="button" onClick={V.back} style={css(`height: 52px; padding: 0 20px; border-radius: 14px; border: 0; background: #EEF0F7; font: 700 15px var(--font-manrope), sans-serif; color: #0B1020; cursor: pointer`)}>{V.t.back}</button>
<button type="submit" disabled={V.busy} className="cta" style={css(`flex: 1; height: 52px; border-radius: 14px; border: 0; background: #3B3BF5; color: #FFFFFF; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer; opacity: ${V.busyOpacity}`)}>{V.t.create}</button>
</div>
</form>
</>) : null}
{/* step 2: verify */}
{V.isVerify ? (<>
<form onSubmit={V.verify} style={css(`display: flex; flex-direction: column; gap: 16px; animation: rise .4s both`)}>
<span style={css(`font-weight: 700; font-size: 20px`)}>{V.t.verifyT}</span>
<span style={css(`font-size: 15px; color: #454B60; line-height: 1.5`)}>{V.t.verifySub} <b>{V.form.phone}</b></span>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.code}
<input className="fld" inputMode="numeric" autoComplete="one-time-code" maxLength="6" value={V.form.code} onChange={V.setCode} placeholder="••••••" style={css(`height: 64px; border-radius: 14px; border: 1.5px solid ${V.codeBorder}; padding: 0 18px; font: 700 28px var(--font-unbounded), sans-serif; letter-spacing: 12px; text-align: center; background: #FFFFFF`)} />
{V.codeErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.code}</span></>) : null}
</label>
<button type="button" onClick={V.resend} style={css(`align-self: flex-start; border: 0; background: transparent; color: #3B3BF5; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; padding: 10px 0`)}>{V.resendLabel}</button>
<div style={css(`display: flex; gap: 10px`)}>
<button type="button" onClick={V.back} style={css(`height: 52px; padding: 0 20px; border-radius: 14px; border: 0; background: #EEF0F7; font: 700 15px var(--font-manrope), sans-serif; color: #0B1020; cursor: pointer`)}>{V.t.back}</button>
<button type="submit" className="cta" style={css(`flex: 1; height: 52px; border-radius: 14px; border: 0; background: #3B3BF5; color: #FFFFFF; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.t.confirm}</button>
</div>
</form>
</>) : null}
{/* login */}
{V.isLogin ? (<>
<form onSubmit={V.doLogin} noValidate={true} style={css(`display: flex; flex-direction: column; gap: 16px; animation: rise .4s both`)}>
{V.googleOn ? (<><button type="button" onClick={V.googleLogin} style={css(`height: 48px; border-radius: 12px; border: 1.5px solid #D8DCE8; background: #FFFFFF; font: 700 15px var(--font-manrope), sans-serif; color: #0B1020; cursor: pointer`)}>{V.t.google}</button>
<div style={css(`display: flex; align-items: center; gap: 12px; color: #6B7186; font-size: 13px`)}><span style={css(`flex: 1; height: 1px; background: #E1E4EE`)}></span>{V.t.or}<span style={css(`flex: 1; height: 1px; background: #E1E4EE`)}></span></div></>) : null}
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.email}
<input className="fld" type="email" autoComplete="email" value={V.form.email} onChange={V.setEmail} placeholder="name@email.cz" style={css(`height: 48px; border-radius: 12px; border: 1.5px solid ${V.lEmailBorder}; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; background: #FFFFFF`)} />
{V.lEmailErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.email}</span></>) : null}
</label>
<label style={css(`display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 14px`)}>{V.t.pw}
<input className="fld" type={V.pwType} autoComplete="current-password" value={V.form.pw} onChange={V.setPw} style={css(`height: 48px; border-radius: 12px; border: 1.5px solid ${V.lPwBorder}; padding: 0 14px; font: 500 15px var(--font-manrope), sans-serif; background: #FFFFFF`)} />
{V.lPwErr ? (<><span style={css(`color: #B3261E; font-size: 13px; font-weight: 600`)}>{V.t.e.req}</span></>) : null}
</label>
<button type="button" onClick={V.forgot} style={css(`align-self: flex-start; border: 0; background: transparent; color: #3B3BF5; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; padding: 6px 0`)}>{V.forgotLabel}</button>
<button type="submit" disabled={V.busy} className="cta" style={css(`height: 52px; border-radius: 14px; border: 0; background: #3B3BF5; color: #FFFFFF; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer; opacity: ${V.busyOpacity}`)}>{V.t.login}</button>
<span style={css(`font-size: 14px; color: #5A6076; text-align: center`)}>{V.t.noAcc} <button type="button" onClick={V.toSignup} style={css(`border: 0; background: transparent; color: #3B3BF5; font: 700 14px var(--font-manrope), sans-serif; cursor: pointer; padding: 8px 2px`)}>{V.t.signup}</button></span>
</form>
</>) : null}
{/* step 3: done */}
{V.isDone ? (<>
<div style={css(`display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; padding: 12px 0`)}>
<span style={css(`width: 88px; height: 88px; border-radius: 50%; background: #D4FF3A; display: flex; align-items: center; justify-content: center; animation: pop .6s cubic-bezier(.2,.8,.2,1) both`)}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B1020" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></span>
<span style={css(`font-family: var(--font-unbounded), sans-serif; font-size: 22px`)}>{V.doneTitle}</span>
<span style={css(`font-size: 15px; color: #454B60; line-height: 1.5; max-width: 380px`)}>{V.doneText}</span>
<button onClick={V.finishAuth} className="cta" style={css(`margin-top: 6px; height: 52px; padding: 0 28px; border-radius: 14px; border: 0; background: #0B1020; color: #D4FF3A; font: 700 16px var(--font-manrope), sans-serif; cursor: pointer`)}>{V.doneBtnLabel}</button>
</div>
</>) : null}
</div>
</div>
</>) : null}
</div>
    );
  }
}

export default Home;
