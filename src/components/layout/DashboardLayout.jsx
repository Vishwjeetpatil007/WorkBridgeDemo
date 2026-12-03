import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Home, Bell } from 'lucide-react';
import { Logo } from '../common/Logo';
import { SafeImage } from '../common/SafeImage';
import { useAppData, useAuth } from '../../hooks/useApp';

/**
 * Shared Dashboard Shell with Responsive Sidebar Navigation
 * Used by Customer, Worker, and Admin Dashboards.
 */
export function DashboardLayout({
  roleLabel,
  navItems,
  activeSection,
  onSelectSection,
  unreadNotifications = 0,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const { isLiveSupabaseMode } = useAppData();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleNavClick = (id) => {
    onSelectSection(id);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy-900 text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
          <Logo light />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-navy-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <SafeImage
              src={currentUser?.avatarUrl}
              name={currentUser?.name}
              alt={currentUser?.name}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-teal-500/40"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {currentUser?.name}
              </p>
              <span className="inline-block rounded-full bg-teal-600/20 px-2 py-0.5 text-[11px] font-semibold text-teal-300">
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-white text-teal-700'
                        : 'bg-teal-600 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-navy-800 p-3">
          <Link
            to="/"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Public Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/15 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-xl border border-slate-200 p-2 text-navy-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-navy-900">
                {navItems.find((n) => n.id === activeSection)?.label || roleLabel}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                WorkBridge • {roleLabel}
                {isLiveSupabaseMode ? ' (Live Supabase)' : ' (Demo Mode)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {navItems.some((n) => n.id === 'notifications') && (
              <button
                type="button"
                onClick={() => onSelectSection('notifications')}
                aria-label="View notifications"
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-600 px-1 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </button>
            )}
            <Link
              to="/workers"
              className="hidden rounded-xl border border-navy-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-navy-50 sm:inline-flex"
            >
              Browse Workers
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
