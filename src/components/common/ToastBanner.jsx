import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppData } from '../../hooks/useApp';

export function ToastBanner() {
  const { toast, dismissToast } = useAppData();
  if (!toast) return null;

  const styles = {
    success: 'bg-navy-900 border-teal-500 text-white',
    info: 'bg-navy-800 border-navy-600 text-white',
    error: 'bg-rose-700 border-rose-500 text-white',
  };

  const Icon =
    toast.type === 'error'
      ? AlertTriangle
      : toast.type === 'info'
      ? Info
      : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border-l-4 px-4 py-3 shadow-lg ${
        styles[toast.type] || styles.success
      }`}
    >
      <Icon className="h-5 w-5 shrink-0 text-teal-400" />
      <p className="text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Close notification"
        className="ml-2 rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
