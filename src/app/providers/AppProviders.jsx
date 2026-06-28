import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { useDeadlineReminder } from '@/features/notifications/hooks/useDeadlineReminder';

const DeadlineChecker = ({ children }) => {
  useDeadlineReminder();
  return children;
};

export const AppProviders = ({ children }) => (
  <ThemeProvider>
    <DeadlineChecker>
      {children}
    </DeadlineChecker>
    <Toaster
      position="bottom-right"
      toastOptions={{
        className: 'dark:bg-surface-800 dark:text-surface-100',
        duration: 4000,
      }}
    />
  </ThemeProvider>
);
