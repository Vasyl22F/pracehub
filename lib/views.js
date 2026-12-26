'use client';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

const SEEN = 'pracehub_seen', SEEN_MAX = 500, CHUNK = 100;
const totals = new Map(); // post id → number of views
const listeners = new Set();
let queue = new Set();

const publish = () => listeners.forEach((f) => f());

// Cards ask one by one, so their ids are collected and read in one request
async function flush() {
  const ids = [...queue];
  queue = new Set();
  for (let i = 0; i < ids.length; i += CHUNK) {
    const part = ids.slice(i, i + CHUNK);
    const { data, error } = await supabase.from('post_views').select('post, views').in('post', part);
    if (error) continue; // the number stays hidden
    part.forEach((id) => { if (!totals.has(id)) totals.set(id, 0); });
    data.forEach((r) => totals.set(r.post, Math.max(r.views, totals.get(r.post))));
  }
  publish();
}

/** Number of people who opened a listing or vacancy, or null while it is unknown */
export function useViews(id) {
  const key = String(id);
  const [n, setN] = useState(null);
  useEffect(() => {
    if (!supabase || !id) return undefined;
    const update = () => setN(totals.get(key) ?? null);
    listeners.add(update);
    update();
    if (!totals.has(key)) {
      if (!queue.size) setTimeout(flush, 0);
      queue.add(key);
    }
    return () => { listeners.delete(update); };
  }, [id, key]);
  return n;
}

function readSeen() {
  try { const a = JSON.parse(window.localStorage.getItem(SEEN)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}

/** Counts one view per browser. Search robots that run scripts are skipped. */
export async function countView(id) {
  const key = String(id);
  if (!supabase || readSeen().includes(key) || /bot|crawl|spider|preview/i.test(navigator.userAgent)) return;
  const { data, error } = await supabase.rpc('add_view', { p_post: key });
  if (error || data === null) return;
  try { window.localStorage.setItem(SEEN, JSON.stringify([...readSeen(), key].slice(-SEEN_MAX))); } catch (e) {}
  totals.set(key, data);
  publish();
}
