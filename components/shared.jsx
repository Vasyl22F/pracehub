'use client';
import { useState } from 'react';

import { LIME, VIO, INK, CARD, LINE, MUTED, PAL, CATS, CITIES, ui, fmt } from '../lib/theme';

export { LIME, VIO, INK, CARD, LINE, MUTED, PAL, CATS, CITIES, ui, fmt };

export function readLang() {
  try { const l = JSON.parse(window.localStorage.getItem('pracehub_lang') || 'null'); if (CATS[l]) return l; } catch (e) {}
  return 'uk';
}

/** Remembers the language of the address the visitor landed on, unless they already chose one */
export function rememberLang(lang) {
  try { if (!window.localStorage.getItem('pracehub_lang')) window.localStorage.setItem('pracehub_lang', JSON.stringify(lang)); } catch (e) {}
}
export function saveLang(lang) {
  try { window.localStorage.setItem('pracehub_lang', JSON.stringify(lang)); } catch (e) {}
}

/** UA · CZ · EN links between the language versions of one page. paths = { uk, cs, en } */
export function LangLinks({ lang, paths }) {
  return (
    <nav aria-label="Language" style={{ display: 'flex', gap: 4 }}>
      {[['uk', 'UA'], ['cs', 'CZ'], ['en', 'EN']].filter(([l]) => paths[l]).map(([l, label]) => (
        <a key={l} href={paths[l]} hrefLang={l} aria-current={l === lang ? 'page' : undefined} onClick={() => saveLang(l)}
          style={{ padding: '8px 10px', borderRadius: 10, fontWeight: 800, fontSize: 13, textDecoration: 'none', color: l === lang ? '#fff' : MUTED, background: l === lang ? VIO : 'transparent' }}>{label}</a>
      ))}
    </nav>
  );
}

export function Logo({ href = '/' }) {
  return (
    <a href={href} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: '#fff' }}>
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill={LIME} /><path d="M10.5 7.5V20a9.5 9.5 0 0 0 19 0V7.5" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" /><g transform="translate(13.4 11.75) scale(.55)"><path d="M12 1a9.5 9.5 0 0 1 9.5 9.5C21.5 17.2 12 25 12 25S2.5 17.2 2.5 10.5A9.5 9.5 0 0 1 12 1z" fill={VIO} /><circle cx="12" cy="10.5" r="3.8" fill={LIME} /></g></svg>
      <span style={{ ...ui.h, fontSize: 20 }}>Úkol<span style={{ color: LIME }}>Hub</span></span>
    </a>
  );
}

export function TopBar({ right }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <Logo />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>{right}</div>
    </div>
  );
}

export const fmtDate = (d, lang) => new Date(d).toLocaleDateString(lang === 'uk' ? 'uk-UA' : lang === 'cs' ? 'cs-CZ' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Prague' });
export const photoPath = (url) => { const i = url.indexOf('/job-photos/'); return i >= 0 ? decodeURIComponent(url.slice(i + 12).split('?')[0]) : null; };

/** Read-only stars, e.g. <Stars value={4.5} /> */
export function Stars({ value, size = 16 }) {
  const v = Math.round((+value || 0) * 2) / 2;
  return (
    <span aria-label={`${value || 0} / 5`} style={{ display: 'inline-flex', gap: 1, fontSize: size, lineHeight: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{ position: 'relative', color: '#3A3F5C' }}>★
          {v >= i - 0.5 && <span style={{ position: 'absolute', left: 0, top: 0, overflow: 'hidden', width: v >= i ? '100%' : '50%', color: '#FFC93A' }}>★</span>}
        </span>
      ))}
    </span>
  );
}

/** Clickable stars for picking a rating */
export function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <span style={{ display: 'inline-flex', gap: 4 }} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" aria-label={`${i}`} onMouseEnter={() => setHover(i)} onClick={() => onChange(i)}
          style={{ border: 0, background: 'none', cursor: 'pointer', padding: 2, fontSize: 30, lineHeight: 1, color: i <= shown ? '#FFC93A' : '#3A3F5C', transition: 'transform .1s', transform: i <= shown ? 'scale(1.08)' : 'none' }}>★</button>
      ))}
    </span>
  );
}

/** Rating line: ★ 4.8 · 12 відгуків */
export function RatingLine({ rating, count, words }) {
  if (!count) return <span style={{ color: MUTED, fontSize: 13 }}>{words.noRating}</span>;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
      <Stars value={rating} /> <b>{Number(rating).toFixed(1)}</b> <span style={{ color: MUTED }}>· {count} {words.reviewsN(count)}</span>
    </span>
  );
}

export const RW = {
  uk: { noRating: 'Ще немає оцінок', reviewsN: (n) => (n % 10 === 1 && n % 100 !== 11 ? 'оцінка' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'оцінки' : 'оцінок') },
  cs: { noRating: 'Zatím bez hodnocení', reviewsN: (n) => (n === 1 ? 'hodnocení' : 'hodnocení') },
  en: { noRating: 'No ratings yet', reviewsN: (n) => (n === 1 ? 'rating' : 'ratings') },
};
