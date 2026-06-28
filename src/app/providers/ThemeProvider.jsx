import { useEffect } from 'react';
import { useUIStore } from '@/shared/lib/store/useUIStore';
import { THEMES, applyThemeClass } from '@/shared/config/theme';

export const ThemeProvider = ({ children }) => {
  const theme = useUIStore((s) => s.theme);

  useEffect(() => {
    const apply = (isDark) => applyThemeClass(isDark);

    if (theme === THEMES.DARK) {
      apply(true);
      return;
    }

    if (theme === THEMES.LIGHT) {
      apply(false);
      return;
    }

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mql.matches);

    const handler = (event) => apply(event.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [theme]);

  return children;
};
