import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Wrench,
  BadgeCheck,
  AlertTriangle,
  ClipboardList,
  UserX,
  Settings,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { REQUEST_STATUSES } from '../../data/requestsAndActivity';
import { useAppData, useAuth } from '../../hooks/useApp';
import { adminService } from '../../services/adminService';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DemoNoticeBanner } from '../../components/common/DemoNoticeBanner';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, formatINR } from '../../utils/formatters';

export function AdminDashboardPage() {
  const { currentUser, updateCurrentUser } = useAuth();
  const {
    customers,
    workers,
    requests,
    certificates,
    complaints,
    notifications,
    reviewCertificate,
    toggleUserSuspension,
    updateComplaintStatus,
    resetDemoData,
    showToast,
  } = useAppData();

  const [activeSection, setActiveSection] = useState('overview');
  const [customerSearch, setCustomerSearch] = useState('');
  const [workerSearch, setWorkerSearch] = useState('');
  const [requestStatusFilter, setRequestStatusFilter] = useState('All');
  const [certNoteMap, setCertNoteMap] = useState({});
  const [complaintNoteMap, setComplaintNoteMap] = useState({});

  const [adminForm, setAdminForm] = useState({
    name: currentUser?.name || 'Vikramaditya Nair',
    designation: currentUser?.designation || 'Platform Operations Lead',
    phone: currentUser?.phone || '+91 99000 11223',
    email: currentUser?.email || 'admin@workbridge.demo',
  });

  const stats = useMemo(
    () => adminService.computeStats({ customers, workers, requests, certificates }),
    [customers, workers, requests, certificates]
  );

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name} ${c.email} ${c.city} ${c.state}`.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const filteredWorkers = useMemo(() => {
    const q = workerSearch.trim().toLowerCase();
    if (!q) return workers;
    return workers.filter((w) =>
      `${w.name} ${w.profession} ${w.city} ${w.state}`.toLowerCase().includes(q)
    );
  }, [workers, workerSearch]);

  const filteredRequests = useMemo(() => {
    if (requestStatusFilter === 'All') return requests;
    return requests.filter((r) => r.status === requestStatusFilter);
  }, [requests, requestStatusFilter]);

  const adminUnread = notifications.filter((n) => n.role === 'admin' && !n.read).length;

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'customers', label: 'Customer Management', icon: Users },
    { id: 'workers', label: 'Worker Management', icon: Wrench },
    {
      id: 'certificates',
      label: 'Certificate Verification',
      icon: BadgeCheck,
      badge: stats.pendingVerifications,
    },
    {
      id: 'complaints',
      label: 'Complaint Management',
      icon: AlertTriangle,
      badge: complaints.filter((c) => c.status !== 'Resolved').length,
    },
    { id: 'requests', label: 'Service Request Monitoring', icon: ClipboardList },
    {
      id: 'suspensions',
      label: 'User Suspension Mgmt',
      icon: UserX,
      badge:
        customers.filter((c) => c.suspended).length +
        workers.filter((w) => w.suspended).length,
    },
    { id: 'settings', label: 'Admin Profile Settings', icon: Settings },
  ];

  const handleSaveAdminSettings = (e) => {
    e.preventDefault();
    updateCurrentUser(adminForm);
    showToast('Admin demo profile updated locally.', 'success');
  };

  return (
    <DashboardLayout
      roleLabel="Admin Console"
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      unreadNotifications={adminUnread}
    >
      <div className="mb-6">
        <DemoNoticeBanner message="All Admin actions (approving/rejecting certificates, managing complaints, and suspending users) are frontend simulations only until backend RLS & Edge Functions are implemented." />
      </div>

      {/* OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Total Customers</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {stats.totalCustomers}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Total Workers</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {stats.totalWorkers}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Verified Workers</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-teal-700">
                {stats.verifiedWorkers}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Pending Certs</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-amber-600">
                {stats.pendingVerifications}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Service Requests</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {stats.totalRequests}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Pending Certificate Reviews
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('certificates')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Review Queue
                </button>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {certificates
                  .filter((c) => c.status === 'Pending')
                  .map((c) => (
                    <div key={c.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          {c.workerName} ({c.profession})
                        </p>
                        <p className="text-xs text-slate-500">{c.title}</p>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                  ))}
                {stats.pendingVerifications === 0 && (
                  <p className="py-4 text-xs text-slate-500">
                    All pending certificates have been reviewed in this demo session.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Recent Platform Complaints
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('complaints')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Open Complaints
                </button>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {complaints.slice(0, 3).map((cmp) => (
                  <div key={cmp.id} className="flex items-center justify-between gap-2 py-3">
                    <div>
                      <p className="text-sm font-bold text-navy-900">{cmp.subject}</p>
                      <p className="text-xs text-slate-500">
                        Against: {cmp.againstUser}
                      </p>
                    </div>
                    <StatusBadge status={cmp.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER MANAGEMENT */}
      {activeSection === 'customers' && (
        <div className="space-y-4">
          <input
            type="text"
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder="Search customers by name, email, city, or state..."
            className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Simulated Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {c.village ? `${c.village}, ` : ''}
                      {c.city}, {c.state}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatDate(c.joinedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.suspended ? 'Suspended' : 'Active'} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleUserSuspension('customer', c.id)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                          c.suspended
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {c.suspended ? 'Restore (Demo)' : 'Suspend (Demo)'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WORKER MANAGEMENT */}
      {activeSection === 'workers' && (
        <div className="space-y-4">
          <input
            type="text"
            value={workerSearch}
            onChange={(e) => setWorkerSearch(e.target.value)}
            placeholder="Search workers by name, trade, city, or state..."
            className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Worker</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Certificate</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3 text-right">Simulated Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredWorkers.map((w) => (
                  <tr key={w.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy-900">{w.name}</p>
                      <p className="text-xs text-teal-700 font-medium">
                        {w.profession} • {w.rating}★ ({w.completedJobs} jobs)
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {w.city}, {w.district}, {w.state}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={w.certificateStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={w.suspended ? 'Suspended' : 'Active'} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleUserSuspension('worker', w.id)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                          w.suspended
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {w.suspended ? 'Restore (Demo)' : 'Suspend (Demo)'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CERTIFICATE VERIFICATION */}
      {activeSection === 'certificates' && (
        <div className="space-y-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={cert.status} />
                    <span className="text-xs font-bold text-slate-400">
                      {cert.registrationNo || 'No Reg No.'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-navy-900">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Worker: <span className="font-bold">{cert.workerName}</span> ({cert.profession})
                    • Issuer: {cert.issuer} • Submitted: {formatDate(cert.submittedAt)}
                  </p>
                  {cert.reviewerNote && (
                    <p className="text-xs text-slate-500">
                      Last note: {cert.reviewerNote}
                    </p>
                  )}
                  {cert.previewUrl && (
                    <img
                      src={cert.previewUrl}
                      alt={cert.title}
                      className="mt-2 max-h-36 rounded-xl border border-slate-200 object-contain"
                    />
                  )}
                </div>

                <div className="flex flex-col gap-2 lg:w-72">
                  <input
                    type="text"
                    value={certNoteMap[cert.id] ?? ''}
                    onChange={(e) =>
                      setCertNoteMap((p) => ({ ...p, [cert.id]: e.target.value }))
                    }
                    placeholder="Optional verification note..."
                    className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        reviewCertificate(
                          cert.id,
                          'Verified',
                          certNoteMap[cert.id] || 'Approved in frontend demo.'
                        )
                      }
                      className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve (Sim)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reviewCertificate(
                          cert.id,
                          'Rejected',
                          certNoteMap[cert.id] || 'Rejected in frontend demo.'
                        )
                      }
                      className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject (Sim)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COMPLAINT MANAGEMENT */}
      {activeSection === 'complaints' && (
        <div className="space-y-4">
          {complaints.map((cmp) => (
            <div
              key={cmp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">{cmp.id}</span>
                    <StatusBadge status={cmp.status} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      Severity: {cmp.severity}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-navy-900">
                    {cmp.subject}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{cmp.description}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Reported by: {cmp.reportedBy} • Against: {cmp.againstUser} •{' '}
                    {formatDate(cmp.createdAt)}
                  </p>
                  {cmp.resolutionNote && (
                    <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 border border-slate-200">
                      <span className="font-bold">Resolution Note:</span> {cmp.resolutionNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 lg:w-72">
                  <input
                    type="text"
                    value={complaintNoteMap[cmp.id] ?? ''}
                    onChange={(e) =>
                      setComplaintNoteMap((p) => ({ ...p, [cmp.id]: e.target.value }))
                    }
                    placeholder="Add resolution note..."
                    className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateComplaintStatus(
                          cmp.id,
                          'Under Review',
                          complaintNoteMap[cmp.id]
                        )
                      }
                      className="flex-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                    >
                      Mark Review
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateComplaintStatus(
                          cmp.id,
                          'Resolved',
                          complaintNoteMap[cmp.id] || 'Resolved in demo console.'
                        )
                      }
                      className="flex-1 rounded-xl bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700"
                    >
                      Resolve (Sim)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SERVICE REQUEST MONITORING */}
      {activeSection === 'requests' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', ...REQUEST_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setRequestStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  requestStatusFilter === st
                    ? 'bg-navy-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredRequests.length === 0 ? (
            <EmptyState title="No requests in this status" />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ID &amp; Trade</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Worker</th>
                    <th className="px-4 py-3">Schedule</th>
                    <th className="px-4 py-3">Visit Fee</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRequests.map((req) => (
                    <tr key={req.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-navy-900">{req.id}</p>
                        <p className="text-xs text-teal-700">{req.category}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {req.customerName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {req.workerName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(req.preferredDate)} • {req.preferredTime}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-navy-900">
                        {formatINR(req.estimatedAmountINR)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* USER SUSPENSION MANAGEMENT */}
      {activeSection === 'suspensions' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Simulated suspension control hides suspended workers from public search and flags
            accounts in this frontend demo.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              ...workers.map((w) => ({
                id: w.id,
                name: w.name,
                roleLabel: `Worker • ${w.profession}`,
                type: 'worker',
                location: `${w.city}, ${w.state}`,
                suspended: w.suspended,
              })),
              ...customers.map((c) => ({
                id: c.id,
                name: c.name,
                roleLabel: 'Customer',
                type: 'customer',
                location: `${c.city}, ${c.state}`,
                suspended: c.suspended,
              })),
            ].map((account) => (
              <div
                key={`${account.type}-${account.id}`}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display text-sm font-bold text-navy-900">
                      {account.name}
                    </p>
                    <StatusBadge
                      status={account.suspended ? 'Suspended' : 'Active'}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {account.roleLabel} • {account.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleUserSuspension(account.type, account.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    account.suspended
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  {account.suspended ? 'Reactivate' : 'Suspend'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADMIN PROFILE SETTINGS */}
      {activeSection === 'settings' && (
        <div className="max-w-xl space-y-6">
          <form
            onSubmit={handleSaveAdminSettings}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <h2 className="font-display text-lg font-bold text-navy-900">
              Admin Profile Settings (Demo)
            </h2>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Name</label>
              <input
                type="text"
                value={adminForm.name}
                onChange={(e) => setAdminForm((p) => ({ ...p, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Designation
              </label>
              <input
                type="text"
                value={adminForm.designation}
                onChange={(e) =>
                  setAdminForm((p) => ({ ...p, designation: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Phone</label>
              <input
                type="text"
                value={adminForm.phone}
                onChange={(e) => setAdminForm((p) => ({ ...p, phone: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
            >
              Save Admin Settings (Demo)
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="font-display text-sm font-bold text-navy-900">
              Reset Frontend Demo Store
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Restore all workers, requests, certificates, complaints, and messages back to
              initial demo values.
            </p>
            <button
              type="button"
              onClick={resetDemoData}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-navy-50 px-4 py-2 text-xs font-bold text-navy-800 hover:bg-navy-100"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All Demo Data
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
