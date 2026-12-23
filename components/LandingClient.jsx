'use client';
import { useEffect } from 'react';
import { trackVisit } from '../lib/track';
import { rememberLang } from './shared';

// Browser-only part of the landing pages: the visit counter and the language choice
export default function LandingClient({ lang }) {
  useEffect(() => { rememberLang(lang); trackVisit(); }, [lang]);
  return null;
}
