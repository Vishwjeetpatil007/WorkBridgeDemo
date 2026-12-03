import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  Heart,
  MessageSquare,
  Star,
  Bell,
  Settings,
  CheckCircle2,
  Clock,
  CalendarPlus,
  Image as ImageIcon,
} from 'lucide-react';
import { CATEGORY_NAMES } from '../../data/categories';
import { REQUEST_STATUSES } from '../../data/requestsAndActivity';
import { useAppData, useAuth } from '../../hooks/useApp';
import { workerService } from '../../services/workerService';
import { messagingService } from '../../services/messagingService';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { WorkerCard } from '../../components/common/WorkerCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { MessagingPanel } from '../../components/common/MessagingPanel';
import { SafeImage } from '../../components/common/SafeImage';
import { DemoNoticeBanner } from '../../components/common/DemoNoticeBanner';
import { ReviewModal } from '../../components/customer/ReviewModal';
import { formatDate, formatINR } from '../../utils/formatters';

export function CustomerDashboardPage() {
  const location = useLocation();
  const { currentUser, updateCurrentUser } = useAuth();
  const {
    workers,
    customers,
    requests,
    reviews,
    favorites,
    conversations,
    notifications,
    toggleFavorite,
    updateRequestStatus,
    updateCustomerProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppData();

  const [activeSection, setActiveSection] = useState(
    location.state?.section || 'overview'
  );
  const [selectedConvId] = useState(location.state?.conversationId || null);

  // Worker search filters inside dashboard
  const [searchQuery, setSearchQuery] = useState('');
  const [searchProfession, setSearchProfession] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Request status filter & review modal
  const [statusFilter, setStatusFilter] = useState('All');
  const [reviewTargetRequest, setReviewTargetRequest] = useState(null);
  const [portfolioWorker, setPortfolioWorker] = useState(null);

  const customerRecord =
    customers.find((c) => c.id === currentUser?.id) || currentUser;

  const [profileForm, setProfileForm] = useState({
    name: customerRecord?.name || '',
    phone: customerRecord?.phone || '',
    state: customerRecord?.state || '',
    district: customerRecord?.district || '',
    city: customerRecord?.city || '',
    village: customerRecord?.village || '',
    address: customerRecord?.address || '',
  });

  const myRequests = useMemo(
    () => requests.filter((r) => r.customerId === currentUser?.id),
    [requests, currentUser?.id]
  );

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'All') return myRequests;
    return myRequests.filter((r) => r.status === statusFilter);
  }, [myRequests, statusFilter]);

  const myReviews = useMemo(
    () => reviews.filter((r) => r.customerId === currentUser?.id),
    [reviews, currentUser?.id]
  );

  const favoriteWorkers = useMemo(
    () => workers.filter((w) => favorites.includes(w.id) && !w.suspended),
    [workers, favorites]
  );

  const searchResults = useMemo(
    () =>
      workerService.filterWorkers(workers, {
        query: searchQuery,
        profession: searchProfession,
        certificateStatus: verifiedOnly ? 'Verified' : '',
      }),
    [workers, searchQuery, searchProfession, verifiedOnly]
  );

  const customerNotifications = notifications.filter((n) => n.role === 'customer');
  const unreadNotifCount = customerNotifications.filter((n) => !n.read).length;

  const customerConversations = messagingService.getConversationsForUser(
    conversations,
    currentUser
  );
  const unreadMessageCount = customerConversations.reduce(
    (sum, c) => sum + (c.unreadByCustomer || 0),
    0
  );

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'search', label: 'Search Workers', icon: Search },
    { id: 'portfolios', label: 'Portfolios', icon: ImageIcon },
    {
      id: 'requests',
      label: 'Service Requests',
      icon: ClipboardList,
      badge: myRequests.filter((r) => r.status === 'Pending' || r.status === 'Accepted').length,
    },
    { id: 'favorites', label: 'Favourite Workers', icon: Heart, badge: favoriteWorkers.length },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMessageCount },
    { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount },
    { id: 'settings', label: 'Profile Settings', icon: Settings },
  ];

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateCustomerProfile(currentUser.id, profileForm);
    updateCurrentUser(profileForm);
  };

  return (
    <DashboardLayout
      roleLabel="Customer Dashboard"
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      unreadNotifications={unreadNotifCount}
    >
      {/* OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <DemoNoticeBanner message="You are viewing the Customer Dashboard in Phase 1 demo mode. Requests, favourites, reviews, and messages are stored locally." />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">Total Requests</p>
                <ClipboardList className="h-5 w-5 text-teal-600" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {myRequests.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {myRequests.filter((r) => r.status === 'Pending').length} pending confirmation
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">Completed Jobs</p>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {myRequests.filter((r) => r.status === 'Completed').length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Verified local completions</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">Favourite Workers</p>
                <Heart className="h-5 w-5 text-rose-500" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {favoriteWorkers.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Saved for quick booking</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">Unread Messages</p>
                <MessageSquare className="h-5 w-5 text-navy-700" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {unreadMessageCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Local demo inbox</p>
            </div>
          </div>

          {/* Quick Actions + Recent Requests */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Recent Service Requests
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('requests')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  View all
                </button>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {myRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-navy-900">
                        {req.workerName}{' '}
                        <span className="font-normal text-slate-500">
                          ({req.category})
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {req.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-navy-800">
                        {formatINR(req.estimatedAmountINR)}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-navy-900 p-5 text-white shadow-xs">
              <h2 className="font-display text-base font-bold">Need Urgent Help?</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Find verified electricians, plumbers, carpenters, or AC technicians near{' '}
                {customerRecord?.city || 'your area'}.
              </p>
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setActiveSection('search')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
                >
                  <Search className="h-4 w-4" />
                  Search Workers Now
                </button>
                <Link
                  to="/request-service/worker-1"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy-700 bg-navy-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-700"
                >
                  <CalendarPlus className="h-4 w-4 text-teal-400" />
                  New Service Request
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH & FILTER WORKERS */}
      {activeSection === 'search' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, city, village, skill..."
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm sm:col-span-2 focus:border-teal-500 focus:outline-none"
            />
            <select
              value={searchProfession}
              onChange={(e) => setSearchProfession(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            >
              <option value="">All Professions</option>
              {CATEGORY_NAMES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-800 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="accent-teal-600"
              />
              Verified Certs Only
            </label>
          </div>

          {searchResults.length === 0 ? (
            <EmptyState
              title="No workers match your search"
              description="Try clearing the profession filter or searching another village/city."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setSearchProfession('');
                setVerifiedOnly(false);
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {searchResults.map((worker) => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  isFavorite={favorites.includes(worker.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW WORK PORTFOLIOS */}
      {activeSection === 'portfolios' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Browse verified past work photos from skilled workers before sending a request.
            </p>
            <select
              value={portfolioWorker?.id || ''}
              onChange={(e) =>
                setPortfolioWorker(
                  workers.find((w) => w.id === e.target.value) || null
                )
              }
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            >
              <option value="">All Workers with Portfolios</option>
              {workers
                .filter((w) => (w.portfolio || []).length > 0)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.profession})
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {(portfolioWorker ? [portfolioWorker] : workers)
              .filter((w) => (w.portfolio || []).length > 0 && !w.suspended)
              .map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={w.avatarUrl}
                        name={w.name}
                        alt={w.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-display text-sm font-bold text-navy-900">
                          {w.name}
                        </h3>
                        <p className="text-xs font-semibold text-teal-700">
                          {w.profession} • {w.city}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/workers/${w.id}`}
                      className="rounded-xl bg-navy-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
                    >
                      View Profile
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {w.portfolio.map((item) => (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          variant="photo"
                          className="h-36 w-full object-cover"
                        />
                        <div className="p-2.5">
                          <p className="text-xs font-bold text-navy-900">{item.title}</p>
                          <p className="mt-0.5 text-[11px] text-slate-600">{item.caption}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SERVICE REQUEST STATUSES */}
      {activeSection === 'requests' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['All', ...REQUEST_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === st
                      ? 'bg-navy-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <Link
              to="/request-service/worker-1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
            >
              <CalendarPlus className="h-4 w-4" />
              New Request
            </Link>
          </div>

          {filteredRequests.length === 0 ? (
            <EmptyState
              title="No service requests in this category"
              description="Send a new service request to any skilled worker to track progress here."
              actionLabel="Find Workers"
              onAction={() => setActiveSection('search')}
            />
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">{req.id}</span>
                        <StatusBadge status={req.status} />
                        <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                          {req.category}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-navy-900">
                        {req.workerName}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">{req.description}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-teal-600" />
                          {formatDate(req.preferredDate)} • {req.preferredTime}
                        </span>
                        <span>• {req.location}</span>
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <p className="font-display text-base font-bold text-navy-900">
                        {formatINR(req.estimatedAmountINR)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(req.status === 'Pending' || req.status === 'Accepted') && (
                          <button
                            type="button"
                            onClick={() => updateRequestStatus(req.id, 'Cancelled')}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Cancel Request
                          </button>
                        )}
                        {req.status === 'Completed' && !req.hasReview && (
                          <button
                            type="button"
                            onClick={() => setReviewTargetRequest(req)}
                            className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                          >
                            Write Review
                          </button>
                        )}
                        <Link
                          to={`/workers/${req.workerId}`}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                        >
                          Worker Profile
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FAVOURITE WORKERS */}
      {activeSection === 'favorites' && (
        <div>
          {favoriteWorkers.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No favourite workers saved"
              description="Click the heart icon on any worker card to bookmark trusted professionals."
              actionLabel="Search Workers"
              onAction={() => setActiveSection('search')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {favoriteWorkers.map((worker) => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  isFavorite
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MESSAGING */}
      {activeSection === 'messages' && (
        <MessagingPanel initialConversationId={selectedConvId} />
      )}

      {/* RATINGS & REVIEWS */}
      {activeSection === 'reviews' && (
        <div className="space-y-5">
          {myRequests.some((r) => r.status === 'Completed' && !r.hasReview) && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4">
              <p className="text-sm font-bold text-teal-900">
                Completed Jobs Pending Your Review
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {myRequests
                  .filter((r) => r.status === 'Completed' && !r.hasReview)
                  .map((req) => (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => setReviewTargetRequest(req)}
                      className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                    >
                      Rate {req.workerName} ({req.category})
                    </button>
                  ))}
              </div>
            </div>
          )}

          {myReviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="You haven't submitted any reviews yet"
              description="After a service request is marked Completed, you can leave a rating and comment."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {myReviews.map((rev) => {
                const w = workers.find((item) => item.id === rev.workerId);
                return (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-sm font-bold text-navy-900">
                          {w?.name || 'Skilled Worker'}
                        </h3>
                        <p className="text-xs text-teal-700">{w?.profession}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{rev.comment}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      Posted on {formatDate(rev.createdAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* NOTIFICATIONS */}
      {activeSection === 'notifications' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => markAllNotificationsRead('customer')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Mark all as read
            </button>
          </div>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {customerNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`flex cursor-pointer items-start justify-between gap-4 p-4 transition-colors ${
                  n.read ? 'bg-white' : 'bg-teal-50/40'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-navy-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{n.time}</p>
                </div>
                {!n.read && (
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-teal-600" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CUSTOMER PROFILE SETTINGS */}
      {activeSection === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="font-display text-lg font-bold text-navy-900">
            Customer Profile Settings (Demo)
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Phone</label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">State</label>
              <input
                type="text"
                value={profileForm.state}
                onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">District</label>
              <input
                type="text"
                value={profileForm.district}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, district: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">City / Town</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Village</label>
              <input
                type="text"
                value={profileForm.village}
                onChange={(e) => setProfileForm((p) => ({ ...p, village: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Full Address</label>
            <input
              type="text"
              value={profileForm.address}
              onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
          >
            Save Settings (Demo)
          </button>
        </form>
      )}

      {reviewTargetRequest && (
        <ReviewModal
          request={reviewTargetRequest}
          customer={customerRecord}
          onClose={() => setReviewTargetRequest(null)}
        />
      )}
    </DashboardLayout>
  );
}
