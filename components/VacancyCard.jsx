import { CITIES, LIME, MUTED, ui } from '../lib/theme';
import { pay } from '../lib/posts';
import { VACANCY_CATS } from '../lib/vacancySelect';

const day = (d) => new Date(d).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', timeZone: 'Europe/Prague' });

/** One Úřad práce vacancy. Opens the original ad, where the person applies. */
export default function VacancyCard({ v }) {
  return (
    <a href={v.url} target="_blank" rel="noopener nofollow" style={{ ...ui.card, color: '#fff', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ color: MUTED, fontSize: 13 }}>{VACANCY_CATS[v.cat]} · {CITIES.uk[v.city]}{v.partTime ? ' · неповний день' : ''}</span>
      <b style={{ fontSize: 18 }}>{v.title}</b>
      <span lang="cs" style={{ color: MUTED, fontSize: 14 }}>{v.titleCs}{v.employer ? ` · ${v.employer}` : ''}</span>
      <span style={{ color: LIME, fontWeight: 800 }}>{pay(v) || 'Зарплату не вказано'}</span>
      <span style={{ color: MUTED, fontSize: 13 }}>Оновлено {day(v.date)} · Відкрити оригінал&nbsp;↗</span>
    </a>
  );
}
