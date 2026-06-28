import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';

export const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center bg-surface-50 px-4 dark:bg-surface-950">
    <div className="text-center">
      <h1 className="mb-4 text-6xl font-bold text-surface-200 dark:text-surface-800">404</h1>
      <h2 className="mb-2 text-xl font-semibold text-surface-900 dark:text-white">Page not found</h2>
      <p className="mb-6 text-surface-500">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/">
        <Button>
          <Home size={18} /> Go Home
        </Button>
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
