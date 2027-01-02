'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';

export function Localized({ en, es }: { en: React.ReactNode; es: React.ReactNode }) {
  return <><span className="lang-en" lang="en">{en}</span><span className="lang-es" lang="es">{es}</span></>;
}

type Locale = 'en' | 'es';
const KEY = 'kbwd-language';
const listeners = new Set<() => void>();
const saved = (): Locale => { try { return window.localStorage.getItem(KEY) === 'es' ? 'es' : 'en'; } catch { return 'en'; } };
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

/** The language the visitor picked. For text that cannot hold two spans, such as <option>. */
export const useLocale = () => useSyncExternalStore<Locale>(subscribe, saved, () => 'en');

/** Spoken labels and placeholders that carry a Spanish version in data-label-es / data-placeholder-es. */
function swapLabels(locale: Locale) {
  for (const [attribute, key] of [['aria-label', 'label'], ['placeholder', 'placeholder']] as const) {
    document.querySelectorAll<HTMLElement>(`[${attribute}][data-${key}-es]`).forEach((element) => {
      const english = element.getAttribute(`data-${key}-en`) ?? element.getAttribute(attribute) ?? '';
      element.setAttribute(`data-${key}-en`, english);
      element.setAttribute(attribute, locale === 'es' ? element.getAttribute(`data-${key}-es`) ?? english : english);
    });
  }
}

export function LanguageToggle() {
  const locale = useLocale();
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.dataset.locale = locale;
    document.documentElement.lang = locale;
    swapLabels(locale);
  }, [locale, pathname]);
  const toggle = () => {
    try { window.localStorage.setItem(KEY, locale === 'en' ? 'es' : 'en'); } catch { /* storage is off */ }
    listeners.forEach((fn) => fn());
  };
  return <button type="button" onClick={toggle} className="font-bold text-[#00609a] underline underline-offset-2 hover:text-[#00609a]"><span className="lang-en" lang="es">Español</span><span className="lang-es" lang="en">English</span></button>;
}

export function TextSizeControls() {
  const [scale, setScale] = useState(100);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  useEffect(() => {
    const saved = Number(window.localStorage.getItem('kbwd-text-scale'));
    if ([90, 100, 110, 120].includes(saved)) setScale(saved);
    setPreferencesLoaded(true);
  }, []);
  useEffect(() => {
    if (!preferencesLoaded) return;
    document.documentElement.style.fontSize = `${scale}%`;
    window.localStorage.setItem('kbwd-text-scale', String(scale));
  }, [preferencesLoaded, scale]);
  const set = (next: number) => setScale(Math.max(90, Math.min(120, next)));
  return <div role="group" className="flex items-center" aria-label="Text size controls" data-label-es="Tamaño del texto"><span aria-hidden="true" className="mr-1 text-slate-600"><Localized en="Text size" es="Tamaño del texto" /></span><button type="button" onClick={() => set(scale - 10)} aria-label="Decrease text size" data-label-es="Reducir el texto" className="min-h-8 min-w-8 hover:text-[#00609a]">A</button><button type="button" onClick={() => set(100)} aria-label="Reset text size" data-label-es="Texto normal" className="min-h-8 min-w-8 text-base hover:text-[#00609a]">A</button><button type="button" onClick={() => set(scale + 10)} aria-label="Increase text size" data-label-es="Aumentar el texto" className="min-h-8 min-w-8 text-lg hover:text-[#00609a]">A</button></div>;
}
