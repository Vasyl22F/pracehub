'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

const T = {
  uk: { title: 'Новий пароль', label: 'Введіть новий пароль (мінімум 8 символів, велика літера і цифра)', save: 'Зберегти', ok: 'Пароль змінено. Можна повертатися на сайт.', back: '← На головну', err: 'Не вдалося змінити пароль. Відкрийте посилання з листа ще раз.' },
};

export default function Reset() {
  const t = T.uk;
  const [pw, setPw] = useState('');
  const [state, setState] = useState('');
  const valid = pw.length >= 8 && /[A-ZА-ЯĚŠČŘŽÝÁÍÉÚŮ]/.test(pw) && /\d/.test(pw);
  async function save(e) {
    e.preventDefault();
    if (!valid || !supabase) return;
    const { error } = await supabase.auth.updateUser({ password: pw });
    setState(error ? 'err' : 'ok');
  }
  const box = { maxWidth: 440, margin: '80px auto', background: '#fff', color: '#0B0D17', borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 16, fontFamily: 'var(--font-manrope), sans-serif' };
  return (
    <main style={{ minHeight: '100vh', padding: 16 }}>
      <form onSubmit={save} style={box}>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-unbounded), sans-serif', fontSize: 24 }}>{t.title}</h1>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontWeight: 700, fontSize: 14 }}>{t.label}
          <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} style={{ height: 48, borderRadius: 12, border: '1.5px solid #D8DCE8', padding: '0 14px', font: '500 15px var(--font-manrope), sans-serif' }} />
        </label>
        {state === 'ok' && <p style={{ margin: 0, color: '#137A3F', fontWeight: 700 }}>{t.ok}</p>}
        {state === 'err' && <p style={{ margin: 0, color: '#B3261E', fontWeight: 700 }}>{t.err}</p>}
        <button type="submit" disabled={!valid} style={{ height: 52, borderRadius: 14, border: 0, background: '#3B3BF5', color: '#fff', font: '700 16px var(--font-manrope), sans-serif', opacity: valid ? 1 : 0.5, cursor: 'pointer' }}>{t.save}</button>
        <a href="/" style={{ color: '#3B3BF5', fontWeight: 700 }}>{t.back}</a>
      </form>
    </main>
  );
}
