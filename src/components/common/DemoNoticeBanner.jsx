import { Info } from 'lucide-react';

/**
 * Clear indicator for Phase 1 frontend-only simulated operations.
 */
export function DemoNoticeBanner({ message, compact = false }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/80 text-teal-900 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
      <p>
        <span className="font-semibold">Phase 1 Frontend Demo:</span> {message}
      </p>
    </div>
  );
}
