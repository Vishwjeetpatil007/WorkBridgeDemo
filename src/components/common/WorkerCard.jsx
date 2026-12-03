import { Link } from 'react-router-dom';
import { BadgeCheck, Heart, MapPin, Star, Briefcase } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { StatusBadge } from './StatusBadge';
import { formatINR } from '../../utils/formatters';

/**
 * Reusable Skilled Worker Profile Card.
 */
export function WorkerCard({
  worker,
  isFavorite = false,
  onToggleFavorite,
  requestLinkState,
}) {
  return (
    <article className="card-hover flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <SafeImage
              src={worker.avatarUrl}
              alt={worker.name}
              name={worker.name}
              variant="avatar"
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-teal-500/20"
            />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-display text-base font-bold text-navy-900">
                  {worker.name}
                </h3>
                {worker.certificateStatus === 'Verified' && (
                  <span
                    title="Certificate Verified (Demo)"
                    className="inline-flex items-center text-teal-600"
                  >
                    <BadgeCheck className="h-4 w-4" aria-label="Verified Certificate" />
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-teal-700">{worker.profession}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {worker.rating}
                </span>
                <span>({worker.reviewCount} reviews)</span>
              </div>
            </div>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(worker.id)}
              aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
              className={`rounded-full p-2 transition-colors ${
                isFavorite
                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                  : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-rose-500'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
            <span className="truncate">
              {worker.village ? `${worker.village}, ` : ''}
              {worker.city}, {worker.district}, {worker.state}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-navy-600" />
            <span>
              {worker.experienceYears} yrs experience • {worker.completedJobs} jobs done
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={worker.availability} />
          {worker.certificateStatus === 'Verified' ? (
            <StatusBadge status="Verified" />
          ) : (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              Cert: {worker.certificateStatus}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="block text-[11px] font-medium text-slate-500">Visit Fee</span>
          <span className="font-display text-base font-bold text-navy-900">
            {formatINR(worker.visitChargeINR)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/workers/${worker.id}`}
            className="rounded-xl border border-navy-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 transition-colors hover:bg-navy-50"
          >
            View Profile
          </Link>
          <Link
            to={`/request-service/${worker.id}`}
            state={requestLinkState}
            className="rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
          >
            Request
          </Link>
        </div>
      </div>
    </article>
  );
}
