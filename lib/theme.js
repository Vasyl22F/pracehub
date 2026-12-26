// Colours, styles and lists shared by server and client components
export const LIME = '#D4FF3A', VIO = '#7B61FF', INK = '#0B0D17', CARD = '#151827', LINE = '#262A40', MUTED = '#A9AEC4';
export const PAL = ['#D4FF3A', '#7B61FF', '#FFFFFF', '#B9ADFF'];

export const CATS = {
  uk: ['Будівництво', 'Ремонт', 'Прибирання', 'Склад', 'Доставка', 'Переїзди', 'Догляд', 'IT та дизайн'],
  cs: ['Stavebnictví', 'Opravy', 'Úklid', 'Sklad', 'Doručování', 'Stěhování', 'Péče', 'IT a design'],
  en: ['Construction', 'Repairs', 'Cleaning', 'Warehouse', 'Delivery', 'Moving', 'Care', 'IT & design'],
};
export const CITIES = {
  uk: ['Прага', 'Брно', 'Острава', 'Пльзень', 'Ліберець', 'Інше місто'],
  cs: ['Praha', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Jiné město'],
  en: ['Prague', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Other city'],
};

export const ui = {
  page: { minHeight: '100vh', background: INK, color: '#fff', fontFamily: 'var(--font-manrope), sans-serif', padding: '20px 16px 60px' },
  wrap: { maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 },
  card: { background: CARD, border: `1px solid ${LINE}`, borderRadius: 24, padding: 22 },
  btn: { height: 52, padding: '0 20px', borderRadius: 14, border: 0, font: '800 15px var(--font-manrope), sans-serif', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none' },
  ghost: { background: 'transparent', color: '#fff', border: `1px solid ${LINE}` },
  h: { fontFamily: 'var(--font-unbounded), sans-serif', fontWeight: 800, margin: 0 },
  input: { height: 48, borderRadius: 12, border: `1.5px solid ${LINE}`, background: INK, color: '#fff', padding: '0 12px', font: '500 15px var(--font-manrope), sans-serif', width: '100%', boxSizing: 'border-box' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 700, color: MUTED },
};

export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const fmtDate = (d, lang) => new Date(d).toLocaleDateString(lang === 'uk' ? 'uk-UA' : lang === 'cs' ? 'cs-CZ' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Prague' });
