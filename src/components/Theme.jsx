import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const key = 'pawly-apariencia';
const ThemeContext = createContext({ preference: 'system', dark: false, setPreference() {} });

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return ['system', 'light', 'dark'].includes(saved) ? saved : 'system';
    } catch { return 'system'; }
  });
  const [systemDark, setSystemDark] = useState(() => globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  const dark = preference === 'system' ? systemDark : preference === 'dark';

  // La única preferencia persistente es la apariencia del dispositivo.
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#141818' : '#F8FAF9');
    try { localStorage.setItem(key, preference); } catch { /* La selección sigue activa en esta pestaña. */ }
  }, [dark, preference]);
  const context = useMemo(() => ({ preference, dark, setPreference }), [preference, dark]);
  return <ThemeContext.Provider value={context}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
