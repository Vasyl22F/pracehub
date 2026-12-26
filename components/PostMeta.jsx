'use client';
import { fmt, fmtDate } from '../lib/theme';
import { useViews } from '../lib/views';

const VIEWS = { uk: 'Переглядів', cs: 'Zobrazení', en: 'Views' };
const icon = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, 'aria-hidden': true, style: { flex: 'none' } };
const item = { display: 'inline-flex', alignItems: 'center', gap: 6 };

/** How many people opened the listing. Shows nothing until the number is known. */
export function Views({ id, lang }) {
  const n = useViews(id);
  if (n === null) return null;
  return (
    <span title={`${VIEWS[lang]}: ${n}`} style={item}>
      <svg {...icon}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
      <span>{VIEWS[lang]}: {fmt(n)}</span>
    </span>
  );
}

/** Date and views line for a listing or vacancy card */
export default function PostMeta({ id, date, label, lang }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', color: '#A9AEC4', fontSize: 13 }}>
      <span style={item}>
        <svg {...icon}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        <time dateTime={date}>{label ? `${label} ` : ''}{fmtDate(date, lang)}</time>
      </span>
      <Views id={id} lang={lang} />
    </span>
  );
}
