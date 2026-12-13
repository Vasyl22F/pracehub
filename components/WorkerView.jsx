'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { trackVisit } from '../lib/track';
import { CATS, CITIES, LIME, INK, LINE, MUTED, ui, TopBar, fmtDate, readLang, Stars, RatingLine, RW } from './shared';

const T = {
  uk: { back: '← На головну', loading: 'Завантаження…', notFound: 'Профіль не знайдено.', worker: 'Майстер / виконавець', customer: 'Замовник', since: 'На ÚkolHub з', services: 'Послуги', reviews: 'Відгуки замовників', none: 'Поки що немає відгуків.', anon: 'Замовник' },
  cs: { back: '← Na hlavní stránku', loading: 'Načítání…', notFound: 'Profil nebyl nalezen.', worker: 'Řemeslník / pracovník', customer: 'Zadavatel', since: 'Na ÚkolHub od', services: 'Služby', reviews: 'Hodnocení zadavatelů', none: 'Zatím žádná hodnocení.', anon: 'Zadavatel' },
  en: { back: '← Home', loading: 'Loading…', notFound: 'Profile not found.', worker: 'Pro / worker', customer: 'Customer', since: 'On ÚkolHub since', services: 'Services', reviews: 'Customer reviews', none: 'No reviews yet.', anon: 'Customer' },
};

export default function WorkerView({ id }) {
  const [lang, setLang] = useState('uk');
  const [p, setP] = useState(undefined);
  const [list, setList] = useState([]);
  const t = T[lang] || T.uk;

  useEffect(() => { trackVisit(); }, []);
  useEffect(() => {
    setLang(readLang());
    if (!supabase || !id) { setP(null); return; }
    (async () => {
      const [a, b] = await Promise.all([supabase.rpc('worker_profile', { p_id: id }), supabase.rpc('worker_reviews', { p_id: id })]);
      setP(a.data && a.data[0] ? a.data[0] : null);
      setList(b.data || []);
    })();
  }, [id]);

  const bar = <TopBar right={<a href="/" style={{ color: MUTED, fontWeight: 700, textDecoration: 'none' }}>{t.back}</a>} />;
  if (p === undefined) return <main style={ui.page}><div style={ui.wrap}>{bar}<p style={{ color: MUTED }}>{t.loading}</p></div></main>;
  if (p === null) return <main style={ui.page}><div style={ui.wrap}>{bar}<div style={{ ...ui.card, textAlign: 'center', padding: 40 }}><span style={{ ...ui.h, fontSize: 20 }}>{t.notFound}</span></div></div></main>;

  const name = p.name || '—';
  const ini = name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const svc = (p.services || []).filter((s) => CATS[lang][s]);

  return (
    <main style={ui.page}>
      <div style={{ ...ui.wrap, maxWidth: 820 }}>
        {bar}
        <div style={{ ...ui.card, display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ width: 84, height: 84, borderRadius: 24, background: LIME, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', ...ui.h, fontSize: 30, flex: 'none' }}>{ini}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
            <h1 style={{ ...ui.h, fontSize: 'clamp(22px, 4vw, 32px)' }}>{name}</h1>
            <span style={{ color: MUTED, fontSize: 14 }}>{p.role === 'customer' ? t.customer : t.worker}{p.city != null && CITIES[lang][p.city] ? ` · 📍 ${CITIES[lang][p.city]}` : ''} · {t.since} {fmtDate(p.member_since, lang)}</span>
            <RatingLine rating={p.rating} count={+p.reviews} words={RW[lang] || RW.uk} />
          </div>
        </div>
        {svc.length > 0 && (
          <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ ...ui.h, fontSize: 18 }}>{t.services}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{svc.map((s) => <span key={s} style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '6px 12px', fontWeight: 700, fontSize: 14 }}>{CATS[lang][s]}</span>)}</div>
          </div>
        )}
        <div style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...ui.h, fontSize: 18 }}>{t.reviews} · {list.length}</h2>
          {list.length === 0 && <span style={{ color: MUTED }}>{t.none}</span>}
          {list.map((r, i) => (
            <div key={i} style={{ borderTop: `1px solid ${LINE}`, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <Stars value={r.rating} /> <b>{r.author || t.anon}</b> <span style={{ color: MUTED, fontSize: 13 }}>{fmtDate(r.created_at, lang)}</span>
              </div>
              {r.job_title && <span style={{ color: MUTED, fontSize: 13 }}>«{r.job_title}»</span>}
              {r.text && <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{r.text}</p>}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
