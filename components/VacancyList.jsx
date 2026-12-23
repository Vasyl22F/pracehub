'use client';
import { useEffect, useState } from 'react';
import { CITIES, INK, LIME, MUTED, ui } from '../lib/theme';
import { CITY } from '../lib/seo/pages';
import { trackVisit } from '../lib/track';
import { rememberLang } from './shared';
import VacancyCard from './VacancyCard';
import { VACANCY_CATS } from '../lib/vacancySelect';

const PAGE = 30;
const SLUGS = Object.keys(CITY);

/** Vacancy list with city and category filters. The city can come from the address: ?city=praha */
export default function VacancyList({ vacancies }) {
  const [city, setCity] = useState('');
  const [cat, setCat] = useState('');
  const [shown, setShown] = useState(PAGE);
  useEffect(() => {
    rememberLang('uk');
    trackVisit();
    const slug = new URLSearchParams(window.location.search).get('city');
    if (SLUGS.includes(slug)) setCity(String(CITY[slug]));
  }, []);

  const list = vacancies.filter((v) => (city === '' || v.city === +city) && (cat === '' || v.cat === +cat));
  const cats = [...new Set(vacancies.map((v) => v.cat))].sort((a, b) => a - b);
  const pick = (set) => (e) => { set(e.target.value); setShown(PAGE); };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12, maxWidth: 560 }}>
        <label style={ui.label}>Місто
          <select value={city} onChange={pick(setCity)} style={ui.input}>
            <option value="">Усі міста</option>
            {SLUGS.map((s) => <option key={s} value={CITY[s]}>{CITIES.uk[CITY[s]]}</option>)}
          </select>
        </label>
        <label style={ui.label}>Робота
          <select value={cat} onChange={pick(setCat)} style={ui.input}>
            <option value="">Будь-яка</option>
            {cats.map((c) => <option key={c} value={c}>{VACANCY_CATS[c]}</option>)}
          </select>
        </label>
      </div>
      <p role="status" style={{ margin: 0, color: MUTED }}>{list.length ? `Знайдено: ${list.length}` : 'За цими умовами вакансій зараз немає. Спробуйте інше місто чи роботу.'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 14 }}>
        {list.slice(0, shown).map((v) => <VacancyCard key={v.id} v={v} />)}
      </div>
      {list.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} style={{ ...ui.btn, background: LIME, color: INK, alignSelf: 'center' }}>Показати ще</button>}
    </>
  );
}
