import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../schemas/auth.schema';
import { useAuthStore } from '../stores/useAuthStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data) => {
    login(data.email, data.password);
    // Check auth state after login attempt
    setTimeout(() => {
      if (useAuthStore.getState().isAuthenticated) {
        navigate('/');
        toast.success('Welcome back!');
      } else {
        setError('Invalid email or password');
      }
    }, 100);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 flex flex-col items-center">
          <Logo size="lg" className="mb-4" showText={false} />
          <h1 className="text-3xl font-black tracking-tight text-surface-900 dark:text-white">
            Task<span className="bg-gradient-to-r from-primary-600 to-violet-500 bg-clip-text text-transparent">Flow</span>
          </h1>
          <p className="text-surface-500 mt-2">Sign in to your account</p>
        </div>

        <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-8 shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-sm text-red-600 dark:text-red-400">{error}</div>}
            <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <Input label="Password" type="password" placeholder="Enter your password" error={errors.password?.message} {...register('password')} />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-sm text-surface-500 mt-6">
            Don't have an account? <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">Sign up</Link>
          </p>

          <div className="mt-4 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 text-xs text-surface-500 text-center">
            Demo: demo@taskflow.com / demo123
          </div>
        </div>
      </div>
    </div>
  );
}
