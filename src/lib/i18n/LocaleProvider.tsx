import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { languages, resolveLocale, translate, type Locale } from './catalog';

const LocaleContext = createContext({
  locale: 'pt-BR' as Locale,
  setLocale: (_locale: Locale) => {},
  t: (key: string, values?: Record<string, string | number>) => translate('pt-BR', key, values),
});
export function LocaleProvider({ children }: { children: ReactNode }) {
  // Identical initial render on server and browser; detection runs after hydration.
  const [locale, updateLocale] = useState<Locale>('pt-BR');
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('alianca:language'); } catch { /* Storage may be unavailable. */ }
    const chosen = languages.find((item) => item.code === saved);
    updateLocale(chosen?.code ?? resolveLocale(navigator.languages));
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  function setLocale(value: Locale) {
    updateLocale(value);
    try { localStorage.setItem('alianca:language', value); } catch { /* Choice still works for this visit. */ }
  }
  return <LocaleContext.Provider value={{ locale, setLocale, t: (key, values) => translate(locale, key, values) }}>{children}</LocaleContext.Provider>;
}
export const useLocale = () => useContext(LocaleContext);
