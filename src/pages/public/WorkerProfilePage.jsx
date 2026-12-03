import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Clock,
  Heart,
  Languages,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  CalendarPlus,
} from 'lucide-react';
import { useAppData, useAuth } from '../../hooks/useApp';
import { workerService } from '../../services/workerService';
import { SafeImage } from '../../components/common/SafeImage';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, formatINR } from '../../utils/formatters';

export function WorkerProfilePage() {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const { currentUser, role } = useAuth();
  const {
    workers,
    reviews,
    favorites,
    toggleFavorite,
    ensureConversation,
    showToast,
  } = useAppData();

  const worker = workerService.getWorkerById(workers, workerId);

  if (!worker) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Worker profile not found"
          description="The requested skilled worker profile does not exist in demo data."
          actionLabel="Back to Find Workers"
          onAction={() => navigate('/workers')}
        />
      </div>
    );
  }

  const workerReviews = reviews.filter((r) => r.workerId === worker.id);
  const isFavorite = favorites.includes(worker.id);

  const handleMessageWorker = async () => {
    if (!currentUser || role !== 'customer') {
      showToast('Please sign in as a Customer (or use Quick Demo Login) to message.', 'info');
      navigate('/login', { state: { from: `/workers/${worker.id}` } });
      return;
    }
    const convId = await ensureConversation(currentUser, worker);
    if (!convId) return;
    navigate('/customer/dashboard', {
      state: { section: 'messages', conversationId: convId },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/workers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Find Workers
      </Link>

      {/* Top Profile Header */}
      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <SafeImage
              src={worker.avatarUrl}
              alt={worker.name}
              name={worker.name}
              className="h-24 w-24 shrink-0 rounded-2xl object-cover ring-4 ring-teal-500/15"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                  {worker.name}
                </h1>
                {worker.certificateStatus === 'Verified' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 border border-teal-200">
                    <BadgeCheck className="h-4 w-4 text-teal-600" />
                    Verified Certificate (Demo)
                  </span>
                )}
              </div>

              <p className="mt-1 text-base font-bold text-teal-700">
                {worker.profession}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  {worker.rating} ({worker.reviewCount} reviews)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-navy-600" />
                  {worker.experienceYears} years exp • {worker.completedJobs} jobs
                </span>
                <StatusBadge status={worker.availability} />
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-teal-600" />
                  {worker.village ? `${worker.village}, ` : ''}
                  {worker.city}, {worker.district}, {worker.state}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-teal-600" />
                  {worker.workingHours}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Languages className="h-4 w-4 text-teal-600" />
                  {(worker.languages || []).join(', ')}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons & INR Pricing */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:min-w-[260px]">
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Inspection / Visit Fee</p>
                <p className="font-display text-2xl font-extrabold text-navy-900">
                  {formatINR(worker.visitChargeINR)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-slate-500">Est. Hourly</p>
                <p className="text-sm font-bold text-teal-700">
                  {formatINR(worker.hourlyRateINR)}/hr
                </p>
              </div>
            </div>

            <Link
              to={`/request-service/${worker.id}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-teal-700"
            >
              <CalendarPlus className="h-4 w-4" />
              Send Service Request
            </Link>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleMessageWorker}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-navy-50"
              >
                <MessageSquare className="h-4 w-4 text-teal-600" />
                Message
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(worker.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  isFavorite
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                {isFavorite ? 'Favourited' : 'Favourite'}
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 pt-1 text-xs text-slate-600">
              <Phone className="h-3.5 w-3.5 text-teal-600" />
              <span>Demo Contact: {worker.phone}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* About & Skills */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-navy-900">
              About &amp; Expertise
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{worker.bio}</p>

            <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Core Skills
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(worker.skills || []).map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-navy-100 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Portfolio Gallery */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Work Portfolio Gallery
            </h2>
            {!worker.portfolio || worker.portfolio.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No portfolio photographs uploaded yet by this worker.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {worker.portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      variant="photo"
                      className="h-44 w-full object-cover"
                    />
                    <div className="p-3.5">
                      <h3 className="font-display text-sm font-bold text-navy-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{item.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Certificate & Reviews Column */}
        <div className="space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Credential Status
            </h2>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Verification</span>
              <StatusBadge status={worker.certificateStatus} />
            </div>
            <p className="mt-3 text-sm font-medium text-navy-800">
              {worker.certificateTitle || 'No trade certificate submitted yet.'}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Certificate verification reflects Phase 1 demo state.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Customer Reviews ({workerReviews.length})
            </h2>
            {workerReviews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No reviews recorded yet for this worker.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {workerReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-navy-900">
                        {rev.customerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {rev.comment}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
