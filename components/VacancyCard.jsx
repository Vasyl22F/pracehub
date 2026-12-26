'use client';
import { CITIES, LIME, MUTED, ui } from '../lib/theme';
import { pay } from '../lib/posts';
import { VT } from '../lib/vacancyText';
import { countView } from '../lib/views';
import PostMeta from './PostMeta';

/** One Úřad práce vacancy. Opens the original ad, where the person applies. */
export default function VacancyCard({ v, lang }) {
  const t = VT[lang];
  return (
    <a href={v.url} target="_blank" rel="noopener nofollow" onClick={() => countView(v.id)} onAuxClick={(e) => { if (e.button === 1) countView(v.id); }} style={{ ...ui.card, color: '#fff', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ color: MUTED, fontSize: 13 }}>{t.cats[v.cat]} · {CITIES[lang][v.city]}{v.partTime ? ` · ${t.partTime}` : ''}</span>
      <b style={{ fontSize: 18 }}>{v.title[lang]}</b>
      <span lang="cs" style={{ color: MUTED, fontSize: 14 }}>{v.original}{v.employer ? ` · ${v.employer}` : ''}</span>
      <span style={{ color: LIME, fontWeight: 800 }}>{pay(v, lang) || t.noPay}</span>
      <span style={{ color: MUTED, fontSize: 13 }}>{t.original}&nbsp;↗</span>
      <PostMeta id={v.id} date={v.date} label={t.updated} lang={lang} />
    </a>
  );
}
