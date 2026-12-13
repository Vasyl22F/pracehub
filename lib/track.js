import { supabase } from './supabase';

// One visit per browser session (same key as the home page), recorded with the landing path
export function trackVisit() {
  try {
    if (!supabase || window.sessionStorage.getItem('uh_visit')) return;
    window.sessionStorage.setItem('uh_visit', '1');
    supabase.from('visits').insert({ path: window.location.pathname.slice(0, 100) }).then(() => {});
  } catch (e) {}
}
