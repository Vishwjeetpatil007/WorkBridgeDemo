import { BadgeCheck, Clock, XCircle, AlertCircle, CheckCircle2 } from 'lucide-react';

const STATUS_STYLES = {
  // Service request statuses
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Accepted: 'bg-teal-50 text-teal-800 border-teal-200',
  'In Progress': 'bg-blue-50 text-blue-800 border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',

  // Worker availability
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Busy: 'bg-amber-50 text-amber-700 border-amber-200',
  'On Leave': 'bg-slate-100 text-slate-600 border-slate-200',

  // Certificate verification
  Verified: 'bg-teal-50 text-teal-800 border-teal-200',
  'Not Submitted': 'bg-slate-100 text-slate-600 border-slate-200',

  // Complaints
  Open: 'bg-rose-50 text-rose-800 border-rose-200',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',

  // Suspension
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Suspended: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function StatusBadge({ status, showIcon = true, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  const renderIcon = () => {
    if (!showIcon) return null;
    if (status === 'Verified') return <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />;
    if (status === 'Completed' || status === 'Resolved' || status === 'Available' || status === 'Active') {
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    }
    if (status === 'Rejected' || status === 'Cancelled' || status === 'Suspended' || status === 'Open') {
      return <XCircle className="h-3.5 w-3.5" />;
    }
    if (status === 'Pending' || status === 'Under Review' || status === 'Busy') {
      return <Clock className="h-3.5 w-3.5" />;
    }
    return <AlertCircle className="h-3.5 w-3.5" />;
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      {renderIcon()}
      {status}
    </span>
  );
}
