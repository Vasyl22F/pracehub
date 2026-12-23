import { supabase } from './supabase';

// Where the visitor came from: ?utm_source= from our own posts, otherwise the site that linked here
function source() {
  const utm = new URLSearchParams(window.location.search).get('utm_source');
  if (utm) return '?utm_source=' + utm.replace(/[^\w.-]/g, '').slice(0, 30);
  try {
    const host = new URL(document.referrer).hostname;
    return host && host !== window.location.hostname ? '?ref=' + host.slice(0, 40) : '';
  } catch (e) { return ''; }
}

// One visit per browser session (same key as the home page), recorded with the landing path and its source
export function trackVisit() {
  try {
    if (!supabase || window.sessionStorage.getItem('uh_visit')) return;
    window.sessionStorage.setItem('uh_visit', '1');
    const from = source();
    supabase.from('visits').insert({ path: window.location.pathname.slice(0, 100 - from.length) + from }).then(() => {});
  } catch (e) {}
}
