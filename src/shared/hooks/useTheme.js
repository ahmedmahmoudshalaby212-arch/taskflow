import { useUIStore } from '@/shared/lib/store/useUIStore';
import { THEMES, resolveTheme } from '@/shared/config/theme';

export const useTheme = () => {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  return {
    theme,
    setTheme,
    resolvedTheme: resolveTheme(theme),
    isDark: resolveTheme(theme) === THEMES.DARK,
    isLight: resolveTheme(theme) === THEMES.LIGHT,
    isSystem: theme === THEMES.SYSTEM,
  };
};
