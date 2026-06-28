import { useEffect } from 'react';
import { useUIStore } from '../stores/useUIStore';
import { THEMES } from '../utils/constants';

export const ThemeProvider = ({ children }) => {
  const theme = useUIStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = (isDark) => {
      if (isDark) root.classList.add('dark');
      else root.classList.remove('dark');
    };

    if (theme === THEMES.DARK) {
      applyTheme(true);
    } else if (theme === THEMES.LIGHT) {
      applyTheme(false);
    } else {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mql.matches);
      const handler = (e) => applyTheme(e.matches);
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }
  }, [theme]);

  return children;
};
