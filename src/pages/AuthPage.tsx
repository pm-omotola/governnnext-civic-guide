import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail, ArrowRight, Loader2, AlertCircle, UserPlus, LogIn, Sun, Moon } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { supabase } from '@/lib/supabase';

interface AuthPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function AuthPage({ theme, onToggleTheme }: AuthPageProps) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (mode === 'sign-up' && password !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Use a password with at least 6 characters.');
      return;
    }

    setBusy(true);
    const result = mode === 'sign-in'
      ? await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
      : await supabase.auth.signUp({ email: email.trim().toLowerCase(), password });
    setBusy(false);

    if (result.error) {
      setError(mode === 'sign-in' ? 'That email or password was not recognised.' : 'We could not create the account. Please check the details and try again.');
      return;
    }
    if (mode === 'sign-up' && !result.data.session) {
      setMessage('Your account was created. Check your email to finish signing in.');
    }
  };

  const inputClass = 'w-full pl-11 pr-11 py-3 rounded-xl bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-secondary-100 placeholder:text-secondary-400 focus:ring-2 focus:ring-primary-400 outline-none';

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center px-4 py-8 transition-colors">
      <button
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="fixed top-5 right-5 p-2.5 rounded-xl bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-300 shadow-sm"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:block px-8">
          <div className="flex items-center gap-3 mb-8">
            <BrandMark className="w-12 h-12" />
            <div>
              <p className="text-2xl font-bold font-display text-secondary-900 dark:text-white">Govern<span className="text-primary-600">Next</span></p>
              <p className="text-xs text-secondary-400">powering active citizens’ engagement</p>
            </div>
          </div>
          <p className="text-4xl font-bold font-display leading-tight text-secondary-900 dark:text-white mb-4">
            Your civic life starts here.
          </p>
          <p className="text-base text-secondary-600 dark:text-secondary-300 leading-relaxed max-w-md">
            Sign in to access government services, follow important announcements, join civic events and reserve free tickets.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 max-w-md">
            <div className="rounded-2xl bg-white dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 p-4">
              <UserPlus className="w-5 h-5 text-primary-600 mb-3" />
              <p className="text-sm font-semibold text-secondary-800 dark:text-secondary-100">One account</p>
              <p className="text-xs text-secondary-400 mt-1">For attendees and event organisers</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 p-4">
              <LockKeyhole className="w-5 h-5 text-primary-600 mb-3" />
              <p className="text-sm font-semibold text-secondary-800 dark:text-secondary-100">Your details</p>
              <p className="text-xs text-secondary-400 mt-1">Used for the services you choose</p>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto bg-white dark:bg-secondary-800 rounded-3xl border border-secondary-100 dark:border-secondary-700 shadow-xl p-6 sm:p-8">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <BrandMark className="w-10 h-10" />
            <div>
              <p className="text-xl font-bold font-display text-secondary-900 dark:text-white">Govern<span className="text-primary-600">Next</span></p>
              <p className="text-[10px] text-secondary-400">powering active citizens’ engagement</p>
            </div>
          </div>
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display text-secondary-900 dark:text-white">
              {mode === 'sign-in' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
              {mode === 'sign-in' ? 'Sign in to continue to GovernNext.' : 'Join the active citizens’ portal.'}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className={inputClass} />
            </div>
            <div className="relative">
              <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
              <input required type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className={inputClass} />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary-400">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {mode === 'sign-up' && (
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                <input required type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" className={inputClass} />
              </div>
            )}
            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800 p-3">
                <AlertCircle className="w-4 h-4 text-error-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-error-700 dark:text-error-300">{error}</p>
              </div>
            )}
            {message && <p className="text-xs text-success-700 dark:text-success-300 bg-success-50 dark:bg-success-900/30 rounded-xl p-3">{message}</p>}
            <button type="submit" disabled={busy} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 disabled:opacity-60 transition-all">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'sign-in' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {busy ? 'Please wait...' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
              {!busy && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-center text-sm text-secondary-500 dark:text-secondary-400 mt-6">
            {mode === 'sign-in' ? 'New to GovernNext?' : 'Already have an account?'}{' '}
            <button onClick={() => { setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in'); setError(null); setMessage(null); }} className="font-semibold text-primary-700 dark:text-primary-400 hover:underline">
              {mode === 'sign-in' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
