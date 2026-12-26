'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { trackVisit } from '../lib/track';
import { countView } from '../lib/views';
import PostMeta from './PostMeta';

import { CATS, CITIES, LIME, INK, CARD, LINE, MUTED, PAL, ui, Logo, fmt, fmtDate, readLang, Stars, StarPicker, RatingLine, RW } from './shared';

const T = {
  uk: {
    back: '← Усі оголошення', cats: ['Будівництво', 'Ремонт', 'Прибирання', 'Склад', 'Доставка', 'Переїзди', 'Догляд', 'IT та дизайн'],
    cities: ['Прага', 'Брно', 'Острава', 'Пльзень', 'Ліберець', 'Інше місто'], perJob: 'за роботу', perHour: 'за годину', budget: 'Бюджет',
    date: 'Коли', anyDate: 'За домовленістю', posted: 'Опубліковано', desc: 'Що потрібно зробити', contact: 'Контакт замовника',
    loginNote: 'Щоб відгукнутися і побачити телефон замовника, увійдіть або зареєструйтесь. Це безкоштовно.', login: 'Увійти', signup: 'Зареєструватися',
    msgLabel: 'Коротке повідомлення замовнику (необов’язково)', msgPh: 'Наприклад: Маю досвід 5 років, можу прийти завтра о 9:00.',
    respond: 'Відгукнутися і показати контакт', sending: 'Надсилаємо…', responded: 'Ви відгукнулися. Замовник отримав лист із вашими контактами.',
    own: 'Це ваше оголошення.', yourResp: 'Відгуки', noResp: 'Поки що ніхто не відгукнувся.',
    phone: 'Телефон', email: 'Email', address: 'Адреса', map: 'Відкрити на карті', notFound: 'Оголошення не знайдено або його вже закрили.',
    err: 'Не вдалося. Спробуйте ще раз.', safety: 'Не платіть передоплату незнайомим людям і не надсилайте дані картки.', loading: 'Завантаження…', share: 'Поділитися', copied: 'Посилання скопійовано', my: 'Мої оголошення', rate: 'Оцінити роботу', rateEdit: 'Змінити оцінку', rateTextPh: 'Як пройшла робота? (необов’язково)', save: 'Зберегти', cancel: 'Скасувати', yourRating: 'Ваша оцінка', profile: 'Профіль майстра',
  },
  cs: {
    back: '← Všechny zakázky', cats: ['Stavebnictví', 'Opravy', 'Úklid', 'Sklad', 'Doručování', 'Stěhování', 'Péče', 'IT a design'],
    cities: ['Praha', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Jiné město'], perJob: 'za práci', perHour: 'za hodinu', budget: 'Rozpočet',
    date: 'Kdy', anyDate: 'Dle dohody', posted: 'Zveřejněno', desc: 'Co je potřeba udělat', contact: 'Kontakt na zadavatele',
    loginNote: 'Pro reakci a zobrazení telefonu zadavatele se přihlaste nebo zaregistrujte. Je to zdarma.', login: 'Přihlásit se', signup: 'Registrace',
    msgLabel: 'Krátká zpráva zadavateli (nepovinné)', msgPh: 'Např.: Mám 5 let praxe, můžu přijít zítra v 9:00.',
    respond: 'Reagovat a zobrazit kontakt', sending: 'Odesíláme…', responded: 'Reagovali jste. Zadavatel dostal e-mail s vašimi kontakty.',
    own: 'Toto je váš inzerát.', yourResp: 'Reakce', noResp: 'Zatím nikdo nereagoval.',
    phone: 'Telefon', email: 'E-mail', address: 'Adresa', map: 'Otevřít na mapě', notFound: 'Inzerát nebyl nalezen nebo už byl uzavřen.',
    err: 'Nepodařilo se. Zkuste to znovu.', safety: 'Neplaťte zálohy neznámým lidem a neposílejte údaje o kartě.', loading: 'Načítání…', share: 'Sdílet', copied: 'Odkaz zkopírován', my: 'Moje inzeráty', rate: 'Ohodnotit práci', rateEdit: 'Změnit hodnocení', rateTextPh: 'Jak práce proběhla? (nepovinné)', save: 'Uložit', cancel: 'Zrušit', yourRating: 'Vaše hodnocení', profile: 'Profil řemeslníka',
  },
  en: {
    back: '← All listings', cats: ['Construction', 'Repairs', 'Cleaning', 'Warehouse', 'Delivery', 'Moving', 'Care', 'IT & design'],
    cities: ['Prague', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Other city'], perJob: 'per job', perHour: 'per hour', budget: 'Budget',
    date: 'When', anyDate: 'By agreement', posted: 'Posted', desc: 'What needs doing', contact: 'Customer contact',
    loginNote: 'Sign in or create a free account to respond and see the customer’s phone.', login: 'Sign in', signup: 'Sign up',
    msgLabel: 'Short message to the customer (optional)', msgPh: 'E.g.: 5 years of experience, I can come tomorrow at 9:00.',
    respond: 'Respond and show contact', sending: 'Sending…', responded: 'You responded. The customer got an e-mail with your contacts.',
    own: 'This is your listing.', yourResp: 'Responses', noResp: 'No responses yet.',
    phone: 'Phone', email: 'E-mail', address: 'Address', map: 'Open on map', notFound: 'Listing not found or already closed.',
    err: 'Something went wrong. Please try again.', safety: 'Never pay deposits to strangers or share card details.', loading: 'Loading…', share: 'Share', copied: 'Link copied', my: 'My listings', rate: 'Rate the work', rateEdit: 'Change rating', rateTextPh: 'How did it go? (optional)', save: 'Save', cancel: 'Cancel', yourRating: 'Your rating', profile: 'Worker profile',
  },
};

export default function JobView({ id, initial }) {
  const [lang, setLang] = useState('uk');
  const [job, setJob] = useState(initial || undefined); // undefined = loading, null = not found
  const [uid, setUid] = useState(null);
  const [contact, setContact] = useState(null);
  const [responses, setResponses] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [photo, setPhoto] = useState(0);
  const [note, setNote] = useState('');
  const [rateFor, setRateFor] = useState(null); // { user_id, rating, text }
  const loadResponders = async () => { const r = await supabase.rpc('job_responders', { p_job: id }); setResponses(r.data || []); };
  const t = T[lang] || T.uk;

  useEffect(() => { trackVisit(); }, []);
  useEffect(() => {
    setLang(readLang());
    if (!supabase || !id) { setJob(null); return; }
    (async () => {
      const { data: sess } = await supabase.auth.getSession();
      const me = sess?.session?.user?.id || null;
      setUid(me);
      const { data } = await supabase.from('jobs').select('id, user_id, title, category, description, city, work_date, budget, per, photos, status, created_at').eq('id', id).maybeSingle();
      setJob(data || null);
      if (data && data.status === 'active' && data.user_id !== me) countView(id);
      if (!data || !me) return;
      if (data.user_id === me) {
        const [p, r] = await Promise.all([
          supabase.from('job_private').select('address, phone, email').eq('job_id', id).maybeSingle(),
          supabase.rpc('job_responders', { p_job: id }),
        ]);
        if (p.data) setContact(p.data);
        setResponses(r.data || []);
      } else {
        const mine = await supabase.from('job_responses').select('id').eq('job_id', id).eq('user_id', me).maybeSingle();
        if (mine.data) {
          const c = await supabase.rpc('respond_to_job', { p_job: id, p_message: null });
          if (!c.error && c.data && c.data[0]) setContact(c.data[0]);
        }
      }
    })();
  }, [id]);

  async function respond() {
    setBusy(true); setErr('');
    const { data, error } = await supabase.rpc('respond_to_job', { p_job: id, p_message: msg.trim() || null });
    setBusy(false);
    if (error || !data || !data[0]) { setErr(t.err); return; }
    setContact(data[0]);
  }
  async function saveRating() {
    if (!rateFor || !rateFor.rating) return;
    setBusy(true);
    const { error } = await supabase.rpc('leave_review', { p_job: id, p_worker: rateFor.user_id, p_rating: rateFor.rating, p_text: (rateFor.text || '').trim() || null });
    setBusy(false);
    if (error) { setNote(t.err); setTimeout(() => setNote(''), 3000); return; }
    setRateFor(null); loadResponders();
  }
  function share() {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title: job?.title, url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => { setNote(t.copied); setTimeout(() => setNote(''), 2500); });
  }

  const next = encodeURIComponent('/job/' + id);
  const header = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <Logo />
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {uid && <a href="/my" style={{ color: LIME, fontWeight: 700, textDecoration: 'none' }}>{t.my}</a>}
        <a href="/#jobs" style={{ color: MUTED, fontWeight: 700, textDecoration: 'none' }}>{t.back}</a>
      </div>
    </div>
  );

  if (job === undefined) return <main style={ui.page}><div style={ui.wrap}>{header}<p style={{ color: MUTED }}>{t.loading}</p></div></main>;
  if (job === null) return (
    <main style={ui.page}><div style={ui.wrap}>{header}
      <div style={{ ...ui.card, textAlign: 'center', padding: 40, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <span style={{ ...ui.h, fontSize: 22 }}>{t.notFound}</span>
        <a href="/" style={{ ...ui.btn, background: LIME, color: INK }}>{t.back}</a>
      </div>
    </div></main>
  );

  const own = uid && job.user_id === uid;
  const photos = job.photos || [];
  const mapUrl = contact?.address ? 'https://mapy.cz/zakladni?q=' + encodeURIComponent(contact.address) : null;

  return (
    <main style={ui.page}>
      <div style={ui.wrap}>
        {header}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
          {/* Left: photos and description */}
          <div style={{ flex: '999 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: INK, background: PAL[job.category % 4], borderRadius: 8, padding: '5px 10px' }}>{CATS[lang][job.category]}</span>
                <span style={{ color: MUTED, fontSize: 14 }}>📍 {CITIES[lang][job.city]}</span>
                <PostMeta id={id} date={job.created_at} label={t.posted} lang={lang} />
              </div>
              <h1 style={{ ...ui.h, fontSize: 'clamp(24px, 4vw, 36px)', lineHeight: 1.15 }}>{job.title}</h1>
              {photos.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <a href={photos[photo]} target="_blank" rel="noreferrer"><img src={photos[photo]} alt="" style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 18, display: 'block' }} /></a>
                  {photos.length > 1 && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {photos.map((p, i) => (
                        <button key={p} onClick={() => setPhoto(i)} style={{ padding: 0, border: `2px solid ${i === photo ? LIME : 'transparent'}`, borderRadius: 12, background: 'none', cursor: 'pointer' }}>
                          <img src={p} alt="" style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 10, display: 'block' }} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ ...ui.h, fontSize: 18 }}>{t.desc}</h2>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.6, color: '#D9DCEA', fontSize: 16 }}>{job.description}</p>
            </div>
          </div>

          {/* Right: budget and contact */}
          <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 20 }}>
            <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span style={{ color: MUTED, fontSize: 13, fontWeight: 700 }}>{t.budget}</span>
              <span style={{ ...ui.h, fontSize: 32, color: LIME }}>{fmt(job.budget)} Kč</span>
              <span style={{ color: MUTED, fontSize: 14 }}>{job.per === 1 ? t.perHour : t.perJob}</span>
              <div style={{ borderTop: `1px dashed ${LINE}`, paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span style={{ color: MUTED }}>{t.date}</span><b>{job.work_date ? fmtDate(job.work_date, lang) : t.anyDate}</b>
              </div>
              <button onClick={share} style={{ ...ui.btn, height: 44, background: 'transparent', color: '#fff', border: `1px solid ${LINE}` }}>↗ {t.share}</button>
              {note && <span style={{ color: LIME, fontWeight: 700, fontSize: 14, textAlign: 'center' }}>{note}</span>}
            </div>

            <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 14, border: `1px solid ${contact ? LIME : LINE}` }}>
              <h2 style={{ ...ui.h, fontSize: 18 }}>{t.contact}</h2>
              {own && <span style={{ color: LIME, fontWeight: 700 }}>{t.own}</span>}

              {contact ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {!own && <span style={{ fontSize: 14, color: '#C8F7A0' }}>✓ {t.responded}</span>}
                  <a href={`tel:${contact.phone}`} style={{ ...ui.btn, background: LIME, color: INK }}>📞 {contact.phone}</a>
                  <a href={`mailto:${contact.email}`} style={{ ...ui.btn, height: 46, background: 'transparent', color: '#fff', border: `1px solid ${LINE}`, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis' }}>✉️ {contact.email}</a>
                  <span style={{ fontSize: 14, color: MUTED }}>{t.address}: <b style={{ color: '#fff' }}>{contact.address}</b></span>
                  {mapUrl && <a href={mapUrl} target="_blank" rel="noreferrer" style={{ color: LIME, fontWeight: 700, fontSize: 14 }}>🗺 {t.map}</a>}
                </div>
              ) : !uid ? (
                <>
                  <p style={{ margin: 0, color: MUTED, lineHeight: 1.5 }}>{t.loginNote}</p>
                  <a href={`/?auth=login&next=${next}`} style={{ ...ui.btn, background: LIME, color: INK }}>{t.login}</a>
                  <a href={`/?auth=worker&next=${next}`} style={{ ...ui.btn, height: 46, background: 'transparent', color: '#fff', border: `1px solid ${LINE}` }}>{t.signup}</a>
                </>
              ) : (
                <>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, fontWeight: 700, color: MUTED }}>{t.msgLabel}
                    <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} placeholder={t.msgPh} style={{ minHeight: 96, borderRadius: 12, border: `1.5px solid ${LINE}`, background: INK, color: '#fff', padding: 12, font: '500 15px var(--font-manrope), sans-serif', resize: 'vertical' }} />
                  </label>
                  <button onClick={respond} disabled={busy} style={{ ...ui.btn, background: LIME, color: INK, opacity: busy ? 0.6 : 1 }}>{busy ? t.sending : t.respond}</button>
                  {err && <span style={{ color: '#FF8A80', fontWeight: 700 }}>{err}</span>}
                </>
              )}
              <span style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>⚠️ {t.safety}</span>
            </div>

            {own && (
              <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ ...ui.h, fontSize: 18 }}>{t.yourResp} · {responses.length}</h2>
                {responses.length === 0 && <span style={{ color: MUTED }}>{t.noResp}</span>}
                {responses.map((r, i) => (
                  <div key={r.user_id || i} style={{ borderTop: `1px solid ${LINE}`, paddingTop: 10, fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {r.user_id ? <a href={`/worker/${r.user_id}`} style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>{r.name || '—'} ›</a> : <b style={{ fontSize: 15 }}>{r.name || '—'}</b>}
                    <RatingLine rating={r.rating} count={+r.reviews} words={RW[lang] || RW.uk} />
                    <span>{r.phone && <a href={`tel:${r.phone}`} style={{ color: LIME, fontWeight: 700 }}>{r.phone}</a>}{r.email && <> · <a href={`mailto:${r.email}`} style={{ color: LIME }}>{r.email}</a></>}</span>
                    <span style={{ color: MUTED }}>{fmtDate(r.created_at, lang)}</span>
                    {r.message && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{r.message}</p>}
                    {rateFor && rateFor.user_id === r.user_id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: INK, borderRadius: 14, padding: 12 }}>
                        <StarPicker value={rateFor.rating} onChange={(v) => setRateFor({ ...rateFor, rating: v })} />
                        <textarea value={rateFor.text} onChange={(e) => setRateFor({ ...rateFor, text: e.target.value })} maxLength={500} placeholder={t.rateTextPh} style={{ ...ui.input, height: 80, padding: 10, resize: 'vertical' }} />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button onClick={saveRating} disabled={!rateFor.rating || busy} style={{ ...ui.btn, height: 40, background: LIME, color: INK, opacity: !rateFor.rating || busy ? 0.5 : 1 }}>{t.save}</button>
                          <button onClick={() => setRateFor(null)} style={{ ...ui.btn, ...ui.ghost, height: 40 }}>{t.cancel}</button>
                        </div>
                      </div>
                    ) : r.user_id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        {r.my_rating ? <span style={{ fontSize: 13, color: MUTED, display: 'inline-flex', gap: 6, alignItems: 'center' }}>{t.yourRating}: <Stars value={r.my_rating} size={14} /></span> : null}
                        <button onClick={() => setRateFor({ user_id: r.user_id, rating: r.my_rating || 0, text: r.my_text || '' })} style={{ ...ui.btn, ...ui.ghost, height: 36, fontSize: 13, padding: '0 12px' }}>★ {r.my_rating ? t.rateEdit : t.rate}</button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
