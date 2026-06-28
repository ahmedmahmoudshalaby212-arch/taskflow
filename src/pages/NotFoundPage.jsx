import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-surface-200 dark:text-surface-800 mb-4">404</h1>
        <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">Page not found</h2>
        <p className="text-surface-500 mb-6">The page you're looking for doesn't exist.</p>
        <Link to="/"><Button><Home size={18} /> Go Home</Button></Link>
      </div>
    </div>
  );
}
