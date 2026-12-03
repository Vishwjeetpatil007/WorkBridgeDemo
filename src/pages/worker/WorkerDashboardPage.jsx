import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  UserCog,
  Image as ImageIcon,
  Award,
  Clock,
  ClipboardCheck,
  MessageSquare,
  Star,
  Bell,
  Settings,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  XCircle,
  Play,
} from 'lucide-react';
import { CATEGORY_NAMES } from '../../data/categories';
import { INDIA_LOCATIONS } from '../../data/locations';
import { useAppData, useAuth } from '../../hooks/useApp';
import { messagingService } from '../../services/messagingService';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SafeImage } from '../../components/common/SafeImage';
import { MessagingPanel } from '../../components/common/MessagingPanel';
import { DemoNoticeBanner } from '../../components/common/DemoNoticeBanner';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, formatINR } from '../../utils/formatters';

export function WorkerDashboardPage() {
  const { currentUser, updateCurrentUser } = useAuth();
  const {
    workers,
    requests,
    reviews,
    certificates,
    conversations,
    notifications,
    isLiveSupabaseMode,
    uploadFile,
    updateWorkerProfile,
    addPortfolioItem,
    deletePortfolioItem,
    submitWorkerCertificate,
    updateRequestStatus,
    markNotificationRead,
    markAllNotificationsRead,
    showToast,
  } = useAppData();

  const workerId = currentUser?.workerId || currentUser?.id;
  const worker = workers.find((w) => w.id === workerId) || workers[0];

  const [activeSection, setActiveSection] = useState('overview');

  // Profile editor state
  const [profileForm, setProfileForm] = useState({
    name: worker?.name || '',
    profession: worker?.profession || 'Electrician',
    experienceYears: worker?.experienceYears || 1,
    visitChargeINR: worker?.visitChargeINR || 350,
    hourlyRateINR: worker?.hourlyRateINR || 250,
    state: worker?.state || 'Maharashtra',
    district: worker?.district || 'Pune',
    city: worker?.city || 'Baramati',
    village: worker?.village || '',
    bio: worker?.bio || '',
    avatarUrl: worker?.avatarUrl || '',
    skills: worker?.skills || [],
  });
  const [newSkill, setNewSkill] = useState('');

  // Portfolio local upload state
  const [portForm, setPortForm] = useState({
    title: '',
    caption: '',
    imageUrl: '',
    fileName: '',
  });

  // Certificate upload / preview state
  const existingCert = certificates.find((c) => c.workerId === worker?.id);
  const [certForm, setCertForm] = useState({
    title: existingCert?.title || worker?.certificateTitle || '',
    issuer: existingCert?.issuer || 'NCVT / ITI Skill India',
    registrationNo: existingCert?.registrationNo || '',
    previewUrl: existingCert?.previewUrl || '',
    storagePath: existingCert?.storagePath || '',
    fileName: '',
  });

  // Availability & settings state
  const [availability, setAvailability] = useState(worker?.availability || 'Available');
  const [workingHours, setWorkingHours] = useState(
    worker?.workingHours || '8:00 AM – 7:00 PM'
  );
  const [contactForm, setContactForm] = useState({
    phone: worker?.phone || '',
    email: worker?.email || '',
    languages: (worker?.languages || ['Hindi']).join(', '),
  });
  const [syncedWorkerId, setSyncedWorkerId] = useState(worker?.id || null);

  if (worker?.id && worker.id !== syncedWorkerId) {
    setSyncedWorkerId(worker.id);
    setProfileForm({
      name: worker.name || '',
      profession: worker.profession || 'Electrician',
      experienceYears: worker.experienceYears || 1,
      visitChargeINR: worker.visitChargeINR || 350,
      hourlyRateINR: worker.hourlyRateINR || 250,
      state: worker.state || 'Maharashtra',
      district: worker.district || 'Pune',
      city: worker.city || 'Baramati',
      village: worker.village || '',
      bio: worker.bio || '',
      avatarUrl: worker.avatarUrl || '',
      skills: worker.skills || [],
    });
    setAvailability(worker.availability || 'Available');
    setWorkingHours(worker.workingHours || '8:00 AM – 7:00 PM');
    setContactForm({
      phone: worker.phone || '',
      email: worker.email || '',
      languages: (worker.languages || ['Marathi', 'Hindi']).join(', '),
    });
  }

  const incomingRequests = useMemo(
    () => requests.filter((r) => r.workerId === worker?.id),
    [requests, worker?.id]
  );

  const workerReviews = useMemo(
    () => reviews.filter((r) => r.workerId === worker?.id),
    [reviews, worker?.id]
  );

  const workerNotifications = notifications.filter((n) => n.role === 'worker');
  const unreadNotifCount = workerNotifications.filter((n) => !n.read).length;

  const workerConversations = messagingService.getConversationsForUser(
    conversations,
    currentUser
  );
  const unreadMsgCount = workerConversations.reduce(
    (sum, c) => sum + (c.unreadByWorker || 0),
    0
  );

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Edit Profile & Skills', icon: UserCog },
    { id: 'portfolio', label: 'Portfolio Uploads', icon: ImageIcon },
    { id: 'certificate', label: 'Certificate & Status', icon: Award },
    { id: 'availability', label: 'Availability', icon: Clock },
    {
      id: 'requests',
      label: 'Incoming Requests',
      icon: ClipboardCheck,
      badge: incomingRequests.filter((r) => r.status === 'Pending').length,
    },
    { id: 'messages', label: 'Customer Messages', icon: MessageSquare, badge: unreadMsgCount },
    { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount },
    { id: 'settings', label: 'Profile Settings', icon: Settings },
  ];

  // Uploads to Supabase Storage in live mode; falls back to local preview in demo mode
  const handleMediaSelect = async (file, bucket, onLoaded) => {
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const isPdf = bucket === 'certificates' && file.type === 'application/pdf';
    if (!isImage && !isPdf) {
      showToast('Please select a valid image file (PNG, JPG, WebP).', 'error');
      return;
    }

    if (isLiveSupabaseMode) {
      try {
        const uploaded = await uploadFile(bucket, file);
        if (uploaded) {
          onLoaded(uploaded.url, file.name, uploaded.path);
          showToast('File uploaded to Supabase Storage!', 'success');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Upload failed.', 'error');
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = () => onLoaded(String(reader.result || ''), file.name, '');
    reader.readAsDataURL(file);
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (profileForm.skills.includes(trimmed)) {
      setNewSkill('');
      return;
    }
    setProfileForm((p) => ({ ...p, skills: [...p.skills, trimmed] }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skill) => {
    setProfileForm((p) => ({
      ...p,
      skills: p.skills.filter((s) => s !== skill),
    }));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateWorkerProfile(worker.id, {
      ...profileForm,
      experienceYears: Number(profileForm.experienceYears),
      visitChargeINR: Number(profileForm.visitChargeINR),
      hourlyRateINR: Number(profileForm.hourlyRateINR),
    });
    updateCurrentUser({
      name: profileForm.name,
      avatarUrl: profileForm.avatarUrl,
    });
  };

  const handleAddPortfolio = async (e) => {
    e.preventDefault();
    if (!portForm.title.trim()) {
      showToast('Please enter a project title for your portfolio item.', 'error');
      return;
    }
    const saved = await addPortfolioItem(worker.id, {
      title: portForm.title.trim(),
      caption: portForm.caption.trim() || 'Completed local project.',
      imageUrl: portForm.imageUrl,
    });
    if (saved) {
      setPortForm({ title: '', caption: '', imageUrl: '', fileName: '' });
    }
  };

  const handleDeletePortfolio = async (itemId) => {
    await deletePortfolioItem(worker.id, itemId);
  };

  const handleSubmitCertificate = (e) => {
    e.preventDefault();
    if (!certForm.title.trim() || !certForm.issuer.trim()) {
      showToast('Please provide certificate title and issuing authority.', 'error');
      return;
    }
    submitWorkerCertificate(worker, certForm);
  };

  const handleSaveAvailability = (e) => {
    e.preventDefault();
    updateWorkerProfile(worker.id, { availability, workingHours });
  };

  const handleSaveContactSettings = (e) => {
    e.preventDefault();
    updateWorkerProfile(worker.id, {
      phone: contactForm.phone,
      email: contactForm.email,
      languages: contactForm.languages
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
    });
  };

  return (
    <DashboardLayout
      roleLabel="Skilled Worker Dashboard"
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      unreadNotifications={unreadNotifCount}
    >
      {/* OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <DemoNoticeBanner message="Worker Dashboard runs in Phase 1 frontend mode. Local image previews and request actions stay inside your browser session until Supabase is connected." />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Incoming Pending</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {incomingRequests.filter((r) => r.status === 'Pending').length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Total requests: {incomingRequests.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Completed Jobs</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                {worker.completedJobs}
              </p>
              <p className="mt-1 text-xs text-teal-700 font-medium">
                {worker.experienceYears} yrs experience
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Average Rating</p>
              <p className="mt-2 flex items-center gap-1.5 font-display text-3xl font-extrabold text-navy-900">
                {worker.rating}
                <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Based on {worker.reviewCount} reviews
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Certificate Status</p>
              <div className="mt-2.5">
                <StatusBadge status={worker.certificateStatus} />
              </div>
              <p className="mt-2 text-xs text-slate-500 line-clamp-1">
                {worker.certificateTitle || 'Submit credential for badge'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Latest Service Requests
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('requests')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Manage all
                </button>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {incomingRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-navy-900">
                        {req.customerName} • {req.location}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {req.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-navy-800">
                        {formatINR(req.estimatedAmountINR)}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="font-display text-base font-bold text-navy-900">
                Quick Availability Toggle
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Let nearby customers know when you can accept jobs.
              </p>
              <div className="mt-4 space-y-2">
                {['Available', 'Busy', 'On Leave'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setAvailability(status);
                      updateWorkerProfile(worker.id, { availability: status });
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors ${
                      worker.availability === status
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{status}</span>
                    {worker.availability === status && (
                      <CheckCircle2 className="h-4 w-4 text-teal-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE CREATION & EDITING */}
      {activeSection === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <SafeImage
              src={profileForm.avatarUrl}
              name={profileForm.name}
              alt={profileForm.name}
              className="h-20 w-20 rounded-full object-cover ring-2 ring-teal-500/30"
            />
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">
                Profile Photograph (Local Preview Only)
              </h2>
              <p className="text-xs text-slate-500">
                Select an image to preview locally. No file is uploaded to a remote server in Phase 1.
              </p>
              <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-navy-200 bg-navy-50 px-3.5 py-2 text-xs font-bold text-navy-800 hover:bg-navy-100">
                <Upload className="h-4 w-4" />
                Choose Photo Preview
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleMediaSelect(e.target.files?.[0], 'avatars', (url) =>
                      setProfileForm((p) => ({ ...p, avatarUrl: url }))
                    )
                  }
                />
              </label>
            </div>
          </div>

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
              <label className="block text-xs font-semibold text-navy-900">Profession</label>
              <select
                value={profileForm.profession}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, profession: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                {CATEGORY_NAMES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Work Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={profileForm.experienceYears}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, experienceYears: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Visit Fee (₹)
                </label>
                <input
                  type="number"
                  min="100"
                  value={profileForm.visitChargeINR}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, visitChargeINR: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Hourly Rate (₹)
                </label>
                <input
                  type="number"
                  min="100"
                  value={profileForm.hourlyRateINR}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, hourlyRateINR: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900">State</label>
              <select
                value={profileForm.state}
                onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {INDIA_LOCATIONS.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">District</label>
              <input
                type="text"
                value={profileForm.district}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, district: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">City / Town</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Village</label>
              <input
                type="text"
                value={profileForm.village}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, village: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-xs font-semibold text-navy-900">Skills</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {profileForm.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800 border border-navy-100"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill (e.g., Solar Inverter Setup)"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1 rounded-xl bg-navy-800 px-4 py-2 text-xs font-bold text-white hover:bg-navy-900"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">About / Bio</label>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
          >
            Save Profile Changes{isLiveSupabaseMode ? '' : ' (Demo)'}
          </button>
        </form>
      )}

      {/* PORTFOLIO PHOTOGRAPH UPLOADS */}
      {activeSection === 'portfolio' && (
        <div className="space-y-6">
          <DemoNoticeBanner message="Portfolio images generate local browser previews only. Files are NOT uploaded to a server until Supabase Storage is integrated." />

          <form
            onSubmit={handleAddPortfolio}
            className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <h2 className="font-display text-base font-bold text-navy-900">
              Add Work Portfolio Item (Local Preview)
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Project Title *
                </label>
                <input
                  type="text"
                  value={portForm.title}
                  onChange={(e) => setPortForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Farm Borewell Panel Setup"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Short Caption
                </label>
                <input
                  type="text"
                  value={portForm.caption}
                  onChange={(e) =>
                    setPortForm((p) => ({ ...p, caption: e.target.value }))
                  }
                  placeholder="e.g., Completed in Baramati"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-navy-200 bg-navy-50 px-4 py-2 text-xs font-bold text-navy-800 hover:bg-navy-100">
                <Upload className="h-4 w-4" />
                Select Project Photo (Local Preview)
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleMediaSelect(
                      e.target.files?.[0],
                      'portfolios',
                      (url, fileName) =>
                        setPortForm((p) => ({ ...p, imageUrl: url, fileName }))
                    )
                  }
                />
              </label>
              {portForm.fileName && (
                <span className="text-xs font-medium text-teal-700">
                  Preview ready: {portForm.fileName}
                </span>
              )}
            </div>

            {portForm.imageUrl && (
              <img
                src={portForm.imageUrl}
                alt="Portfolio preview"
                className="h-36 w-56 rounded-xl border border-slate-200 object-cover"
              />
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Add to Portfolio Gallery
            </button>
          </form>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(worker.portfolio || []).map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  variant="photo"
                  className="h-44 w-full object-cover"
                />
                <div className="flex items-start justify-between gap-2 p-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">{item.caption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePortfolio(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CERTIFICATE UPLOADS & VERIFICATION STATUS */}
      {activeSection === 'certificate' && (
        <div className="max-w-3xl space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-navy-900">
                  Current Certificate Verification Status
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Verified workers earn a trusted badge on search cards and public profiles.
                </p>
              </div>
              <StatusBadge status={worker.certificateStatus} />
            </div>

            {existingCert?.reviewerNote && (
              <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-700 border border-slate-200">
                <span className="font-bold">Reviewer Note:</span> {existingCert.reviewerNote}
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmitCertificate}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <DemoNoticeBanner
              compact
              message="Selecting a certificate file creates a local browser preview only. No document is uploaded to a server."
            />

            <h3 className="font-display text-base font-bold text-navy-900">
              Submit / Update Trade Certificate (Local Preview)
            </h3>

            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Certificate Name *
              </label>
              <input
                type="text"
                value={certForm.title}
                onChange={(e) => setCertForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., NCVT ITI Electrician Trade Certificate"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Issuing Institute / Authority *
                </label>
                <input
                  type="text"
                  value={certForm.issuer}
                  onChange={(e) => setCertForm((p) => ({ ...p, issuer: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Certificate / Roll Number
                </label>
                <input
                  type="text"
                  value={certForm.registrationNo}
                  onChange={(e) =>
                    setCertForm((p) => ({ ...p, registrationNo: e.target.value }))
                  }
                  placeholder="e.g., MH-ITI-2020-5512"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-navy-200 bg-navy-50 px-4 py-2 text-xs font-bold text-navy-800 hover:bg-navy-100">
                <Upload className="h-4 w-4" />
                Choose Certificate Image (Local Preview Only)
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleMediaSelect(
                      e.target.files?.[0],
                      'certificates',
                      (url, fileName, storagePath) =>
                        setCertForm((p) => ({
                          ...p,
                          previewUrl: url,
                          fileName,
                          storagePath,
                        }))
                    )
                  }
                />
              </label>
              {certForm.fileName && (
                <p className="mt-1.5 text-xs font-medium text-teal-700">
                  Local preview attached: {certForm.fileName}
                </p>
              )}
              {certForm.previewUrl && (
                <img
                  src={certForm.previewUrl}
                  alt="Certificate preview"
                  className="mt-3 max-h-48 rounded-xl border border-slate-200 object-contain"
                />
              )}
            </div>

            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
            >
              Submit for Simulated Admin Verification
            </button>
          </form>
        </div>
      )}

      {/* AVAILABILITY MANAGEMENT */}
      {activeSection === 'availability' && (
        <form
          onSubmit={handleSaveAvailability}
          className="max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="font-display text-lg font-bold text-navy-900">
            Availability &amp; Working Hours
          </h2>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Current Work Status
            </label>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {['Available', 'Busy', 'On Leave'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setAvailability(status)}
                  className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition-colors ${
                    availability === status
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Preferred Working Hours
            </label>
            <input
              type="text"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
          >
            Update Availability
          </button>
        </form>
      )}

      {/* INCOMING SERVICE REQUESTS */}
      {activeSection === 'requests' && (
        <div className="space-y-4">
          {incomingRequests.length === 0 ? (
            <EmptyState
              title="No incoming service requests yet"
              description="Customer bookings will appear here once submitted."
            />
          ) : (
            incomingRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">{req.id}</span>
                      <StatusBadge status={req.status} />
                      <span className="text-xs font-semibold text-navy-700">
                        {formatINR(req.estimatedAmountINR)} visit fee
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-navy-900">
                      {req.customerName} • {req.customerPhone}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{req.description}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Scheduled: {formatDate(req.preferredDate)} at {req.preferredTime} •{' '}
                      {req.address || req.location}
                    </p>
                    {req.notes && (
                      <p className="mt-1 text-xs italic text-slate-500">
                        Note: {req.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {req.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Accepted')}
                          className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Rejected')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                    {req.status === 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'In Progress')}
                        className="inline-flex items-center gap-1 rounded-xl bg-navy-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-900"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Start Work
                      </button>
                    )}
                    {(req.status === 'Accepted' || req.status === 'In Progress') && (
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'Completed')}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CUSTOMER MESSAGING */}
      {activeSection === 'messages' && <MessagingPanel />}

      {/* RATINGS & REVIEWS */}
      {activeSection === 'reviews' && (
        <div className="space-y-4">
          {workerReviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No customer reviews yet"
              description="Reviews submitted by customers after completed jobs will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {workerReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-navy-900">
                      {rev.customerName}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600">{rev.comment}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {formatDate(rev.createdAt)}
                  </p>
                </div>
              ))}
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
              onClick={() => markAllNotificationsRead('worker')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Mark all as read
            </button>
          </div>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {workerNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`flex cursor-pointer items-start justify-between gap-4 p-4 ${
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

      {/* ACCOUNT SETTINGS */}
      {activeSection === 'settings' && (
        <form
          onSubmit={handleSaveContactSettings}
          className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="font-display text-lg font-bold text-navy-900">
            Worker Contact &amp; Account Settings (Demo)
          </h2>
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Contact Phone
            </label>
            <input
              type="text"
              value={contactForm.phone}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, phone: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">Email</label>
            <input
              type="email"
              value={contactForm.email}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, email: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Spoken Languages (comma separated)
            </label>
            <input
              type="text"
              value={contactForm.languages}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, languages: e.target.value }))
              }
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
    </DashboardLayout>
  );
}
