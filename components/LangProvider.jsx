'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PROFILE, PROFILE_EN, DESC_EN } from '@/lib/profile';
import { EN } from '@/lib/i18n';

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const DESC = Object.fromEntries(Object.entries(DESC_EN || {}).map(([k, v]) => [norm(k), v]));

const FALLBACK = { lang: 'es', setLang() {}, t: (s) => s, profile: PROFILE, descOf: (o) => o?.description || '' };
const Ctx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('es');

  // Idioma guardado, o el del navegador la primera vez
  useEffect(() => {
    let l = null;
    try { l = localStorage.getItem('lang'); } catch {}
    if (l !== 'es' && l !== 'en') l = (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'es';
    setLangState(l);
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback((l) => {
    setLangState(l);
    try { localStorage.setItem('lang', l); } catch {}
  }, []);

  const value = useMemo(() => {
    const en = lang === 'en';
    const t = (s) => (en && EN[s]) || s;
    const profile = en ? { ...PROFILE, ...PROFILE_EN } : PROFILE;
    const descOf = (o) => {
      if (!o) return '';
      if (!en) return o.description || '';
      const key = norm(o.name || (o.repo ? o.repo.split('/').pop() : '') || o.title);
      return DESC[key] || o.descEn || EN[o.description] || o.description || '';
    };
    return { lang, setLang, t, profile, descOf };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx) || FALLBACK;
}