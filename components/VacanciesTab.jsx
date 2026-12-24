'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { CITIES, LINE, MUTED, ui } from '../lib/theme';
import { pay } from '../lib/posts';
import { VT } from '../lib/vacancyText';

const PAGE = 50;
const btn = { ...ui.btn, height: 40, padding: '0 16px', fontSize: 14 };
const row = { ...ui.card, padding: 16, borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' };

/** Admin tab: removes Úřad práce vacancies from the site and brings them back */
export default function VacanciesTab({ flash }) {
  const [list, setList] = useState(null);
  const [removed, setRemoved] = useState([]);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    const [r, h] = await Promise.all([
      fetch('/api/vacancies', { cache: 'no-store' }).then((x) => (x.ok ? x.json() : null)).catch(() => null),
      supabase.from('hidden_vacancies').select('id, title').order('created_at', { ascending: false }).limit(1000),
    ]);
    if (!r) { setFailed(true); return; }
    setFailed(false); setList(r); setRemoved(h.data || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function change(v, remove) {
    setBusy(v.id);
    try {
      const { data } = await supabase.auth.getSession();
      const headers = { Authorization: `Bearer ${data?.session?.access_token}`, 'Content-Type': 'application/json' };
      const r = remove
        ? await fetch('/api/vacancies', { method: 'POST', headers, body: JSON.stringify({ id: v.id, title: v.label }) })
        : await fetch(`/api/vacancies?id=${v.id}`, { method: 'DELETE', headers });
      if (!r.ok) throw new Error(r.status);
      flash(remove ? 'Видалено із сайту' : 'Повернуто на сайт');
      await load();
    } catch (e) {
      flash(e.message === '403' ? 'Немає прав. Увійдіть ще раз.' : 'Не вдалося. Спробуйте ще раз.');
    }
    setBusy(null);
  }

  if (failed) return <p style={{ color: MUTED }}>Не вдалося завантажити вакансії. Оновіть сторінку.</p>;
  if (!list) return <p style={{ color: MUTED }}>Завантажую…</p>;
  const words = q.trim().toLowerCase();
  const found = list.filter((v) => !words || `${v.title.uk} ${v.original} ${v.employer} ${CITIES.uk[v.city]}`.toLowerCase().includes(words));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <input aria-label="Пошук вакансій" style={{ ...ui.input, maxWidth: 420 }} placeholder="Професія, фірма або місто…" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
      <span style={{ color: MUTED, fontSize: 14 }}>На сайті: {found.length}</span>
      {found.slice(0, shown).map((v) => (
        <div key={v.id} style={row}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: '1 1 260px' }}>
            <b>{v.title.uk}</b>
            <span style={{ color: MUTED, fontSize: 14, overflowWrap: 'anywhere' }}>{CITIES.uk[v.city]} · {pay(v, 'uk') || VT.uk.noPay} · {v.original}{v.employer ? ` · ${v.employer}` : ''}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href={v.url} target="_blank" rel="noopener" style={{ ...btn, ...ui.ghost }}>Оригінал</a>
            <button disabled={busy !== null} onClick={() => change({ id: v.id, label: `${v.title.uk}, ${CITIES.uk[v.city]}${v.employer ? `, ${v.employer}` : ''}` }, true)} style={{ ...btn, background: '#FF6B4A', color: '#0B0D17', opacity: busy === v.id ? 0.5 : 1 }}>Видалити</button>
          </div>
        </div>
      ))}
      {found.length > shown && <button onClick={() => setShown(shown + PAGE)} style={{ ...btn, ...ui.ghost, alignSelf: 'center' }}>Показати ще</button>}
      {removed.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: `1px solid ${LINE}`, marginTop: 12, paddingTop: 20 }}>
          <b>Видалені: {removed.length}</b>
          {removed.map((v) => (
            <div key={v.id} style={row}>
              <span style={{ color: MUTED, flex: '1 1 260px' }}>{v.title || v.id}</span>
              <button disabled={busy !== null} onClick={() => change(v, false)} style={{ ...btn, ...ui.ghost }}>Повернути на сайт</button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
