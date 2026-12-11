// Turns an inline CSS string ("display: flex; gap: 8px") into a React style object. Results are cached.
const cache = new Map();
export function css(str) {
  let o = cache.get(str);
  if (o) return o;
  o = {};
  for (const decl of str.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    if (!k) continue;
    const key = k.startsWith('--') ? k : k.replace(/^-(webkit|moz|ms)-/, (m, p) => (p === 'ms' ? 'ms-' : p.charAt(0).toUpperCase() + p.slice(1) + '-')).replace(/-([a-z])/g, (m, c) => c.toUpperCase());
    o[key] = v;
  }
  if (cache.size > 5000) cache.clear();
  cache.set(str, o);
  return o;
}
