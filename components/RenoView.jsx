'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { trackVisit } from '../lib/track';
import { homePath, renoPath } from '../lib/seo/pages';
import { LIME, VIO, INK, CARD, LINE, MUTED, ui, Logo, LangLinks, rememberLang } from './shared';

const PHONE = '+420 776 285 232';

const T = {
  uk: {
    back: '← На головну', kicker: 'Бригада Proficomplet', partner: '🤝 ÚkolHub співпрацює з будівельною бригадою Proficomplet. Ремонти на цій сторінці виконує Proficomplet.', h1a: 'Ремонт', h1b: 'під ключ.', h1c: 'Без нервів.',
    sub: 'Одна бригада робить усе: від демонтажу до прибирання. Ми самі привеземо матеріал, вивеземо сміття і щодня надсилатимемо фото, як іде робота.',
    cta: 'Отримати кошторис', call: 'Подзвонити', drag: 'Потягніть повзунок', before: 'ДО', after: 'ПІСЛЯ', pairs: ['Перепланування', 'Ванна', 'Кімната', 'Коридор', 'Електрощит'], galT: 'Наші роботи', galS: 'Реальні фото з наших об’єктів', real: 'Реальні фото бригади Proficomplet',
    perks: [['🧱', 'Усе в одних руках', 'Демонтаж, електрика, сантехніка, плитка, оздоблення'], ['🚚', 'Матеріал і сміття', 'Купуємо й привозимо матеріал, вивозимо будівельне сміття'], ['📸', 'Фотозвіти', 'Бачите прогрес, навіть якщо ви не в Чехії'], ['📝', 'Чесний договір', 'Обсяг, ціна, строки й етапи оплати письмово']],
    svcT: 'Що ми робимо', svcS: 'Беремо окремі роботи або весь ремонт під ключ',
    svc: [['🔨', 'Демонтаж'], ['⚡', 'Електрика'], ['🚿', 'Сантехніка'], ['🧱', 'Плитка'], ['📐', 'Гіпсокартон'], ['🖌️', 'Шпаклівка й фарбування'], ['🪵', 'Підлоги'], ['🛁', 'Ванні під ключ'], ['🍳', 'Монтаж кухонь'], ['🚪', 'Двері й вікна'], ['🚚', 'Доставка матеріалу'], ['🗑️', 'Вивіз сміття й прибирання']],
    howT: 'Як це працює', how: [['Заявка', 'Заповнюєте форму нижче за хвилину.'], ['Огляд', 'Приїжджаємо, все міряємо й обговорюємо.'], ['Кошторис', 'Детальна ціна і графік до початку робіт.'], ['Договір', 'Фіксуємо обсяг, ціну і строки.'], ['Ремонт', 'Працюємо, надсилаємо фото на кожному етапі.'], ['Здача', 'Прибираємо й передаємо готовий об’єкт.']],
    cfgT: 'Розрахуйте свій ремонт', cfgS: 'Дайте відповідь на 5 коротких питань, і ми надішлемо вам кошторис',
    step: 'Крок', of: 'з', next: 'Далі', prev: 'Назад', send: 'Надіслати заявку', sending: 'Надсилаємо…',
    q1: 'Що ремонтуємо?', obj: { flat: ['🏢', 'Квартира'], house: ['🏡', 'Будинок'], bathroom: ['🛁', 'Ванна кімната'], kitchen: ['🍳', 'Кухня'], office: ['🏬', 'Офіс / комерція'], other: ['✨', 'Інше'] },
    q2: 'Площа і стан', area: 'Площа', m2: 'м²', st: { new: 'Новобудова', old: 'Старий ремонт', shell: 'Голі стіни', partial: 'Частковий ремонт' },
    q3: 'Які роботи потрібні?', all: '✨ Усе під ключ', q4: 'Коли і де?', when: { asap: 'Якнайшвидше', month: 'Протягом місяця', quarter: 'За 1–3 місяці', later: 'Пізніше' }, city: 'Місто або район', cityPh: 'Наприклад: Praha 4',
    q5: 'Куди надіслати кошторис?', name: 'Ім’я', phone: 'Телефон', email: 'Email (необов’язково)', msg: 'Коментар (необов’язково)', msgPh: 'Наприклад: хочемо змінити планування, є дизайн-проєкт…',
    consent: 'Погоджуюсь з обробкою персональних даних для зв’язку щодо ремонту.',
    eName: 'Вкажіть ім’я', ePhone: 'Вкажіть телефон', eConsent: 'Потрібна згода', err: 'Не вдалося надіслати. Спробуйте ще раз або подзвоніть нам.',
    doneT: 'Заявку прийнято! 🎉', doneS: 'Ми зателефонуємо вам найближчим часом і домовимося про огляд об’єкта.', again: 'На головну',
    faqT: 'Часті питання', faq: [['Скільки коштує ремонт?', 'Ціна залежить від площі, стану й матеріалів. Після огляду ви отримаєте детальний кошторис, а ціна фіксується в договорі.'], ['Хто купує матеріал?', 'Можемо купити й привезти все самі або працювати з вашим матеріалом, як вам зручніше.'], ['Можна контролювати ремонт віддалено?', 'Так. На кожному етапі надсилаємо фото й домовляємося про строки.'], ['Ви вивозите сміття?', 'Так, вивезення будівельного сміття і прибирання після ремонту входять у роботу під ключ.']],
    sticky: 'Отримати кошторис',
  },
  cs: {
    back: '← Na hlavní stránku', kicker: 'Parta Proficomplet', partner: '🤝 ÚkolHub spolupracuje se stavební partou Proficomplet. Rekonstrukce na této stránce provádí Proficomplet.', h1a: 'Rekonstrukce', h1b: 'na klíč.', h1c: 'Bez starostí.',
    sub: 'Jedna parta udělá všechno: od bourání po úklid. Sami dovezeme materiál, odvezeme suť a každý den vám pošleme fotky, jak práce postupuje.',
    cta: 'Chci rozpočet', call: 'Zavolat', drag: 'Posuňte jezdec', before: 'PŘED', after: 'PO', pairs: ['Nová dispozice', 'Koupelna', 'Pokoj', 'Chodba', 'Rozvaděč'], galT: 'Naše práce', galS: 'Skutečné fotky z našich zakázek', real: 'Skutečné fotky party Proficomplet',
    perks: [['🧱', 'Vše v jedněch rukou', 'Bourání, elektro, voda, obklady, dokončovací práce'], ['🚚', 'Materiál a suť', 'Nakoupíme a dovezeme materiál, odvezeme stavební suť'], ['📸', 'Fotoreporty', 'Vidíte postup, i když nejste v Česku'], ['📝', 'Férová smlouva', 'Rozsah, cena, termíny a platby písemně']],
    svcT: 'Co děláme', svcS: 'Jednotlivé práce i kompletní rekonstrukce na klíč',
    svc: [['🔨', 'Bourací práce'], ['⚡', 'Elektroinstalace'], ['🚿', 'Voda a odpady'], ['🧱', 'Obklady a dlažby'], ['📐', 'Sádrokarton'], ['🖌️', 'Stěrky a malování'], ['🪵', 'Podlahy'], ['🛁', 'Koupelny na klíč'], ['🍳', 'Montáž kuchyní'], ['🚪', 'Dveře a okna'], ['🚚', 'Dovoz materiálu'], ['🗑️', 'Odvoz suti a úklid']],
    howT: 'Jak to probíhá', how: [['Poptávka', 'Vyplníte formulář níže za minutu.'], ['Prohlídka', 'Přijedeme, vše změříme a probereme.'], ['Rozpočet', 'Podrobná cena a harmonogram před zahájením.'], ['Smlouva', 'Sjednáme rozsah, cenu a termíny.'], ['Rekonstrukce', 'Pracujeme a posíláme fotky z každé fáze.'], ['Předání', 'Uklidíme a předáme hotový prostor.']],
    cfgT: 'Spočítejte si rekonstrukci', cfgS: 'Odpovězte na 5 krátkých otázek a pošleme vám rozpočet',
    step: 'Krok', of: 'z', next: 'Dále', prev: 'Zpět', send: 'Odeslat poptávku', sending: 'Odesíláme…',
    q1: 'Co rekonstruujeme?', obj: { flat: ['🏢', 'Byt'], house: ['🏡', 'Dům'], bathroom: ['🛁', 'Koupelna'], kitchen: ['🍳', 'Kuchyň'], office: ['🏬', 'Kancelář / komerce'], other: ['✨', 'Jiné'] },
    q2: 'Plocha a stav', area: 'Plocha', m2: 'm²', st: { new: 'Novostavba', old: 'Starší byt', shell: 'Holé zdi', partial: 'Částečná rekonstrukce' },
    q3: 'Jaké práce potřebujete?', all: '✨ Vše na klíč', q4: 'Kdy a kde?', when: { asap: 'Co nejdříve', month: 'Do měsíce', quarter: 'Za 1–3 měsíce', later: 'Později' }, city: 'Město nebo čtvrť', cityPh: 'Např.: Praha 4',
    q5: 'Kam poslat rozpočet?', name: 'Jméno', phone: 'Telefon', email: 'E-mail (nepovinné)', msg: 'Poznámka (nepovinné)', msgPh: 'Např.: chceme změnit dispozici, máme návrh od designéra…',
    consent: 'Souhlasím se zpracováním osobních údajů pro kontakt ohledně rekonstrukce.',
    eName: 'Zadejte jméno', ePhone: 'Zadejte telefon', eConsent: 'Je potřeba souhlas', err: 'Odeslání se nepodařilo. Zkuste to znovu nebo nám zavolejte.',
    doneT: 'Poptávka přijata! 🎉', doneS: 'Brzy vám zavoláme a domluvíme prohlídku.', again: 'Na hlavní stránku',
    faqT: 'Časté dotazy', faq: [['Kolik rekonstrukce stojí?', 'Cena závisí na ploše, stavu a materiálech. Po prohlídce dostanete podrobný rozpočet a cena se zafixuje ve smlouvě.'], ['Kdo kupuje materiál?', 'Můžeme vše nakoupit a dovézt sami, nebo pracovat s vaším materiálem.'], ['Můžu rekonstrukci sledovat na dálku?', 'Ano. Z každé fáze posíláme fotky a domlouváme termíny.'], ['Odvezete suť?', 'Ano, odvoz stavební suti a úklid po rekonstrukci jsou součástí práce na klíč.']],
    sticky: 'Chci rozpočet',
  },
  en: {
    back: '← Home', kicker: 'The Proficomplet crew', partner: '🤝 ÚkolHub partners with the Proficomplet construction crew. All renovations on this page are carried out by Proficomplet.', h1a: 'Turnkey', h1b: 'renovation.', h1c: 'Zero stress.',
    sub: 'One crew does it all, from demolition to the final clean. We bring the materials, take away the waste and send you photos of the progress every day.',
    cta: 'Get an estimate', call: 'Call us', drag: 'Drag the slider', before: 'BEFORE', after: 'AFTER', pairs: ['New layout', 'Bathroom', 'Room', 'Hallway', 'Fuse box'], galT: 'Our work', galS: 'Real photos from our projects', real: 'Real photos of Proficomplet’s work',
    perks: [['🧱', 'All in one hands', 'Demolition, electrics, plumbing, tiling, finishing'], ['🚚', 'Materials & waste', 'We buy and deliver materials, remove construction waste'], ['📸', 'Photo reports', 'See the progress even if you are abroad'], ['📝', 'Fair contract', 'Scope, price, deadlines and payments in writing']],
    svcT: 'What we do', svcS: 'Single jobs or a full turnkey renovation',
    svc: [['🔨', 'Demolition'], ['⚡', 'Electrics'], ['🚿', 'Plumbing'], ['🧱', 'Tiling'], ['📐', 'Drywall'], ['🖌️', 'Plastering & painting'], ['🪵', 'Floors'], ['🛁', 'Turnkey bathrooms'], ['🍳', 'Kitchen fitting'], ['🚪', 'Doors & windows'], ['🚚', 'Material delivery'], ['🗑️', 'Waste removal & cleaning']],
    howT: 'How it works', how: [['Request', 'Fill in the form below in a minute.'], ['Visit', 'We come, measure and talk it through.'], ['Estimate', 'Detailed price and schedule before we start.'], ['Contract', 'We fix the scope, price and deadlines.'], ['Renovation', 'We work and send photos at every stage.'], ['Handover', 'We clean up and hand over the finished space.']],
    cfgT: 'Plan your renovation', cfgS: 'Answer 5 short questions and we will send you an estimate',
    step: 'Step', of: 'of', next: 'Next', prev: 'Back', send: 'Send request', sending: 'Sending…',
    q1: 'What are we renovating?', obj: { flat: ['🏢', 'Flat'], house: ['🏡', 'House'], bathroom: ['🛁', 'Bathroom'], kitchen: ['🍳', 'Kitchen'], office: ['🏬', 'Office / retail'], other: ['✨', 'Other'] },
    q2: 'Size and condition', area: 'Area', m2: 'm²', st: { new: 'New build', old: 'Old finish', shell: 'Bare walls', partial: 'Partial renovation' },
    q3: 'Which works do you need?', all: '✨ Everything turnkey', q4: 'When and where?', when: { asap: 'As soon as possible', month: 'Within a month', quarter: 'In 1–3 months', later: 'Later' }, city: 'City or district', cityPh: 'E.g.: Praha 4',
    q5: 'Where should we send the estimate?', name: 'Name', phone: 'Phone', email: 'E-mail (optional)', msg: 'Comment (optional)', msgPh: 'E.g.: we want to change the layout, we have a design…',
    consent: 'I agree to the processing of my personal data to be contacted about the renovation.',
    eName: 'Enter your name', ePhone: 'Enter your phone', eConsent: 'Consent is required', err: 'Could not send. Please try again or call us.',
    doneT: 'Request received! 🎉', doneS: 'We will call you soon to arrange a site visit.', again: 'Home',
    faqT: 'FAQ', faq: [['How much does a renovation cost?', 'It depends on the size, condition and materials. After the visit you get a detailed estimate and the price is fixed in the contract.'], ['Who buys the materials?', 'We can buy and deliver everything, or work with your materials.'], ['Can I follow the work remotely?', 'Yes. We send photos from every stage and agree on deadlines.'], ['Do you remove the waste?', 'Yes, construction waste removal and the final clean are part of the turnkey job.']],
    sticky: 'Get an estimate',
  },
};

const CSS = `
@keyframes rv-grad{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes rv-float{0%,100%{transform:translateY(0) rotate(var(--r,0deg))}50%{transform:translateY(-14px) rotate(var(--r,0deg))}}
@keyframes rv-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes rv-in{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes rv-pop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
@keyframes rv-pulse{0%{box-shadow:0 0 0 0 rgba(212,255,58,.55)}100%{box-shadow:0 0 0 22px rgba(212,255,58,0)}}
@keyframes rv-conf{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(var(--x),var(--y)) rotate(720deg);opacity:0}}
@keyframes rv-hint{0%,100%{transform:translateX(-50%)}50%{transform:translateX(-50%) translateX(10px)}}
.rv-grad{background:linear-gradient(90deg,#D4FF3A,#B9ADFF,#7B61FF,#D4FF3A);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:rv-grad 5s linear infinite}
.rv-reveal{opacity:0;transform:translateY(28px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}
.rv-reveal.on{opacity:1;transform:none}
.rv-tile{transition:transform .25s cubic-bezier(.2,.8,.2,1),background .25s,border-color .25s}
.rv-tile:hover{transform:translateY(-6px) rotate(-1deg);border-color:#D4FF3A;background:#1B1F33}
.rv-opt{transition:transform .15s,border-color .2s,background .2s}
.rv-opt:hover{transform:translateY(-3px)}
.rv-cta{animation:rv-pulse 1.8s infinite}
.rv-in{animation:rv-in .45s cubic-bezier(.2,.8,.2,1) both}
input[type=range].rv-range{-webkit-appearance:none;appearance:none;width:100%;height:10px;border-radius:99px;background:linear-gradient(90deg,#D4FF3A var(--p),#262A40 var(--p));outline:none}
input[type=range].rv-range::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;border-radius:50%;background:#fff;border:6px solid #7B61FF;cursor:pointer}
input[type=range].rv-range::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:#fff;border:6px solid #7B61FF;cursor:pointer}
@media (prefers-reduced-motion: reduce){.rv-grad,.rv-cta,[data-float]{animation:none!important}.rv-reveal{opacity:1;transform:none}}
@media (max-width: 760px){.rv-sticky{display:flex!important}}
`;

function Reveal({ children, delay = 0, style }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={'rv-reveal' + (on ? ' on' : '')} style={{ transitionDelay: delay + 'ms', ...style }}>{children}</div>;
}

function BeforeAfter({ t }) {
  const [pair, setPair] = useState(0);
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const box = useRef(null);
  const drag = useRef(false);
  useEffect(() => {
    if (touched) return;
    let raf, start;
    const loop = (ts) => { if (!start) start = ts; const k = (ts - start) / 1000; setPos(50 + Math.sin(k * 1.2) * 28); raf = requestAnimationFrame(loop); };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [touched]);
  const move = (x) => { const r = box.current.getBoundingClientRect(); setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100))); };
  return (
    <div style={{ position: 'relative' }}>
      <div ref={box} role="slider" aria-label={t.drag} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { setTouched(true); setPos((p) => Math.max(0, Math.min(100, p + (e.key === 'ArrowLeft' ? -5 : 5)))); } }}
        onPointerDown={(e) => { drag.current = true; setTouched(true); e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
        onPointerMove={(e) => { if (drag.current) move(e.clientX); }}
        onPointerUp={() => { drag.current = false; }}
        style={{ position: 'relative', width: '100%', aspectRatio: '3 / 4', maxHeight: '78vh', marginInline: 'auto', borderRadius: 28, overflow: 'hidden', cursor: 'ew-resize', touchAction: 'none', boxShadow: '0 40px 100px rgba(0,0,0,.55)', border: `1px solid ${LINE}`, userSelect: 'none' }}>
        <img src={`/reno/${PAIRS[pair]}-before.jpg`} alt={`${t.pairs[pair]} – ${t.before}`} draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <img src={`/reno/${PAIRS[pair]}-after.jpg`} alt={`${t.pairs[pair]} – ${t.after}`} draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <span style={{ position: 'absolute', top: 14, left: 14, background: LIME, color: INK, font: '800 14px var(--font-unbounded), sans-serif', padding: '8px 14px', borderRadius: 12, opacity: pos > 12 ? 1 : 0, transition: 'opacity .2s' }}>{t.after}</span>
        <span style={{ position: 'absolute', top: 14, right: 14, background: INK, color: '#fff', font: '800 14px var(--font-unbounded), sans-serif', padding: '8px 14px', borderRadius: 12, opacity: pos < 88 ? 1 : 0, transition: 'opacity .2s' }}>{t.before}</span>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 4, marginLeft: -2, background: '#fff', boxShadow: '0 0 24px rgba(0,0,0,.4)' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', width: 54, height: 54, margin: '-27px 0 0 -27px', borderRadius: '50%', background: '#fff', color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 20, boxShadow: '0 6px 20px rgba(0,0,0,.35)' }}>⟷</div>
        </div>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 16 }}>
        {t.pairs.map((n, i) => (
          <button key={n} role="tab" aria-selected={pair === i} onClick={() => { setPair(i); setTouched(true); setPos(50); }} style={{ border: `1.5px solid ${pair === i ? LIME : LINE}`, background: pair === i ? LIME : 'rgba(255,255,255,.04)', color: pair === i ? INK : '#fff', borderRadius: 99, padding: '9px 16px', font: '800 14px var(--font-manrope), sans-serif', cursor: 'pointer' }}>{n}</button>
        ))}
      </div>
      <div aria-hidden="true" style={{ display: 'none' }}>{PAIRS.map((k) => <img key={k} src={`/reno/${k}-after.jpg`} alt="" loading="lazy" />)}</div>
      <p style={{ margin: '12px 0 0', textAlign: 'center', color: MUTED, fontSize: 13, fontWeight: 700 }}>📷 {t.real}{!touched ? ` · 👆 ${t.drag}` : ''}</p>
    </div>
  );
}

function Confetti() {
  const bits = Array.from({ length: 36 }, (_, i) => i);
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '50%', top: 60, width: 0, height: 0, pointerEvents: 'none' }}>
      {bits.map((i) => {
        const a = (i / bits.length) * Math.PI * 2, d = 140 + (i % 5) * 40;
        return <span key={i} style={{ position: 'absolute', width: 10, height: 16, borderRadius: 3, background: [LIME, VIO, '#fff', '#B9ADFF', '#FFC93A'][i % 5], '--x': `${Math.cos(a) * d}px`, '--y': `${Math.sin(a) * d + 120}px`, animation: `rv-conf 1.4s ${(i % 6) * 0.03}s cubic-bezier(.2,.8,.2,1) forwards` }} />;
      })}
    </div>
  );
}

const PAIRS = ['wall', 'bath', 'room', 'hall', 'elec'];
const GALLERY = ['wall-after', 'tile-bath-grey', 'bath-after', 'tile-onyx-wall', 'elec-labels', 'tile-bath-walkin', 'room-after', 'tile-kitchen', 'elec-panel', 'tile-onyx-glass', 'hall2-after', 'tile-mosaic', 'elec-wiring', 'tile-onyx-bath', 'hall-after'];

const SCOPE_KEYS = ['demolition', 'electric', 'plumbing', 'tiles', 'drywall', 'painting', 'floors', 'bathroom', 'kitchen', 'doors', 'material', 'waste'];

function Configurator({ t, lang }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ object: '', area: 55, state: '', scope: [], when: '', city: '', name: '', phone: '', email: '', msg: '', consent: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const ok = [!!f.object, !!f.state, f.scope.length > 0, !!f.when, true][step];
  const toggle = (k) => set('scope', f.scope.includes(k) ? f.scope.filter((x) => x !== k) : [...f.scope, k]);
  const allOn = f.scope.length === SCOPE_KEYS.length;

  async function submit() {
    if (f.name.trim().length < 2) return setErr(t.eName);
    if (f.phone.replace(/\D/g, '').length < 6) return setErr(t.ePhone);
    if (!f.consent) return setErr(t.eConsent);
    setErr(''); setBusy(true);
    const row = {
      name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() || null, object: f.object, area: Math.round(+f.area) || null,
      scope: f.scope.map((k) => t.svc[SCOPE_KEYS.indexOf(k)][1]), state: f.state, start_when: f.when, city: f.city.trim() || null,
      message: f.msg.trim() || null, lang,
    };
    const r = supabase ? await supabase.from('renovation_leads').insert(row) : { error: null };
    setBusy(false);
    if (r.error) { setErr(t.err); return; }
    setDone(true);
  }

  const opt = (active) => ({ border: `2px solid ${active ? LIME : LINE}`, background: active ? 'rgba(212,255,58,.08)' : INK, color: '#fff', borderRadius: 18, cursor: 'pointer', font: '800 16px var(--font-manrope), sans-serif' });

  if (done) return (
    <div style={{ ...ui.card, position: 'relative', overflow: 'hidden', textAlign: 'center', padding: '56px 24px', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', borderColor: LIME }}>
      <Confetti />
      <div style={{ width: 110, height: 110, borderRadius: '50%', background: LIME, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'rv-pop .6s both' }}>
        <svg width="60" height="60" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <h3 style={{ ...ui.h, fontSize: 28 }}>{t.doneT}</h3>
      <p style={{ margin: 0, color: MUTED, fontSize: 17, maxWidth: 440, lineHeight: 1.5 }}>{t.doneS}</p>
      <a href={homePath(lang)} style={{ ...ui.btn, ...ui.ghost }}>{t.again}</a>
    </div>
  );

  return (
    <div style={{ ...ui.card, padding: 'clamp(20px, 4vw, 36px)', display: 'flex', flexDirection: 'column', gap: 22, borderColor: '#33385A', boxShadow: '0 40px 120px rgba(123,97,255,.18)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ color: MUTED, fontWeight: 800, fontSize: 14, whiteSpace: 'nowrap' }}>{t.step} {step + 1} {t.of} 5</span>
        <div style={{ flex: 1, height: 8, borderRadius: 99, background: LINE, overflow: 'hidden' }}>
          <div style={{ width: `${((step + 1) / 5) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${VIO}, ${LIME})`, borderRadius: 99, transition: 'width .4s cubic-bezier(.2,.8,.2,1)' }} />
        </div>
      </div>

      <div key={step} className="rv-in" style={{ display: 'flex', flexDirection: 'column', gap: 18, minHeight: 260 }}>
        {step === 0 && <>
          <h3 style={{ ...ui.h, fontSize: 24 }}>{t.q1}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
            {Object.entries(t.obj).map(([k, [ic, label]]) => (
              <button key={k} className="rv-opt" onClick={() => { set('object', k); setTimeout(() => setStep(1), 220); }} style={{ ...opt(f.object === k), padding: '22px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 40 }}>{ic}</span>{label}
              </button>
            ))}
          </div>
        </>}

        {step === 1 && <>
          <h3 style={{ ...ui.h, fontSize: 24 }}>{t.q2}</h3>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ color: MUTED, fontWeight: 800 }}>{t.area}</span>
            <span style={{ ...ui.h, fontSize: 44, color: LIME }}>{f.area}</span><span style={{ fontWeight: 800, fontSize: 20 }}>{t.m2}</span>
          </div>
          <input className="rv-range" type="range" min="5" max="250" step="1" value={f.area} onChange={(e) => set('area', +e.target.value)} style={{ '--p': `${((f.area - 5) / 245) * 100}%` }} aria-label={t.area} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
            {Object.entries(t.st).map(([k, label]) => (
              <button key={k} className="rv-opt" onClick={() => set('state', k)} style={{ ...opt(f.state === k), padding: '16px 12px' }}>{label}</button>
            ))}
          </div>
        </>}

        {step === 2 && <>
          <h3 style={{ ...ui.h, fontSize: 24 }}>{t.q3}</h3>
          <button className="rv-opt" onClick={() => set('scope', allOn ? [] : [...SCOPE_KEYS])} style={{ ...opt(allOn), padding: '16px', background: allOn ? LIME : INK, color: allOn ? INK : '#fff' }}>{t.all}</button>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {SCOPE_KEYS.map((k, i) => (
              <button key={k} className="rv-opt" onClick={() => toggle(k)} style={{ ...opt(f.scope.includes(k)), padding: '12px 16px', fontSize: 15 }}>{t.svc[i][0]} {t.svc[i][1]}</button>
            ))}
          </div>
        </>}

        {step === 3 && <>
          <h3 style={{ ...ui.h, fontSize: 24 }}>{t.q4}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
            {Object.entries(t.when).map(([k, label]) => (
              <button key={k} className="rv-opt" onClick={() => set('when', k)} style={{ ...opt(f.when === k), padding: '16px 12px' }}>{label}</button>
            ))}
          </div>
          <label style={ui.label}>{t.city}<input style={ui.input} value={f.city} onChange={(e) => set('city', e.target.value)} placeholder={t.cityPh} maxLength={120} /></label>
        </>}

        {step === 4 && <>
          <h3 style={{ ...ui.h, fontSize: 24 }}>{t.q5}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <label style={ui.label}>{t.name}<input style={ui.input} value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={120} autoComplete="name" /></label>
            <label style={ui.label}>{t.phone}<input style={ui.input} type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} maxLength={40} autoComplete="tel" placeholder="+420" /></label>
            <label style={{ ...ui.label, gridColumn: '1 / -1' }}>{t.email}<input style={ui.input} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} maxLength={200} autoComplete="email" /></label>
            <label style={{ ...ui.label, gridColumn: '1 / -1' }}>{t.msg}<textarea style={{ ...ui.input, height: 96, padding: 12, resize: 'vertical' }} value={f.msg} onChange={(e) => set('msg', e.target.value)} maxLength={1500} placeholder={t.msgPh} /></label>
          </div>
          <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, color: MUTED, cursor: 'pointer' }}>
            <input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} style={{ width: 20, height: 20, accentColor: LIME, flex: 'none', marginTop: 1 }} />{t.consent}
          </label>
        </>}
      </div>

      {err && <div role="alert" style={{ background: '#3A1C22', color: '#FF8A80', borderRadius: 12, padding: '12px 14px', fontWeight: 700 }}>{err}</div>}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
        <button onClick={() => { setErr(''); setStep(step - 1); }} disabled={step === 0} style={{ ...ui.btn, ...ui.ghost, visibility: step === 0 ? 'hidden' : 'visible' }}>← {t.prev}</button>
        {step < 4
          ? <button onClick={() => ok && setStep(step + 1)} disabled={!ok} style={{ ...ui.btn, background: LIME, color: INK, opacity: ok ? 1 : 0.4, cursor: ok ? 'pointer' : 'not-allowed' }}>{t.next} →</button>
          : <button onClick={submit} disabled={busy} className="rv-cta" style={{ ...ui.btn, background: LIME, color: INK, opacity: busy ? 0.6 : 1 }}>{busy ? t.sending : t.send} 🚀</button>}
      </div>
    </div>
  );
}

function Gallery({ t }) {
  const box = useRef(null);
  const go = (d) => { const el = box.current; if (el) el.scrollBy({ left: d * Math.min(el.clientWidth * 0.8, 680), behavior: 'smooth' }); };
  const arrow = { width: 48, height: 48, borderRadius: '50%', border: `1.5px solid ${LINE}`, background: 'rgba(255,255,255,.06)', color: '#fff', fontSize: 20, fontWeight: 900, cursor: 'pointer' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div ref={box} style={{ display: 'flex', gap: 14, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 8 }}>
        {GALLERY.map((g) => (
          <a key={g} href={`/reno/${g}.jpg`} target="_blank" rel="noreferrer" className="rv-tile" style={{ flex: 'none', width: 'min(78vw, 320px)', aspectRatio: '3 / 4', borderRadius: 24, overflow: 'hidden', scrollSnapAlign: 'start', border: `1px solid ${LINE}`, display: 'block' }}>
            <img src={`/reno/${g}.jpg`} alt={t.galT} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </a>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button type="button" aria-label="←" onClick={() => go(-1)} style={arrow}>←</button>
        <button type="button" aria-label="→" onClick={() => go(1)} style={arrow}>→</button>
        <span style={{ color: MUTED, fontSize: 14, fontWeight: 700 }}>📷 {GALLERY.length}</span>
      </div>
    </div>
  );
}

export default function RenoView({ lang = 'cs' }) {
  const [faq, setFaq] = useState(0);
  const t = T[lang] || T.uk;
  useEffect(() => { rememberLang(lang); trackVisit(); }, [lang]);
  const go = () => document.getElementById('kalkulacka')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const tel = 'tel:' + PHONE.replace(/\s/g, '');
  const marquee = [...t.svc, ...t.svc];

  return (
    <main style={{ ...ui.page, padding: 0, overflowX: 'hidden', position: 'relative' }}>
      <style>{CSS}</style>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, height: 900, background: 'radial-gradient(700px 500px at 15% 10%, rgba(123,97,255,.35), transparent 70%), radial-gradient(600px 500px at 90% 30%, rgba(212,255,58,.14), transparent 70%)', pointerEvents: 'none' }} />
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, height: 900, backgroundImage: 'radial-gradient(rgba(255,255,255,.07) 1.2px, transparent 1.2px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

      <div style={{ ...ui.wrap, padding: '20px 16px 0', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Logo href={homePath(lang)} />
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <LangLinks lang={lang} paths={{ uk: renoPath('uk'), cs: renoPath('cs'), en: renoPath('en') }} />
            <a href={tel} style={{ color: '#fff', fontWeight: 800, textDecoration: 'none' }}>📞 <span style={{ whiteSpace: 'nowrap' }}>{PHONE}</span></a>
            <a href={homePath(lang)} style={{ color: MUTED, fontWeight: 700, textDecoration: 'none' }}>{t.back}</a>
          </div>
        </div>

        {/* HERO */}
        <section style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px, 5vw, 60px)', alignItems: 'center', padding: 'clamp(28px, 6vw, 70px) 0 40px' }}>
          <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: 22, minWidth: 0 }}>
            <span className="rv-in" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 99, border: `1px solid ${LINE}`, background: 'rgba(255,255,255,.04)', fontWeight: 800, fontSize: 14 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: LIME, boxShadow: `0 0 12px ${LIME}` }} /> {t.kicker}
            </span>
            <h1 className="rv-in" style={{ ...ui.h, fontSize: lang === 'uk' ? 'clamp(40px, 7vw, 82px)' : 'clamp(36px, 5.2vw, 58px)', lineHeight: 1.02, letterSpacing: '-.03em', animationDelay: '.08s' }}>
              {t.h1a}<br /><span className="rv-grad">{t.h1b}</span><br />{t.h1c}
            </h1>
            <p className="rv-in" style={{ margin: 0, fontSize: 'clamp(16px, 2vw, 19px)', lineHeight: 1.6, color: '#C9CDE0', maxWidth: 540, animationDelay: '.16s' }}>{t.sub}</p>
            <p className="rv-in" style={{ margin: 0, maxWidth: 540, padding: '12px 16px', borderRadius: 14, background: 'rgba(212,255,58,.08)', border: '1px solid rgba(212,255,58,.3)', color: '#E6F7A8', fontSize: 14, fontWeight: 700, lineHeight: 1.5, animationDelay: '.2s' }}>{t.partner}</p>
            <div className="rv-in" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', animationDelay: '.24s' }}>
              <button onClick={go} className="rv-cta" style={{ ...ui.btn, height: 58, padding: '0 28px', fontSize: 17, background: LIME, color: INK }}>{t.cta} →</button>
              <a href={tel} style={{ ...ui.btn, ...ui.ghost, height: 58, padding: '0 24px', fontSize: 17 }}>📞 {t.call}</a>
            </div>
          </div>
          <div className="rv-in" style={{ flex: '1 1 380px', minWidth: 0, position: 'relative', animationDelay: '.2s', paddingBottom: 30 }}>
            <span data-float style={{ position: 'absolute', zIndex: 2, left: -14, top: -22, fontSize: 46, '--r': '-12deg', animation: 'rv-float 4s ease-in-out infinite' }}>🔨</span>
            <span data-float style={{ position: 'absolute', zIndex: 2, right: -10, top: '42%', fontSize: 46, '--r': '10deg', animation: 'rv-float 4.6s .6s ease-in-out infinite' }}>🎨</span>
            <BeforeAfter t={t} />
          </div>
        </section>
      </div>

      {/* MARQUEE */}
      <div style={{ background: LIME, color: INK, transform: 'rotate(-1.5deg)', margin: '30px -20px', padding: '16px 0', overflow: 'hidden', boxShadow: '0 20px 60px rgba(212,255,58,.2)' }}>
        <div style={{ display: 'flex', gap: 36, width: 'max-content', animation: 'rv-marq 30s linear infinite', font: '800 20px var(--font-unbounded), sans-serif', whiteSpace: 'nowrap' }}>
          {marquee.map(([ic, s], i) => <span key={i}>{ic} {s}</span>)}
        </div>
      </div>

      <div style={{ ...ui.wrap, padding: '30px 16px 120px', gap: 'clamp(56px, 9vw, 100px)' }}>
        {/* PERKS */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
          {t.perks.map(([ic, h, s], i) => (
            <Reveal key={h} delay={i * 90}>
              <div className="rv-tile" style={{ ...ui.card, height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ width: 56, height: 56, borderRadius: 16, background: i % 2 ? VIO : LIME, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{ic}</span>
                <b style={{ ...ui.h, fontSize: 18 }}>{h}</b>
                <span style={{ color: MUTED, lineHeight: 1.5 }}>{s}</span>
              </div>
            </Reveal>
          ))}
        </section>

        {/* SERVICES */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Reveal><h2 style={{ ...ui.h, fontSize: 'clamp(28px, 4.5vw, 46px)' }}>{t.svcT}</h2><p style={{ margin: '10px 0 0', color: MUTED, fontSize: 17 }}>{t.svcS}</p></Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 12 }}>
            {t.svc.map(([ic, s], i) => (
              <Reveal key={s} delay={(i % 4) * 70}>
                <div className="rv-tile" style={{ ...ui.card, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, height: '100%', boxSizing: 'border-box' }}>
                  <span style={{ fontSize: 34 }}>{ic}</span><b style={{ fontSize: 16 }}>{s}</b>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* GALLERY */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Reveal><h2 style={{ ...ui.h, fontSize: 'clamp(28px, 4.5vw, 46px)' }}>{t.galT}</h2><p style={{ margin: '10px 0 0', color: MUTED, fontSize: 17 }}>{t.galS}</p></Reveal>
          <Gallery t={t} />
        </section>

        {/* HOW */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Reveal><h2 style={{ ...ui.h, fontSize: 'clamp(28px, 4.5vw, 46px)' }}>{t.howT}</h2></Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, counterReset: 'st' }}>
            {t.how.map(([h, s], i) => (
              <Reveal key={h} delay={i * 80}>
                <div style={{ position: 'relative', ...ui.card, padding: 20, height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8, background: i === t.how.length - 1 ? LIME : CARD, color: i === t.how.length - 1 ? INK : '#fff' }}>
                  <span style={{ ...ui.h, fontSize: 38, color: i === t.how.length - 1 ? INK : i % 2 ? '#B9ADFF' : LIME }}>{String(i + 1).padStart(2, '0')}</span>
                  <b style={{ fontSize: 17 }}>{h}</b>
                  <span style={{ fontSize: 14, lineHeight: 1.5, opacity: 0.8 }}>{s}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CONFIGURATOR */}
        <section id="kalkulacka" style={{ display: 'flex', flexDirection: 'column', gap: 22, scrollMarginTop: 20 }}>
          <Reveal>
            <h2 style={{ ...ui.h, fontSize: 'clamp(28px, 4.5vw, 46px)' }}><span className="rv-grad">{t.cfgT}</span></h2>
            <p style={{ margin: '10px 0 0', color: MUTED, fontSize: 17 }}>{t.cfgS}</p>
          </Reveal>
          <Configurator t={t} lang={lang} />
        </section>

        {/* FAQ */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 820 }}>
          <Reveal><h2 style={{ ...ui.h, fontSize: 'clamp(26px, 4vw, 40px)' }}>{t.faqT}</h2></Reveal>
          {t.faq.map(([q, a], i) => (
            <div key={q} style={{ ...ui.card, padding: 0, overflow: 'hidden', borderColor: faq === i ? '#3A3F5C' : LINE }}>
              <button onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i} style={{ width: '100%', border: 0, background: 'none', color: '#fff', padding: '20px 22px', display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'center', cursor: 'pointer', font: '800 17px var(--font-manrope), sans-serif', textAlign: 'left' }}>
                {q}<span style={{ color: LIME, fontSize: 26, transition: 'transform .25s', transform: faq === i ? 'rotate(45deg)' : 'none', flex: 'none' }}>+</span>
              </button>
              {faq === i && <p className="rv-in" style={{ margin: 0, padding: '0 22px 20px', color: '#C9CDE0', lineHeight: 1.6 }}>{a}</p>}
            </div>
          ))}
        </section>
      </div>

      {/* Mobile sticky bar */}
      <div className="rv-sticky" style={{ display: 'none', position: 'fixed', left: 12, right: 12, bottom: 12, zIndex: 30, gap: 10 }}>
        <a href={tel} aria-label={t.call} style={{ ...ui.btn, width: 56, padding: 0, background: CARD, color: '#fff', border: `1px solid ${LINE}`, flex: 'none' }}>📞</a>
        <button onClick={go} style={{ ...ui.btn, flex: 1, background: LIME, color: INK, boxShadow: '0 10px 30px rgba(0,0,0,.5)' }}>{t.sticky} →</button>
      </div>
    </main>
  );
}
