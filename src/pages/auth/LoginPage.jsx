import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, User, Wrench, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useApp';
import { isValidEmail } from '../../utils/formatters';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginAsDemo } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectAfterLogin = (role) => {
    const target =
      location.state?.from ||
      (role === 'worker' ? '/worker/dashboard' : '/customer/dashboard');
    navigate(target, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter your password (minimum 6 characters).');
      return;
    }

    setSubmitting(true);
    const res = await login({ email, password });
    setSubmitting(false);

    if (!res.success) {
      setError(res.error);
      return;
    }
    redirectAfterLogin(res.user.role);
  };

  const handleQuickDemo = async (role) => {
    const demoUser = await loginAsDemo(role);
    if (demoUser) {
      redirectAfterLogin(role);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-800 border border-teal-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Supabase Authentication Enabled
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-navy-900">
            Sign in to WorkBridge
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Sign in with your registered email &amp; password, or preview with Instant Demo Access below.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-navy-900">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., ananya.customer@workbridge.demo"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-xs font-semibold text-navy-900">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter demo password"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-900 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Role Access */}
        <div className="mt-7 border-t border-slate-200 pt-5">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-500">
            Instant Demo Access
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('customer')}
              className="flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-100"
            >
              <User className="h-4 w-4" />
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('worker')}
              className="flex items-center justify-center gap-2 rounded-xl border border-navy-200 bg-navy-50 px-3 py-2.5 text-xs font-bold text-navy-800 hover:bg-navy-100"
            >
              <Wrench className="h-4 w-4" />
              Demo Worker
            </button>
          </div>
          <Link
            to="/admin/login"
            className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            Go to Separate Admin Login
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          Don&apos;t have a demo account?{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:text-teal-800">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
