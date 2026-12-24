'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from 'lib/supabase';
import PostsTab from 'components/PostsTab';
import VacanciesTab from 'components/VacanciesTab';

const CATS = ['Будівництво', 'Ремонт', 'Прибирання', 'Склад', 'Доставка', 'Переїзди', 'Догляд', 'IT та дизайн'];
const CITIES = ['Прага', 'Брно', 'Острава', 'Пльзень', 'Ліберець', 'Інше місто'];
const STATUS = { active: 'Активне', hidden: 'Приховане', closed: 'Закрите' };
const LIME = '#D4FF3A', VIO = '#7B61FF', INK = '#0B0D17', CARD = '#151827', LINE = '#262A40', MUTED = '#A9AEC4';

const ui = {
  page: { minHeight: '100vh', background: INK, color: '#fff', fontFamily: 'var(--font-manrope), sans-serif', padding: '24px 16px 60px' },
  wrap: { maxWidth: 1180, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 },
  h1: { fontFamily: 'var(--font-unbounded), sans-serif', fontWeight: 800, fontSize: 26, margin: 0 },
  card: { background: CARD, border: `1px solid ${LINE}`, borderRadius: 20, padding: 18 },
  btn: { height: 40, padding: '0 16px', borderRadius: 12, border: 0, font: '700 14px var(--font-manrope), sans-serif', cursor: 'pointer' },
  input: { height: 42, borderRadius: 10, border: `1.5px solid ${LINE}`, background: INK, color: '#fff', padding: '0 12px', font: '500 14px var(--font-manrope), sans-serif', width: '100%', boxSizing: 'border-box' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 700, color: MUTED },
};
const fmt = (d) => (d ? new Date(d).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const photoPath = (url) => { const i = url.indexOf('/job-photos/'); return i >= 0 ? decodeURIComponent(url.slice(i + 12).split('?')[0]) : null; };

function Stat({ label, value, accent }) {
  return (
    <div style={{ ...ui.card, flex: '1 1 170px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ color: MUTED, fontSize: 13, fontWeight: 700 }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-unbounded), sans-serif', fontWeight: 800, fontSize: 30, color: accent || '#fff' }}>{value === null ? '…' : value}</span>
    </div>
  );
}

const RENO_OBJ = { flat: 'Квартира', house: 'Будинок', bathroom: 'Ванна', kitchen: 'Кухня', office: 'Офіс', other: 'Інше' };
const RENO_STATE = { new: 'Новобудова', old: 'Старий ремонт', shell: 'Голі стіни', partial: 'Частково' };
const RENO_WHEN = { asap: 'Якнайшвидше', month: 'До місяця', quarter: '1–3 міс.', later: 'Пізніше' };

function JobEditor({ job, onCancel, onSave }) {
  const [f, setF] = useState({ title: job.title, description: job.description, budget: job.budget, per: job.per, category: job.category, city: job.city, status: job.status, address: job.priv?.address || '', phone: job.priv?.phone || '', email: job.priv?.email || '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginTop: 14 }}>
      <label style={{ ...ui.label, gridColumn: '1 / -1' }}>Назва<input style={ui.input} value={f.title} onChange={set('title')} maxLength={90} /></label>
      <label style={{ ...ui.label, gridColumn: '1 / -1' }}>Опис<textarea style={{ ...ui.input, height: 120, padding: 12, resize: 'vertical' }} value={f.description} onChange={set('description')} maxLength={2000} /></label>
      <label style={ui.label}>Категорія<select style={ui.input} value={f.category} onChange={set('category')}>{CATS.map((c, i) => <option key={i} value={i}>{c}</option>)}</select></label>
      <label style={ui.label}>Місто<select style={ui.input} value={f.city} onChange={set('city')}>{CITIES.map((c, i) => <option key={i} value={i}>{c}</option>)}</select></label>
      <label style={ui.label}>Бюджет, Kč<input style={ui.input} type="number" min="1" value={f.budget} onChange={set('budget')} /></label>
      <label style={ui.label}>Оплата<select style={ui.input} value={f.per} onChange={set('per')}><option value={0}>За роботу</option><option value={1}>За годину</option></select></label>
      <label style={ui.label}>Статус<select style={ui.input} value={f.status} onChange={set('status')}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label style={ui.label}>Адреса<input style={ui.input} value={f.address} onChange={set('address')} maxLength={200} /></label>
      <label style={ui.label}>Телефон<input style={ui.input} value={f.phone} onChange={set('phone')} maxLength={40} /></label>
      <label style={ui.label}>Email<input style={ui.input} value={f.email} onChange={set('email')} maxLength={200} /></label>
      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
        <button style={{ ...ui.btn, background: LIME, color: INK }} onClick={() => onSave(f)}>Зберегти</button>
        <button style={{ ...ui.btn, background: 'transparent', color: '#fff', border: `1px solid ${LINE}` }} onClick={onCancel}>Скасувати</button>
      </div>
    </div>
  );
}

export default function Admin() {
  const [state, setState] = useState('loading'); // loading | login | denied | ok
  const [tab, setTab] = useState('jobs');
  const [online, setOnline] = useState(null);
  const [stats, setStats] = useState({ today: null, week: null, users: null, active: null });
  const [jobs, setJobs] = useState([]);
  const [leads, setLeads] = useState([]);
  const [reno, setReno] = useState([]);
  const [users, setUsers] = useState([]);
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState('');
  const [q, setQ] = useState('');

  const check = useCallback(async () => {
    if (!supabase) { setState('denied'); return; }
    const { data } = await supabase.auth.getSession();
    const uid = data?.session?.user?.id;
    if (!uid) { setState('login'); return; }
    const a = await supabase.from('admins').select('user_id').eq('user_id', uid).maybeSingle();
    setState(a.data ? 'ok' : 'denied');
  }, []);
  useEffect(() => { check(); }, [check]);

  const loadStats = useCallback(async () => {
    const day = new Date(); day.setHours(0, 0, 0, 0);
    const week = new Date(Date.now() - 7 * 864e5);
    const c = (qr) => qr.then((r) => (r.error ? '—' : r.count));
    const [today, wk, us, act] = await Promise.all([
      c(supabase.from('visits').select('id', { count: 'exact', head: true }).gte('created_at', day.toISOString())),
      c(supabase.from('visits').select('id', { count: 'exact', head: true }).gte('created_at', week.toISOString())),
      c(supabase.from('profiles').select('id', { count: 'exact', head: true })),
      c(supabase.from('jobs').select('id', { count: 'exact', head: true }).eq('status', 'active')),
    ]);
    setStats({ today, week: wk, users: us, active: act });
  }, []);

  const loadJobs = useCallback(async () => {
    const { data, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false }).limit(300);
    if (error) { setMsg('Помилка завантаження: ' + error.message); return; }
    const ids = data.map((j) => j.id);
    const priv = ids.length ? (await supabase.from('job_private').select('*').in('job_id', ids)).data || [] : [];
    const byId = Object.fromEntries(priv.map((p) => [p.job_id, p]));
    setJobs(data.map((j) => ({ ...j, priv: byId[j.id] })));
  }, []);
  const loadLeads = useCallback(async () => {
    const { data } = await supabase.from('investor_leads').select('*').order('created_at', { ascending: false }).limit(300);
    setLeads(data || []);
  }, []);
  const loadReno = useCallback(async () => {
    const { data } = await supabase.from('renovation_leads').select('*').order('created_at', { ascending: false }).limit(300);
    setReno(data || []);
  }, []);
  const loadUsers = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500);
    setUsers(data || []);
  }, []);

  useEffect(() => {
    if (state !== 'ok') return;
    loadStats(); loadJobs(); loadLeads(); loadReno(); loadUsers();
    const t = setInterval(loadStats, 30000);
    // Listen to the same presence channel the site joins; the admin page itself is not counted
    const ch = supabase.channel('online', { config: { presence: { key: 'admin-' + Math.random().toString(36).slice(2) } } });
    ch.on('presence', { event: 'sync' }, () => setOnline(Object.keys(ch.presenceState()).length)).subscribe();
    return () => { clearInterval(t); supabase.removeChannel(ch); };
  }, [state, loadStats, loadJobs, loadLeads, loadReno, loadUsers]);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3500); };

  async function saveJob(job, f) {
    const upd = { title: f.title.trim(), description: f.description.trim(), budget: +f.budget, per: +f.per, category: +f.category, city: +f.city, status: f.status };
    const r = await supabase.from('jobs').update(upd).eq('id', job.id);
    if (r.error) { flash('Не збережено: ' + r.error.message); return; }
    if (job.priv) {
      const p = await supabase.from('job_private').update({ address: f.address.trim(), phone: f.phone.trim(), email: f.email.trim() }).eq('job_id', job.id);
      if (p.error) { flash('Оголошення збережено, контакти ні: ' + p.error.message); setEdit(null); loadJobs(); return; }
    }
    setEdit(null); flash('Збережено'); loadJobs(); loadStats();
  }
  async function setStatus(job, status) {
    const r = await supabase.from('jobs').update({ status }).eq('id', job.id);
    if (r.error) flash('Помилка: ' + r.error.message); else { flash(status === 'active' ? 'Показано на сайті' : 'Приховано'); loadJobs(); loadStats(); }
  }
  async function delJob(job) {
    if (!window.confirm(`Видалити оголошення «${job.title}» назавжди?`)) return;
    const paths = (job.photos || []).map(photoPath).filter(Boolean);
    if (paths.length) await supabase.storage.from('job-photos').remove(paths);
    const r = await supabase.from('jobs').delete().eq('id', job.id);
    if (r.error) flash('Помилка: ' + r.error.message); else { flash('Видалено'); loadJobs(); loadStats(); }
  }
  async function delReno(l) {
    if (!window.confirm(`Видалити заявку на ремонт від ${l.name}?`)) return;
    const r = await supabase.from('renovation_leads').delete().eq('id', l.id);
    if (r.error) flash('Помилка: ' + r.error.message); else { flash('Видалено'); loadReno(); }
  }
  async function delLead(l) {
    if (!window.confirm(`Видалити заявку від ${l.name}?`)) return;
    const r = await supabase.from('investor_leads').delete().eq('id', l.id);
    if (r.error) flash('Помилка: ' + r.error.message); else { flash('Видалено'); loadLeads(); }
  }

  if (state === 'loading') return <main style={ui.page}><p style={{ textAlign: 'center', color: MUTED }}>Завантаження…</p></main>;
  // Anyone who is not a signed-in admin sees an ordinary "page not found", so the admin panel stays invisible.
  // Admins sign in on the main site first, then open /admin. Data is protected by database rules anyway.
  if (state === 'login' || state === 'denied') return (
    <main style={{ ...ui.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
        <span style={{ fontFamily: 'var(--font-unbounded), sans-serif', fontWeight: 800, fontSize: 72, color: LIME }}>404</span>
        <span style={{ color: MUTED, fontSize: 16 }}>Сторінку не знайдено</span>
        <a href="/" style={{ ...ui.btn, display: 'inline-flex', alignItems: 'center', background: LIME, color: INK, textDecoration: 'none' }}>На головну</a>
      </div>
    </main>
  );

  const ql = q.trim().toLowerCase();
  const shown = ql ? jobs.filter((j) => (j.title + ' ' + j.description + ' ' + (j.priv?.phone || '') + ' ' + (j.priv?.email || '')).toLowerCase().includes(ql)) : jobs;
  const tabBtn = (k, label, n) => (
    <button key={k} onClick={() => setTab(k)} style={{ ...ui.btn, background: tab === k ? LIME : 'transparent', color: tab === k ? INK : '#fff', border: tab === k ? 0 : `1px solid ${LINE}` }}>{label} <span style={{ opacity: 0.6 }}>{n}</span></button>
  );

  return (
    <main style={ui.page}>
      <div style={ui.wrap}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <h1 style={ui.h1}>Úkol<span style={{ color: LIME }}>Hub</span> · адмінка</h1>
          <div style={{ display: 'flex', gap: 10 }}>
            <a href="/" style={{ ...ui.btn, display: 'inline-flex', alignItems: 'center', background: 'transparent', color: '#fff', border: `1px solid ${LINE}`, textDecoration: 'none' }}>На сайт</a>
            <button style={{ ...ui.btn, background: 'transparent', color: '#fff', border: `1px solid ${LINE}` }} onClick={async () => { await supabase.auth.signOut(); window.location.href = '/'; }}>Вийти</button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Stat label="🟢 Зараз на сайті" value={online} accent={LIME} />
          <Stat label="Відвідувань сьогодні" value={stats.today} />
          <Stat label="Відвідувань за 7 днів" value={stats.week} />
          <Stat label="Користувачів" value={stats.users} />
          <Stat label="Активних оголошень" value={stats.active} accent={VIO} />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {tabBtn('jobs', 'Оголошення', jobs.length)}
          {tabBtn('reno', '🔨 Ремонт під ключ', reno.length)}
          {tabBtn('leads', 'Заявки інвесторів', leads.length)}
          {tabBtn('users', 'Користувачі', users.length)}
          {tabBtn('vacancies', 'Вакансії')}
          {tabBtn('posts', 'Пости для груп')}
          {msg && <span style={{ marginLeft: 'auto', background: VIO, padding: '8px 14px', borderRadius: 10, fontWeight: 700 }}>{msg}</span>}
        </div>

        {tab === 'vacancies' && <VacanciesTab flash={flash} />}
        {tab === 'posts' && <PostsTab />}
        {tab === 'jobs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input style={{ ...ui.input, maxWidth: 420 }} placeholder="Пошук за назвою, описом, телефоном…" value={q} onChange={(e) => setQ(e.target.value)} />
            {shown.length === 0 && <div style={{ ...ui.card, color: MUTED }}>Оголошень немає.</div>}
            {shown.map((j) => (
              <div key={j.id} style={{ ...ui.card, opacity: j.status === 'active' ? 1 : 0.75 }}>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                  {j.photos?.[0] && <img src={j.photos[0]} alt="" style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 12, flex: 'none' }} />}
                  <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <b style={{ fontSize: 17 }}>{j.title}</b>
                      <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 8px', borderRadius: 8, background: j.status === 'active' ? LIME : LINE, color: j.status === 'active' ? INK : '#fff' }}>{STATUS[j.status]}</span>
                    </div>
                    <span style={{ color: MUTED, fontSize: 14 }}>{CATS[j.category]} · {CITIES[j.city]} · <b style={{ color: '#fff' }}>{j.budget} Kč{j.per === 1 ? '/год' : ''}</b> · {fmt(j.created_at)}{j.work_date ? ` · на ${j.work_date}` : ''}</span>
                    <span style={{ fontSize: 14, whiteSpace: 'pre-wrap', color: '#D9DCEA' }}>{j.description}</span>
                    {j.priv && <span style={{ fontSize: 14, color: MUTED }}>📍 {j.priv.address} · 📞 <a href={`tel:${j.priv.phone}`} style={{ color: LIME }}>{j.priv.phone}</a> · ✉️ <a href={`mailto:${j.priv.email}`} style={{ color: LIME }}>{j.priv.email}</a></span>}
                    {j.photos?.length > 1 && <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{j.photos.slice(1).map((p) => <a key={p} href={p} target="_blank" rel="noreferrer"><img src={p} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }} /></a>)}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button style={{ ...ui.btn, background: VIO, color: '#fff' }} onClick={() => setEdit(edit === j.id ? null : j.id)}>Редагувати</button>
                    {j.status === 'active'
                      ? <button style={{ ...ui.btn, background: LINE, color: '#fff' }} onClick={() => setStatus(j, 'hidden')}>Приховати</button>
                      : <button style={{ ...ui.btn, background: LIME, color: INK }} onClick={() => setStatus(j, 'active')}>Показати</button>}
                    <button style={{ ...ui.btn, background: '#3A1C22', color: '#FF8A80' }} onClick={() => delJob(j)}>Видалити</button>
                  </div>
                </div>
                {edit === j.id && <JobEditor job={j} onCancel={() => setEdit(null)} onSave={(f) => saveJob(j, f)} />}
              </div>
            ))}
          </div>
        )}

        {tab === 'reno' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {reno.length === 0 && <div style={{ ...ui.card, color: MUTED }}>Заявок на ремонт ще немає.</div>}
            {reno.map((l) => (
              <div key={l.id} style={{ ...ui.card, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b style={{ fontSize: 17 }}>{l.name} · <a href={`tel:${l.phone}`} style={{ color: LIME }}>{l.phone}</a>{l.email ? <> · <a href={`mailto:${l.email}`} style={{ color: LIME }}>{l.email}</a></> : null}</b>
                  <span style={{ color: MUTED, fontSize: 14 }}>{RENO_OBJ[l.object] || l.object}{l.area ? `, ${l.area} м²` : ''} · {RENO_STATE[l.state] || '—'} · {RENO_WHEN[l.start_when] || '—'} · {l.city || '—'} · {fmt(l.created_at)}</span>
                  {l.scope?.length > 0 && <span style={{ fontSize: 14 }}>Роботи: {l.scope.join(', ')}</span>}
                  {l.message && <span style={{ fontSize: 14, whiteSpace: 'pre-wrap', color: '#D9DCEA' }}>{l.message}</span>}
                </div>
                <button style={{ ...ui.btn, background: '#3A1C22', color: '#FF8A80' }} onClick={() => delReno(l)}>Видалити</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'leads' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {leads.length === 0 && <div style={{ ...ui.card, color: MUTED }}>Заявок немає.</div>}
            {leads.map((l) => (
              <div key={l.id} style={{ ...ui.card, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b>{l.name}</b>
                  <span style={{ color: MUTED, fontSize: 14 }}><a href={`mailto:${l.email}`} style={{ color: LIME }}>{l.email}</a> · <a href={`tel:${l.phone}`} style={{ color: LIME }}>{l.phone}</a> · {CITIES[l.city] ?? ''} · квартир на рік: {l.flats_per_year ?? '—'} · {fmt(l.created_at)}</span>
                  {l.message && <span style={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{l.message}</span>}
                </div>
                <button style={{ ...ui.btn, background: '#3A1C22', color: '#FF8A80' }} onClick={() => delLead(l)}>Видалити</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'users' && (
          <div style={{ ...ui.card, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ color: MUTED, textAlign: 'left' }}>{['Ім’я', 'Телефон', 'Роль', 'Місто', 'IČO', 'Зареєстрований'].map((h) => <th key={h} style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{h}</th>)}</tr></thead>
              <tbody>{users.map((u) => (
                <tr key={u.id}>
                  <td style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{u.name}</td>
                  <td style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{u.phone}</td>
                  <td style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{u.role === 'worker' ? 'Майстер' : 'Замовник'}</td>
                  <td style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{CITIES[u.city] ?? ''}</td>
                  <td style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{u.ico || ''}</td>
                  <td style={{ padding: '8px 10px', borderBottom: `1px solid ${LINE}` }}>{fmt(u.created_at)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
