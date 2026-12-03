import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="font-display text-6xl font-extrabold text-teal-600">404</p>
      <h1 className="mt-3 font-display text-2xl font-extrabold text-navy-900">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The WorkBridge page you requested could not be found.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/workers"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <Search className="h-4 w-4" />
          Find Workers
        </Link>
      </div>
    </div>
  );
}
