import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Calendar, Clock, MapPin } from 'lucide-react';
import { CATEGORY_NAMES } from '../../data/categories';
import { useAppData, useAuth } from '../../hooks/useApp';
import { SafeImage } from '../../components/common/SafeImage';
import { DemoNoticeBanner } from '../../components/common/DemoNoticeBanner';
import { formatINR } from '../../utils/formatters';

export function ServiceRequestPage() {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { workers, createServiceRequest, isLiveSupabaseMode, showToast } = useAppData();

  const availableWorkers = workers.filter((w) => !w.suspended);
  const initialWorker =
    availableWorkers.find((w) => w.id === workerId) || availableWorkers[0];

  const [selectedWorkerId, setSelectedWorkerId] = useState(initialWorker?.id || '');
  const selectedWorker =
    availableWorkers.find((w) => w.id === selectedWorkerId) || initialWorker;

  const [form, setForm] = useState({
    category: selectedWorker?.profession || 'Electrician',
    description: '',
    preferredDate: '2026-12-03',
    preferredTime: '09:00 AM',
    location: currentUser
      ? `${currentUser.village ? currentUser.village + ', ' : ''}${currentUser.city || ''}, ${currentUser.district || ''}, ${currentUser.state || ''}`
      : 'Baramati, Pune, Maharashtra',
    address: currentUser?.address || '',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const handleWorkerChange = (newId) => {
    setSelectedWorkerId(newId);
    const w = availableWorkers.find((item) => item.id === newId);
    if (w) {
      setForm((prev) => ({ ...prev, category: w.profession }));
    }
  };

  const validate = () => {
    const next = {};
    if (!selectedWorker) next.worker = 'Please select a worker.';
    if (!form.category) next.category = 'Service category is required.';
    if (form.description.trim().length < 15) {
      next.description = 'Please describe the required work (at least 15 characters).';
    }
    if (!form.preferredDate) next.preferredDate = 'Please select a preferred date.';
    if (!form.preferredTime) next.preferredTime = 'Please select a preferred time.';
    if (!form.location.trim()) next.location = 'Please enter your village/city/district.';
    if (form.address.trim().length < 8) {
      next.address = 'Please enter a full landmark or house address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || !selectedWorker) return;

    if (isLiveSupabaseMode && (!currentUser || currentUser.role !== 'customer')) {
      showToast('Please sign in as a Customer to submit a live service request.', 'info');
      navigate('/login', { state: { from: `/request-service/${selectedWorker.id}` } });
      return;
    }

    const created = await createServiceRequest(form, currentUser, selectedWorker);
    if (created) {
      setSubmittedRequest(created);
    }
  };

  if (submittedRequest) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-3xl border border-teal-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
            Service Request Submitted (Demo)
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Request <span className="font-bold text-navy-900">{submittedRequest.id}</span> has
            been sent to{' '}
            <span className="font-bold text-teal-700">{submittedRequest.workerName}</span>{' '}
            for <span className="font-semibold">{submittedRequest.preferredDate}</span> at{' '}
            <span className="font-semibold">{submittedRequest.preferredTime}</span>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {currentUser?.role === 'customer' ? (
              <button
                type="button"
                onClick={() =>
                  navigate('/customer/dashboard', { state: { section: 'requests' } })
                }
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Track in Customer Dashboard
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Sign In to Track Requests
              </Link>
            )}
            <Link
              to="/workers"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-800 hover:bg-slate-50"
            >
              Browse More Workers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={selectedWorker ? `/workers/${selectedWorker.id}` : '/workers'}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="mt-4 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Request a Skilled Worker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Provide clear job details and your local address so the worker can confirm availability.
          </p>
        </div>

        <DemoNoticeBanner message="Submitting this form simulates creating a service request in local frontend state. No real SMS or database write occurs yet." />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Selected Worker Summary */}
          {selectedWorker && (
            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs h-fit">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Selected Professional
              </p>
              <div className="mt-3 flex items-center gap-3">
                <SafeImage
                  src={selectedWorker.avatarUrl}
                  name={selectedWorker.name}
                  alt={selectedWorker.name}
                  className="h-14 w-14 rounded-full object-cover"
                />
                <div>
                  <h2 className="font-display text-base font-bold text-navy-900">
                    {selectedWorker.name}
                  </h2>
                  <p className="text-xs font-semibold text-teal-700">
                    {selectedWorker.profession}
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" />
                  {selectedWorker.city}, {selectedWorker.district}
                </p>
                <p className="flex items-center justify-between pt-1">
                  <span>Starting Visit Fee</span>
                  <span className="font-bold text-navy-900">
                    {formatINR(selectedWorker.visitChargeINR)}
                  </span>
                </p>
              </div>
            </aside>
          )}

          {/* Request Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="req-worker" className="block text-xs font-semibold text-navy-900">
                  Selected Worker
                </label>
                <select
                  id="req-worker"
                  value={selectedWorkerId}
                  onChange={(e) => handleWorkerChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                >
                  {availableWorkers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.profession} — {w.city})
                    </option>
                  ))}
                </select>
                {errors.worker && (
                  <p className="mt-1 text-xs text-rose-600">{errors.worker}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-category" className="block text-xs font-semibold text-navy-900">
                  Service Category
                </label>
                <select
                  id="req-category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                >
                  {CATEGORY_NAMES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-rose-600">{errors.category}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="req-desc" className="block text-xs font-semibold text-navy-900">
                Service Description *
              </label>
              <textarea
                id="req-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe the issue or task clearly (e.g., inverter connection, borewell motor fault, door lock fitting)..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="req-date" className="block text-xs font-semibold text-navy-900">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-teal-600" /> Preferred Date *
                  </span>
                </label>
                <input
                  id="req-date"
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, preferredDate: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                />
                {errors.preferredDate && (
                  <p className="mt-1 text-xs text-rose-600">{errors.preferredDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-time" className="block text-xs font-semibold text-navy-900">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-teal-600" /> Preferred Time *
                  </span>
                </label>
                <select
                  id="req-time"
                  value={form.preferredTime}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, preferredTime: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                >
                  <option value="09:00 AM">09:00 AM – 11:00 AM</option>
                  <option value="11:30 AM">11:30 AM – 01:30 PM</option>
                  <option value="02:30 PM">02:30 PM – 04:30 PM</option>
                  <option value="05:00 PM">05:00 PM – 07:00 PM</option>
                </select>
                {errors.preferredTime && (
                  <p className="mt-1 text-xs text-rose-600">{errors.preferredTime}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="req-location" className="block text-xs font-semibold text-navy-900">
                Customer Location (Village / City / District / State) *
              </label>
              <input
                id="req-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="e.g., Malegaon Bk, Baramati, Pune, Maharashtra"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.location && (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              )}
            </div>

            <div>
              <label htmlFor="req-address" className="block text-xs font-semibold text-navy-900">
                Full Street Address &amp; Landmark *
              </label>
              <input
                id="req-address"
                type="text"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="House No, Road / Mohalla, Near Gram Panchayat or Landmark"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-rose-600">{errors.address}</p>
              )}
            </div>

            <div>
              <label htmlFor="req-notes" className="block text-xs font-semibold text-navy-900">
                Additional Notes (Optional)
              </label>
              <textarea
                id="req-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Any tools/parts to bring or gate instructions..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-teal-700"
            >
              Submit Service Request
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
