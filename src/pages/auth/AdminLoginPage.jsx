import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useApp';
import { isValidEmail } from '../../utils/formatters';

/**
 * Dedicated Admin Login Page.
 * Public admin registration is intentionally omitted.
 */
export function AdminLoginPage() {
  const navigate = useNavigate();
  const { loginAdmin, loginAsDemo } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid administrator email.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter your administrator password (min 6 characters).');
      return;
    }

    setSubmitting(true);
    const res = await loginAdmin({ email, password });
    setSubmitting(false);

    if (!res.success) {
      setError(res.error);
      return;
    }
    navigate('/admin/dashboard', { replace: true });
  };

  const handleDemoAdmin = async () => {
    const admin = await loginAsDemo('admin');
    if (admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-navy-200 bg-white p-7 shadow-md">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:text-teal-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Customer &amp; Worker Login
        </Link>

        <div className="mt-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-teal-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-navy-900">
            Admin Console Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Restricted portal — public admin sign-up is disabled.
          </p>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs text-teal-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <p>
            <span className="font-bold">Supabase Admin Auth:</span> Verifies your credentials and
            checks <code className="font-mono">profiles.role = &apos;admin&apos;</code> before granting access.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-navy-900">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-navy-900">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter any 4+ chars for demo"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-10 text-sm focus:border-teal-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-navy-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-950 disabled:opacity-60"
          >
            {submitting ? 'Signing In...' : 'Sign In to Admin Console'}
          </button>
        </form>

        <div className="mt-5 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={handleDemoAdmin}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
          >
            <ShieldCheck className="h-4 w-4" />
            Instant Demo Admin Access
          </button>
        </div>
      </div>
    </div>
  );
}
