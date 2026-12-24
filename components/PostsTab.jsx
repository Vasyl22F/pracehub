'use client';
import { useEffect, useState } from 'react';
import { CITIES, INK, LIME, MUTED, ui } from '../lib/theme';
import { CITY } from '../lib/seo/pages';
import { VT } from '../lib/vacancyText';
import { buildPost } from '../lib/posts';

/** Admin tab: ready texts with today's vacancies, to paste into Facebook and Telegram groups */
export default function PostsTab() {
  const [vacancies, setVacancies] = useState(null);
  const [failed, setFailed] = useState(false);
  const [source, setSource] = useState('facebook');
  const [lang, setLang] = useState('uk');
  const [copied, setCopied] = useState(null);
  useEffect(() => {
    fetch('/api/vacancies').then((r) => (r.ok ? r.json() : Promise.reject())).then(setVacancies).catch(() => setFailed(true));
  }, []);
  if (failed) return <p style={{ color: MUTED }}>Не вдалося завантажити вакансії. Оновіть сторінку.</p>;
  if (!vacancies) return <p style={{ color: MUTED }}>Завантажую…</p>;
  const posts = Object.values(CITY).map((c) => [c, buildPost(vacancies, c, source, lang)]).filter(([, t]) => t);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <label style={{ ...ui.label, flex: '0 1 260px' }}>Мова поста
        <select style={ui.input} value={lang} onChange={(e) => { setLang(e.target.value); setCopied(null); }}>{Object.keys(VT).map((l) => <option key={l} value={l}>{{ uk: 'Українська', cs: 'Чеська' }[l]}</option>)}</select>
      </label>
      <label style={{ ...ui.label, flex: '0 1 260px' }}>Куди публікуєте
        <select style={ui.input} value={source} onChange={(e) => { setSource(e.target.value); setCopied(null); }}><option value="facebook">Facebook</option><option value="telegram">Telegram</option></select>
      </label>
      </div>
      {!posts.length && <p style={{ color: MUTED }}>Сьогодні вакансій для постів немає.</p>}
      {posts.map(([c, t]) => (
        <div key={c} style={ui.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <b>{CITIES.uk[c]}</b>
            <button style={{ ...ui.btn, height: 40, background: LIME, color: INK }} onClick={() => navigator.clipboard.writeText(t).then(() => setCopied(c), () => setCopied(null))}>{copied === c ? 'Скопійовано' : 'Копіювати'}</button>
          </div>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', font: '500 15px/1.55 var(--font-manrope), sans-serif', margin: '12px 0 0' }}>{t}</pre>
        </div>
      ))}
    </div>
  );
}
