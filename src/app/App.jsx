import { useCallback } from 'react';
import { AppProviders } from '@/app/providers/AppProviders';
import { AppRouter } from '@/app/routes/AppRouter';
import { useKeyboardShortcut } from '@/shared/hooks/useKeyboardShortcut';
import { useUIStore } from '@/shared/lib/store/useUIStore';

export const App = () => {
  const toggleCommandPalette = useUIStore((s) => s.toggleCommandPalette);

  const handleShortcut = useCallback(() => {
    toggleCommandPalette();
  }, [toggleCommandPalette]);

  useKeyboardShortcut('k', handleShortcut, { ctrl: true });

  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
};

export default App;
