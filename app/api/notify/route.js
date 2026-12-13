// Called by the database (see supabase/admin.sql) on every new listing or investor request.
// Sends a short e-mail to the site owner through Resend. Needs these Vercel environment variables:
//   NOTIFY_SECRET  – the same random string as in admin.sql
//   RESEND_API_KEY – API key from resend.com
//   ADMIN_EMAIL    – where to send the e-mails
//   NOTIFY_FROM    – optional, e.g. "ÚkolHub <info@ukolhub.cz>" once the domain is verified in Resend
export const runtime = 'nodejs';

const CATS = ['Будівництво', 'Ремонт', 'Прибирання', 'Склад', 'Доставка', 'Переїзди', 'Догляд', 'IT та дизайн'];
const CITIES = ['Прага', 'Брно', 'Острава', 'Пльзень', 'Ліберець', 'Інше місто'];
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function POST(req) {
  const secret = process.env.NOTIFY_SECRET;
  if (!secret || !safeEqual(req.headers.get('x-notify-secret') || '', secret)) return new Response('forbidden', { status: 403 });
  const key = (process.env.RESEND_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  let to = process.env.ADMIN_EMAIL;
  if (!key || !to) return new Response('not configured', { status: 500 });

  let body;
  try { body = await req.json(); } catch { return new Response('bad json', { status: 400 }); }
  const r = (body && body.record) || {};
  const site = 'https://www.ukolhub.cz';
  let subject, html;

  if (body.table === 'jobs') {
    subject = `Нове оголошення: ${String(r.title || '').slice(0, 80)}`;
    const photos = Array.isArray(r.photos) ? r.photos : [];
    html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
      <h2 style="margin:0 0 12px">Нове оголошення на ÚkolHub</h2>
      <p><b>${esc(r.title)}</b></p>
      <p>Категорія: ${esc(CATS[r.category] || r.category)}<br>Місто: ${esc(CITIES[r.city] || r.city)}<br>
      Бюджет: ${esc(r.budget)} Kč${r.per === 1 ? ' / год' : ''}${r.work_date ? `<br>Дата: ${esc(r.work_date)}` : ''}</p>
      <p style="white-space:pre-wrap">${esc(r.description)}</p>
      ${photos.length ? `<p>Фото: ${photos.length}</p>` : ''}
      <p><a href="${site}/admin">Відкрити адмін-панель</a></p></div>`;
  } else if (body.table === 'investor_leads') {
    subject = `Нова заявка інвестора: ${String(r.name || '').slice(0, 60)}`;
    html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
      <h2 style="margin:0 0 12px">Нова заявка інвестора</h2>
      <p>Ім'я: ${esc(r.name)}<br>Email: ${esc(r.email)}<br>Телефон: ${esc(r.phone)}<br>
      Місто: ${esc(CITIES[r.city] || r.city)}<br>Квартир на рік: ${esc(r.flats_per_year)}</p>
      <p style="white-space:pre-wrap">${esc(r.message)}</p>
      <p><a href="${site}/admin">Відкрити адмін-панель</a></p></div>`;
  } else if (body.table === 'renovation_leads') {
    const OBJ = { flat: 'Квартира', house: 'Будинок', bathroom: 'Ванна кімната', kitchen: 'Кухня', office: 'Офіс / комерція', other: 'Інше' };
    const STATE = { new: 'Новобудова', old: 'Старий ремонт', shell: 'Голі стіни', partial: 'Частковий ремонт' };
    const WHEN = { asap: 'Якнайшвидше', month: 'Протягом місяця', quarter: 'За 1–3 місяці', later: 'Пізніше' };
    subject = `🔨 Заявка на ремонт: ${OBJ[r.object] || r.object}${r.area ? `, ${r.area} м²` : ''} · ${String(r.name || '').slice(0, 40)}`;
    html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6">
      <h2 style="margin:0 0 12px">Нова заявка на ремонт під ключ</h2>
      <p style="font-size:18px"><b>${esc(r.name)}</b><br>
      📞 <a href="tel:${esc(r.phone)}">${esc(r.phone)}</a>${r.email ? `<br>✉️ <a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : ''}</p>
      <table style="border-collapse:collapse;font-size:15px">
        <tr><td style="padding:4px 14px 4px 0;color:#666">Об'єкт</td><td><b>${esc(OBJ[r.object] || r.object)}</b>${r.area ? `, ${esc(r.area)} м²` : ''}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#666">Стан</td><td>${esc(STATE[r.state] || r.state || '—')}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#666">Роботи</td><td>${esc((Array.isArray(r.scope) ? r.scope : []).join(', ') || '—')}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#666">Коли</td><td>${esc(WHEN[r.start_when] || r.start_when || '—')}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#666">Де</td><td>${esc(r.city || '—')}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;color:#666">Мова</td><td>${esc(r.lang || '')}</td></tr>
      </table>
      ${r.message ? `<p style="white-space:pre-wrap;background:#f4f5fa;padding:12px;border-radius:8px">${esc(r.message)}</p>` : ''}
      <p><a href="${site}/admin">Відкрити адмін-панель</a></p></div>`;
  } else if (body.table === 'job_responses') {
    // E-mail to the listing owner, in Ukrainian and Czech
    if (!r.to || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(r.to))) return new Response('no recipient', { status: 200 });
    to = String(r.to);
    const link = `${site}/job/${encodeURIComponent(r.job_id || '')}`;
    subject = `Нова відповідь на ваше оголошення / Nová reakce: ${String(r.job_title || '').slice(0, 70)}`;
    html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
      <h2 style="margin:0 0 12px">Хтось відгукнувся на ваше оголошення</h2>
      <p style="color:#666;margin:0 0 12px">Někdo reagoval na váš inzerát</p>
      <p><b>${esc(r.job_title)}</b></p>
      <p>Ім'я / Jméno: <b>${esc(r.name)}</b><br>
      Телефон / Telefon: <a href="tel:${esc(r.phone)}">${esc(r.phone)}</a><br>
      Email: <a href="mailto:${esc(r.email)}">${esc(r.email)}</a></p>
      ${r.message ? `<p style="white-space:pre-wrap;background:#f4f5fa;padding:12px;border-radius:8px">${esc(r.message)}</p>` : ''}
      <p><a href="${link}">Відкрити оголошення / Otevřít inzerát</a></p>
      <p style="color:#888;font-size:12px">ÚkolHub · Не платіть передоплату незнайомим людям. / Neplaťte zálohy neznámým lidem.</p></div>`;
  } else {
    return new Response('ignored', { status: 200 });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.NOTIFY_FROM || 'ÚkolHub <onboarding@resend.dev>', to: [to], subject, html }),
  });
  if (res.ok) return new Response('sent', { status: 200 });
  // Resend's own error text (no secrets in it) is stored in Supabase net._http_response for debugging
  const why = (await res.text().catch(() => '')).slice(0, 300);
  return new Response(`send failed ${res.status}: ${why}`, { status: 502 });
}
