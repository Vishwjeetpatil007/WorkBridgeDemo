import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useApp';

/**
 * Role-based route guard backed by Supabase Auth session state.
 */
export function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, authLoading, role } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-teal-600 border-t-transparent" />
          <p className="text-xs font-semibold">Checking session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const loginPath = allowedRoles?.includes('admin') ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallback =
      role === 'admin'
        ? '/admin/dashboard'
        : role === 'worker'
        ? '/worker/dashboard'
        : '/customer/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
