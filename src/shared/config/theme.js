export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const THEME_STORAGE_KEY = 'taskflow-ui';

export const resolveTheme = (theme) => {
  if (theme === THEMES.DARK) return THEMES.DARK;
  if (theme === THEMES.LIGHT) return THEMES.LIGHT;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT;
};

export const applyThemeClass = (isDark) => {
  document.documentElement.classList.toggle('dark', isDark);
};

export const getStoredTheme = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
    return stored?.state?.theme ?? THEMES.SYSTEM;
  } catch {
    return THEMES.SYSTEM;
  }
};

export const isDarkTheme = (theme) => resolveTheme(theme) === THEMES.DARK;
