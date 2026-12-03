import { Link } from 'react-router-dom';

/**
 * WorkBridge Brand Logo
 */
export function Logo({ light = false, showTagline = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm transition-transform group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 16c3-6 15-6 18 0" />
          <path d="M6 16v3" />
          <path d="M12 12v7" />
          <path d="M18 16v3" />
          <circle cx="12" cy="7" r="2.2" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-navy-900'
          }`}
        >
          Work<span className="text-teal-500">Bridge</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium ${
              light ? 'text-navy-200' : 'text-slate-500'
            }`}
          >
            Connecting Skills, Creating Opportunities
          </span>
        )}
      </div>
    </Link>
  );
}
