'use client';
import { useEffect, useState } from 'react';
import { CITIES, INK, LIME, MUTED, ui } from '../lib/theme';
import { CITY } from '../lib/seo/pages';
import { trackVisit } from '../lib/track';
import { rememberLang } from './shared';
import VacancyCard from './VacancyCard';
import { VT } from '../lib/vacancyText';

const PAGE = 30;
const SLUGS = Object.keys(CITY);

/** Vacancy list with city and category filters. The city can come from the address: ?city=praha */
export default function VacancyList({ vacancies, lang }) {
  const t = VT[lang];
  const [city, setCity] = useState('');
  const [cat, setCat] = useState('');
  const [shown, setShown] = useState(PAGE);
  useEffect(() => {
    rememberLang(lang);
    trackVisit();
    const slug = new URLSearchParams(window.location.search).get('city');
    if (SLUGS.includes(slug)) setCity(String(CITY[slug]));
  }, [lang]);

  const list = vacancies.filter((v) => (city === '' || v.city === +city) && (cat === '' || v.cat === +cat));
  const cats = [...new Set(vacancies.map((v) => v.cat))].sort((a, b) => a - b);
  const pick = (set) => (e) => { set(e.target.value); setShown(PAGE); };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12, maxWidth: 560 }}>
        <label style={ui.label}>{t.city}
          <select value={city} onChange={pick(setCity)} style={ui.input}>
            <option value="">{t.anyCity}</option>
            {SLUGS.map((s) => <option key={s} value={CITY[s]}>{CITIES[lang][CITY[s]]}</option>)}
          </select>
        </label>
        <label style={ui.label}>{t.work}
          <select value={cat} onChange={pick(setCat)} style={ui.input}>
            <option value="">{t.anyWork}</option>
            {cats.map((c) => <option key={c} value={c}>{t.cats[c]}</option>)}
          </select>
        </label>
      </div>
      <p role="status" style={{ margin: 0, color: MUTED }}>{list.length ? `${t.found}: ${list.length}` : t.nothing}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 14 }}>
        {list.slice(0, shown).map((v) => <VacancyCard key={v.id} v={v} lang={lang} />)}
      </div>
      {list.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} style={{ ...ui.btn, background: LIME, color: INK, alignSelf: 'center' }}>{t.more}</button>}
    </>
  );
}
