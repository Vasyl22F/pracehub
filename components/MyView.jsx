'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { CATS, CITIES, LIME, INK, LINE, MUTED, ui, TopBar, fmt, fmtDate, readLang, photoPath, Stars } from './shared';
import { Views } from './PostMeta';

const T = {
  uk: {
    title: 'Мій кабінет', tabJobs: 'Мої оголошення', tabResp: 'Мої відгуки', newJob: '+ Нове оголошення', back: '← На головну',
    needLogin: 'Увійдіть, щоб побачити свої оголошення і відгуки.', login: 'Увійти', loading: 'Завантаження…',
    noJobs: 'У вас ще немає оголошень.', noResp: 'Ви ще не відгукувалися на оголошення.', findJobs: 'Знайти замовлення',
    st: { active: 'Активне', hidden: 'Приховане', closed: 'Закрите' }, responses: 'відгуків', open: 'Відкрити', edit: 'Редагувати',
    close: 'Закрити', reopen: 'Відкрити знову', del: 'Видалити', delQ: 'Видалити оголошення «%s» назавжди? Відгуки теж зникнуть.',
    save: 'Зберегти', cancel: 'Скасувати', saved: 'Збережено', closed: 'Оголошення закрите, його більше не видно у стрічці.', reopened: 'Оголошення знову у стрічці.', deleted: 'Видалено', err: 'Не вдалося: ',
    fTitle: 'Назва', fDesc: 'Опис', fCat: 'Категорія', fCity: 'Місто', fBudget: 'Бюджет, Kč', fPer: 'Оплата', per: ['За роботу', 'За годину'], fDate: 'Коли', fAddr: 'Адреса', fPhone: 'Телефон', fEmail: 'Email',
    eTitle: 'Назва: 5–90 символів', eDesc: 'Опис: мінімум 20 символів', eBudget: 'Вкажіть суму', eAddr: 'Вкажіть адресу', eContact: 'Вкажіть телефон і email',
    yourMsg: 'Ваше повідомлення', ratedYou: 'Оцінка замовника', jobClosed: 'Оголошення закрите', perHour: '/год',
    myProfile: 'Мій профіль майстра',
  },
  cs: {
    title: 'Můj účet', tabJobs: 'Moje inzeráty', tabResp: 'Moje reakce', newJob: '+ Nový inzerát', back: '← Na hlavní stránku',
    needLogin: 'Přihlaste se a uvidíte své inzeráty a reakce.', login: 'Přihlásit se', loading: 'Načítání…',
    noJobs: 'Zatím nemáte žádné inzeráty.', noResp: 'Zatím jste na nic nereagovali.', findJobs: 'Najít zakázky',
    st: { active: 'Aktivní', hidden: 'Skrytý', closed: 'Uzavřený' }, responses: 'reakcí', open: 'Otevřít', edit: 'Upravit',
    close: 'Uzavřít', reopen: 'Znovu otevřít', del: 'Smazat', delQ: 'Smazat inzerát „%s“ natrvalo? Reakce zmizí také.',
    save: 'Uložit', cancel: 'Zrušit', saved: 'Uloženo', closed: 'Inzerát je uzavřen a už není ve výpisu.', reopened: 'Inzerát je znovu ve výpisu.', deleted: 'Smazáno', err: 'Nepodařilo se: ',
    fTitle: 'Název', fDesc: 'Popis', fCat: 'Kategorie', fCity: 'Město', fBudget: 'Rozpočet, Kč', fPer: 'Platba', per: ['Za práci', 'Za hodinu'], fDate: 'Kdy', fAddr: 'Adresa', fPhone: 'Telefon', fEmail: 'E-mail',
    eTitle: 'Název: 5–90 znaků', eDesc: 'Popis: alespoň 20 znaků', eBudget: 'Zadejte částku', eAddr: 'Zadejte adresu', eContact: 'Zadejte telefon a e-mail',
    yourMsg: 'Vaše zpráva', ratedYou: 'Hodnocení zadavatele', jobClosed: 'Inzerát je uzavřen', perHour: '/h',
    myProfile: 'Můj profil řemeslníka',
  },
  en: {
    title: 'My account', tabJobs: 'My listings', tabResp: 'My responses', newJob: '+ New listing', back: '← Home',
    needLogin: 'Sign in to see your listings and responses.', login: 'Sign in', loading: 'Loading…',
    noJobs: 'You have no listings yet.', noResp: 'You have not responded to any listing yet.', findJobs: 'Find jobs',
    st: { active: 'Active', hidden: 'Hidden', closed: 'Closed' }, responses: 'responses', open: 'Open', edit: 'Edit',
    close: 'Close', reopen: 'Reopen', del: 'Delete', delQ: 'Delete the listing “%s” for good? Its responses will be deleted too.',
    save: 'Save', cancel: 'Cancel', saved: 'Saved', closed: 'The listing is closed and no longer shown.', reopened: 'The listing is live again.', deleted: 'Deleted', err: 'Failed: ',
    fTitle: 'Title', fDesc: 'Description', fCat: 'Category', fCity: 'City', fBudget: 'Budget, CZK', fPer: 'Pay', per: ['Per job', 'Per hour'], fDate: 'When', fAddr: 'Address', fPhone: 'Phone', fEmail: 'E-mail',
    eTitle: 'Title: 5–90 characters', eDesc: 'Description: at least 20 characters', eBudget: 'Enter an amount', eAddr: 'Enter the address', eContact: 'Enter phone and e-mail',
    yourMsg: 'Your message', ratedYou: 'Customer rating', jobClosed: 'Listing closed', perHour: '/h',
    myProfile: 'My worker profile',
  },
};

const STC = { active: LIME, hidden: '#B9ADFF', closed: '#6B7090' };

function Editor({ job, t, lang, onCancel, onSave }) {
  const [f, setF] = useState({
    title: job.title, description: job.description, category: job.category, city: job.city, budget: job.budget, per: job.per, work_date: job.work_date || '',
    address: job.priv?.address || '', phone: job.priv?.phone || '', email: job.priv?.email || '',
  });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  function submit() {
    const ti = f.title.trim(), d = f.description.trim();
    if (ti.length < 5 || ti.length > 90) return setErr(t.eTitle);
    if (d.length < 20) return setErr(t.eDesc);
    if (!(+f.budget > 0)) return setErr(t.eBudget);
    if (job.priv && f.address.trim().length < 5) return setErr(t.eAddr);
    if (job.priv && (!f.phone.trim() || !f.email.trim())) return setErr(t.eContact);
    setErr(''); onSave(f);
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 6 }}>
      <label style={{ ...ui.label, gridColumn: '1 / -1' }}>{t.fTitle}<input style={ui.input} value={f.title} onChange={set('title')} maxLength={90} /></label>
      <label style={{ ...ui.label, gridColumn: '1 / -1' }}>{t.fDesc}<textarea style={{ ...ui.input, height: 130, padding: 12, resize: 'vertical' }} value={f.description} onChange={set('description')} maxLength={2000} /></label>
      <label style={ui.label}>{t.fCat}<select style={ui.input} value={f.category} onChange={set('category')}>{CATS[lang].map((c, i) => <option key={i} value={i}>{c}</option>)}</select></label>
      <label style={ui.label}>{t.fCity}<select style={ui.input} value={f.city} onChange={set('city')}>{CITIES[lang].map((c, i) => <option key={i} value={i}>{c}</option>)}</select></label>
      <label style={ui.label}>{t.fBudget}<input style={ui.input} type="number" min="1" value={f.budget} onChange={set('budget')} /></label>
      <label style={ui.label}>{t.fPer}<select style={ui.input} value={f.per} onChange={set('per')}>{t.per.map((p, i) => <option key={i} value={i}>{p}</option>)}</select></label>
      <label style={ui.label}>{t.fDate}<input style={{ ...ui.input, colorScheme: 'dark' }} type="date" value={f.work_date} onChange={set('work_date')} /></label>
      {job.priv && <>
        <label style={ui.label}>{t.fAddr}<input style={ui.input} value={f.address} onChange={set('address')} maxLength={200} /></label>
        <label style={ui.label}>{t.fPhone}<input style={ui.input} value={f.phone} onChange={set('phone')} maxLength={40} /></label>
        <label style={ui.label}>{t.fEmail}<input style={ui.input} type="email" value={f.email} onChange={set('email')} maxLength={200} /></label>
      </>}
      {err && <span style={{ gridColumn: '1 / -1', color: '#FF8A80', fontWeight: 700 }}>{err}</span>}
      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button style={{ ...ui.btn, height: 46, background: LIME, color: INK }} onClick={submit}>{t.save}</button>
        <button style={{ ...ui.btn, ...ui.ghost, height: 46 }} onClick={onCancel}>{t.cancel}</button>
      </div>
    </div>
  );
}

export default function MyView() {
  const [lang, setLang] = useState('uk');
  const [uid, setUid] = useState(undefined); // undefined = loading
  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState(null);
  const [resp, setResp] = useState(null);
  const [edit, setEdit] = useState(null);
  const [note, setNote] = useState('');
  const t = T[lang] || T.uk;

  const flash = (m) => { setNote(m); setTimeout(() => setNote(''), 3500); };

  const loadJobs = useCallback(async (me) => {
    const { data, error } = await supabase.from('jobs').select('*').eq('user_id', me).order('created_at', { ascending: false });
    if (error) { setJobs([]); return; }
    const ids = data.map((j) => j.id);
    const [priv, rs] = ids.length ? await Promise.all([
      supabase.from('job_private').select('*').in('job_id', ids),
      supabase.from('job_responses').select('job_id').in('job_id', ids),
    ]) : [{ data: [] }, { data: [] }];
    const byId = Object.fromEntries((priv.data || []).map((p) => [p.job_id, p]));
    const cnt = {};
    (rs.data || []).forEach((r) => { cnt[r.job_id] = (cnt[r.job_id] || 0) + 1; });
    setJobs(data.map((j) => ({ ...j, priv: byId[j.id], nResp: cnt[j.id] || 0 })));
  }, []);
  const loadResp = useCallback(async () => {
    const { data } = await supabase.rpc('my_responses');
    setResp(data || []);
  }, []);

  useEffect(() => {
    const l = readLang(); setLang(l);
    if (!supabase) { setUid(null); return; }
    (async () => {
      const { data } = await supabase.auth.getSession();
      const me = data?.session?.user?.id || null;
      setUid(me);
      if (!me) return;
      const role = data.session.user.user_metadata?.role;
      if (role === 'worker') setTab('resp');
      loadJobs(me); loadResp();
    })();
  }, [loadJobs, loadResp]);

  async function save(job, f) {
    const upd = { title: f.title.trim(), description: f.description.trim(), category: +f.category, city: +f.city, budget: Math.round(+f.budget), per: +f.per, work_date: f.work_date || null };
    const r = await supabase.from('jobs').update(upd).eq('id', job.id);
    if (r.error) return flash(t.err + r.error.message);
    if (job.priv) {
      const p = await supabase.from('job_private').update({ address: f.address.trim(), phone: f.phone.trim(), email: f.email.trim() }).eq('job_id', job.id);
      if (p.error) return flash(t.err + p.error.message);
    }
    setEdit(null); flash(t.saved); loadJobs(uid);
  }
  async function setStatus(job, status) {
    const r = await supabase.from('jobs').update({ status }).eq('id', job.id);
    if (r.error) return flash(t.err + r.error.message);
    flash(status === 'closed' ? t.closed : t.reopened); loadJobs(uid);
  }
  async function del(job) {
    if (!window.confirm(t.delQ.replace('%s', job.title))) return;
    const paths = (job.photos || []).map(photoPath).filter(Boolean);
    if (paths.length) await supabase.storage.from('job-photos').remove(paths);
    const r = await supabase.from('jobs').delete().eq('id', job.id);
    if (r.error) return flash(t.err + r.error.message);
    flash(t.deleted); loadJobs(uid);
  }

  const bar = <TopBar right={<a href="/" style={{ color: MUTED, fontWeight: 700, textDecoration: 'none' }}>{t.back}</a>} />;

  if (uid === undefined) return <main style={ui.page}><div style={ui.wrap}>{bar}<p style={{ color: MUTED }}>{t.loading}</p></div></main>;
  if (!uid) return (
    <main style={ui.page}><div style={ui.wrap}>{bar}
      <div style={{ ...ui.card, textAlign: 'center', padding: 40, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <span style={{ ...ui.h, fontSize: 20 }}>{t.needLogin}</span>
        <a href="/?auth=login&next=%2Fmy" style={{ ...ui.btn, background: LIME, color: INK }}>{t.login}</a>
      </div>
    </div></main>
  );

  const tabBtn = (k, label, n) => (
    <button onClick={() => setTab(k)} style={{ ...ui.btn, height: 44, background: tab === k ? LIME : 'transparent', color: tab === k ? INK : '#fff', border: tab === k ? 0 : `1px solid ${LINE}` }}>
      {label}{n != null ? ` · ${n}` : ''}
    </button>
  );

  return (
    <main style={ui.page}>
      <div style={ui.wrap}>
        {bar}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 style={{ ...ui.h, fontSize: 'clamp(26px, 4vw, 38px)' }}>{t.title}</h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={`/worker/${uid}`} style={{ ...ui.btn, ...ui.ghost, height: 44 }}>★ {t.myProfile}</a>
            <a href="/?post=1" style={{ ...ui.btn, height: 44, background: LIME, color: INK }}>{t.newJob}</a>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {tabBtn('jobs', t.tabJobs, jobs ? jobs.length : null)}
          {tabBtn('resp', t.tabResp, resp ? resp.length : null)}
        </div>
        {note && <div role="status" style={{ ...ui.card, padding: '12px 16px', borderColor: LIME, color: LIME, fontWeight: 700 }}>{note}</div>}

        {tab === 'jobs' && (jobs === null ? <p style={{ color: MUTED }}>{t.loading}</p> : jobs.length === 0 ? (
          <div style={{ ...ui.card, textAlign: 'center', padding: 36, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <span style={{ color: MUTED, fontSize: 16 }}>{t.noJobs}</span>
            <a href="/?post=1" style={{ ...ui.btn, background: LIME, color: INK }}>{t.newJob}</a>
          </div>
        ) : jobs.map((j) => (
          <div key={j.id} style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 12, opacity: j.status === 'closed' && edit !== j.id ? 0.75 : 1 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              {j.photos?.[0] && <img src={j.photos[0]} alt="" style={{ width: 76, height: 76, borderRadius: 14, objectFit: 'cover', flex: 'none' }} />}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 13 }}>
                  <span style={{ fontWeight: 800, color: INK, background: STC[j.status], borderRadius: 8, padding: '3px 8px' }}>{t.st[j.status]}</span>
                  <span style={{ color: MUTED }}>{CATS[lang][j.category]} · {CITIES[lang][j.city]} · {fmtDate(j.created_at, lang)}</span>
                </div>
                <a href={`/job/${j.id}`} style={{ ...ui.h, fontSize: 18, color: '#fff', textDecoration: 'none', lineHeight: 1.25 }}>{j.title}</a>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 14 }}>
                  <b style={{ color: LIME }}>{fmt(j.budget)} Kč{j.per === 1 ? t.perHour : ''}</b>
                  <a href={`/job/${j.id}`} style={{ color: j.nResp ? LIME : MUTED, fontWeight: 700 }}>💬 {j.nResp} {t.responses}</a>
                  <span style={{ color: MUTED }}><Views id={j.id} lang={lang} /></span>
                </div>
              </div>
            </div>
            {edit === j.id ? (
              <Editor job={j} t={t} lang={lang} onCancel={() => setEdit(null)} onSave={(f) => save(j, f)} />
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a href={`/job/${j.id}`} style={{ ...ui.btn, height: 40, fontSize: 14, background: LIME, color: INK }}>{t.open}</a>
                <button onClick={() => setEdit(j.id)} style={{ ...ui.btn, ...ui.ghost, height: 40, fontSize: 14 }}>✎ {t.edit}</button>
                {j.status === 'closed'
                  ? <button onClick={() => setStatus(j, 'active')} style={{ ...ui.btn, ...ui.ghost, height: 40, fontSize: 14 }}>↺ {t.reopen}</button>
                  : <button onClick={() => setStatus(j, 'closed')} style={{ ...ui.btn, ...ui.ghost, height: 40, fontSize: 14 }}>✓ {t.close}</button>}
                <button onClick={() => del(j)} style={{ ...ui.btn, height: 40, fontSize: 14, background: 'transparent', color: '#FF8A80', border: '1px solid #5A2A33' }}>🗑 {t.del}</button>
              </div>
            )}
          </div>
        )))}

        {tab === 'resp' && (resp === null ? <p style={{ color: MUTED }}>{t.loading}</p> : resp.length === 0 ? (
          <div style={{ ...ui.card, textAlign: 'center', padding: 36, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <span style={{ color: MUTED, fontSize: 16 }}>{t.noResp}</span>
            <a href="/#jobs" style={{ ...ui.btn, background: LIME, color: INK }}>{t.findJobs}</a>
          </div>
        ) : resp.map((r) => (
          <div key={r.job_id} style={{ ...ui.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 13, color: MUTED }}>
              {r.status !== 'active' && <span style={{ fontWeight: 800, color: INK, background: STC.closed, borderRadius: 8, padding: '3px 8px' }}>{t.jobClosed}</span>}
              <span>{CITIES[lang][r.city]} · {fmtDate(r.created_at, lang)}</span>
            </div>
            <a href={`/job/${r.job_id}`} style={{ ...ui.h, fontSize: 18, color: '#fff', textDecoration: 'none' }}>{r.title}</a>
            <b style={{ color: LIME, fontSize: 14 }}>{fmt(r.budget)} Kč{r.per === 1 ? t.perHour : ''}</b>
            {r.message && <p style={{ margin: 0, color: '#D9DCEA', fontSize: 14, whiteSpace: 'pre-wrap' }}><span style={{ color: MUTED }}>{t.yourMsg}: </span>{r.message}</p>}
            {r.my_rating ? <span style={{ fontSize: 14, display: 'inline-flex', gap: 8, alignItems: 'center' }}><span style={{ color: MUTED }}>{t.ratedYou}:</span> <Stars value={r.my_rating} /></span> : null}
          </div>
        )))}
      </div>
    </main>
  );
}
