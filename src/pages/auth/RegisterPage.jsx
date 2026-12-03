import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, ShieldCheck, User, Wrench, CheckCircle2 } from 'lucide-react';
import { CATEGORY_NAMES } from '../../data/categories';
import { INDIA_LOCATIONS } from '../../data/locations';
import { useAuth } from '../../hooks/useApp';
import { isValidEmail, isValidIndianPhone } from '../../utils/formatters';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [role, setRole] = useState('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    profession: 'Electrician',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Baramati',
    village: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [confirmationMsg, setConfirmationMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedStateObj = INDIA_LOCATIONS.find((s) => s.state === form.state);
  const districtList = selectedStateObj ? selectedStateObj.districts : [];
  const selectedDistObj = districtList.find((d) => d.district === form.district);
  const cityList = selectedDistObj ? selectedDistObj.cities : [];

  const handleStateChange = (state) => {
    const st = INDIA_LOCATIONS.find((s) => s.state === state);
    const firstDist = st?.districts[0];
    setForm((p) => ({
      ...p,
      state,
      district: firstDist?.district || '',
      city: firstDist?.cities[0] || '',
    }));
  };

  const handleDistrictChange = (district) => {
    const dist = districtList.find((d) => d.district === district);
    setForm((p) => ({
      ...p,
      district,
      city: dist?.cities[0] || '',
    }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Full name is required.';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!isValidIndianPhone(form.phone)) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setConfirmationMsg('');
    if (!validate()) return;

    setSubmitting(true);
    const res = await register({ ...form, role });
    setSubmitting(false);

    if (!res.success) {
      setSubmitError(res.error || 'Could not create your account.');
      return;
    }

    if (res.requiresEmailConfirmation) {
      setConfirmationMsg(res.message);
      return;
    }

    navigate(role === 'worker' ? '/worker/dashboard' : '/customer/dashboard');
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-800 border border-teal-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Supabase Auth Registration
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-navy-900">
            Create Your WorkBridge Account
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Choose Customer or Worker role below. Admin accounts cannot be publicly registered.
          </p>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {submitError}
          </div>
        )}

        {confirmationMsg && (
          <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-xs text-teal-900">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <div>
                <p className="font-bold">Verify your email to finish</p>
                <p className="mt-1">{confirmationMsg}</p>
                <Link
                  to="/login"
                  className="mt-2 inline-block font-bold text-teal-800 underline"
                >
                  Go to Sign In
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3" role="group" aria-label="Select Role">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-colors ${
              role === 'customer'
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <User className="h-4 w-4" />
            I&apos;m a Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('worker')}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-colors ${
              role === 'worker'
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wrench className="h-4 w-4" />
            I&apos;m a Skilled Worker
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-navy-900">
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Kiran Patil"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-navy-900">
                Mobile Number *
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="e.g., 9823012345"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-navy-900">
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="e.g., kiran@example.com"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            {role === 'worker' && (
              <div>
                <label htmlFor="reg-profession" className="block text-xs font-semibold text-navy-900">
                  Primary Trade / Profession *
                </label>
                <select
                  id="reg-profession"
                  value={form.profession}
                  onChange={(e) => setForm((p) => ({ ...p, profession: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
                >
                  {CATEGORY_NAMES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="reg-state" className="block text-xs font-semibold text-navy-900">
                State
              </label>
              <select
                id="reg-state"
                value={form.state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                {INDIA_LOCATIONS.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-district" className="block text-xs font-semibold text-navy-900">
                District
              </label>
              <select
                id="reg-district"
                value={form.district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                {districtList.map((d) => (
                  <option key={d.district} value={d.district}>
                    {d.district}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-city" className="block text-xs font-semibold text-navy-900">
                City / Town
              </label>
              <select
                id="reg-city"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                {cityList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="reg-village" className="block text-xs font-semibold text-navy-900">
              Village / Locality (Optional)
            </label>
            <input
              id="reg-village"
              type="text"
              value={form.village}
              onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
              placeholder="e.g., Malegaon Bk"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-navy-900">
                Password *
              </label>
              <div className="relative mt-1">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-3.5 pr-9 text-sm focus:border-teal-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-2.5 text-slate-400"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold text-navy-900">
                Confirm Password *
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter password"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-teal-700 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting
              ? 'Creating Account...'
              : `Create ${role === 'worker' ? 'Worker' : 'Customer'} Account`}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-teal-700 hover:text-teal-800">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
