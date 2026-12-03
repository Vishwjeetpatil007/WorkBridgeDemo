import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Users,
  Briefcase,
  Award,
  PhoneCall,
  ChevronDown,
  Send,
  Star,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../data/categories';
import { useAppData } from '../../hooks/useApp';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import { SafeImage } from '../../components/common/SafeImage';
import { WorkerCard } from '../../components/common/WorkerCard';
import { formatINR, isValidEmail } from '../../utils/formatters';

const FAQS = [
  {
    q: 'How does WorkBridge connect villages, towns, and cities?',
    a: 'Workers list their exact district, city/town, and village coverage across Maharashtra so households and farms in rural areas and cities can find nearby help without middlemen.',
  },
  {
    q: 'Are worker certificates verified?',
    a: 'Workers can submit ITI, NCVT, PMKVY, or trade credentials. In this Phase 1 frontend prototype, verified badges reflect demo verification states approved inside the simulated Admin Dashboard.',
  },
  {
    q: 'Are there any hidden charges or commissions?',
    a: 'Every worker profile shows a transparent starting visit fee in Indian Rupees (₹). Final material and labour costs are agreed directly between customer and worker.',
  },
  {
    q: 'Is real authentication or payment active right now?',
    a: 'No. Phase 1 showcases the complete responsive frontend with temporary demo accounts and local simulated workflows. Supabase Auth, PostgreSQL, and Storage will be connected in Phase 2.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { workers, favorites, toggleFavorite, showToast } = useAppData();

  const [heroProfession, setHeroProfession] = useState('');
  const [heroLocation, setHeroLocation] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState('');

  const featuredWorkers = workers
    .filter((w) => !w.suspended && w.featured)
    .slice(0, 6);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroProfession) params.set('profession', heroProfession);
    if (heroLocation.trim()) params.set('q', heroLocation.trim());
    navigate(`/workers?${params.toString()}`);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactError('');
    setContactSuccess('');

    if (!contactForm.name.trim()) {
      setContactError('Please enter your name.');
      return;
    }
    if (!isValidEmail(contactForm.email)) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactForm.message.trim().length < 10) {
      setContactError('Please enter a message of at least 10 characters.');
      return;
    }

    setContactSuccess(
      'Thank you! Your inquiry has been recorded in this Phase 1 demo session.'
    );
    showToast('Contact inquiry submitted (demo simulation).', 'success');
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
                <ShieldCheck className="h-4 w-4" />
                Connecting Skills Across Rural &amp; Urban Maharashtra
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                Find Trusted Skilled Workers Near You
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Discover verified electricians, plumbers, carpenters, welders, mechanics,
                and technicians in your village, town, or city—with transparent pricing
                in Indian Rupees (₹).
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 rounded-2xl bg-white p-2.5 shadow-xl sm:flex sm:items-center sm:gap-2"
              >
                <div className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2">
                  <Briefcase className="h-5 w-5 shrink-0 text-teal-600" />
                  <select
                    value={heroProfession}
                    onChange={(e) => setHeroProfession(e.target.value)}
                    aria-label="Select profession"
                    className="w-full bg-transparent text-sm font-medium text-navy-900 focus:outline-none"
                  >
                    <option value="">All Professions</option>
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="my-1.5 h-px bg-slate-200 sm:my-0 sm:h-8 sm:w-px" />

                <div className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2">
                  <MapPin className="h-5 w-5 shrink-0 text-teal-600" />
                  <input
                    type="text"
                    value={heroLocation}
                    onChange={(e) => setHeroLocation(e.target.value)}
                    placeholder="Village, town, district or name..."
                    aria-label="Location or worker search"
                    className="w-full bg-transparent text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-teal-700 sm:mt-0 sm:w-auto"
                >
                  <Search className="h-4 w-4" />
                  Search Workers
                </button>
              </form>

              {/* Trust Stats */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-navy-800 pt-6 sm:max-w-lg">
                <div>
                  <p className="font-display text-2xl font-extrabold text-teal-400">10+</p>
                  <p className="text-xs text-slate-300">Trade Categories</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-teal-400">Rural &amp; Urban</p>
                  <p className="text-xs text-slate-300">Across Maharashtra</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-teal-400">₹300+</p>
                  <p className="text-xs text-slate-300">Starting Visit Fee</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-navy-700 bg-navy-800/80 p-4 shadow-2xl">
                <SafeImage
                  src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80"
                  alt="Indian skilled technician inspecting equipment"
                  variant="photo"
                  className="h-72 w-full rounded-2xl object-cover sm:h-80"
                />
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-navy-900/90 px-4 py-3">
                  <div>
                    <p className="text-xs font-medium text-teal-300">Verified Local Talent</p>
                    <p className="font-display text-sm font-bold text-white">
                      ITI &amp; Skill India Certified Workers
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl bg-teal-600/20 px-3 py-1.5 text-xs font-bold text-teal-300">
                    <Star className="h-3.5 w-3.5 fill-teal-400 text-teal-400" />
                    4.8 Avg
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICE CATEGORIES */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Service Categories
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Skilled Trades for Every Household &amp; Farm Need
            </h2>
          </div>
          <Link
            to="/workers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            View all workers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICE_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/workers?profession=${encodeURIComponent(category.name)}`}
              className="card-hover group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="relative h-28 overflow-hidden bg-navy-900">
                <SafeImage
                  src={category.imageUrl}
                  alt={category.name}
                  variant="photo"
                  className="h-full w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-navy-900 shadow-xs">
                  <CategoryIcon name={category.icon} className="h-5 w-5 text-teal-600" />
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-navy-900">
                    {category.name}
                  </h3>
                  <span className="text-xs font-semibold text-teal-700">
                    From {formatINR(category.startingRate)}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED WORKERS */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Top Rated Professionals
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                Featured Skilled Workers
              </h2>
            </div>
            <Link
              to="/workers"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Explore All Workers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredWorkers.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                isFavorite={favorites.includes(worker.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </div>
      </section>

      {/* HOW WORKBRIDGE WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Simple &amp; Transparent
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            How WorkBridge Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Built for first-time smartphone users and busy families across rural and urban Maharashtra.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Search by Trade & Village/City',
              desc: 'Filter workers by profession, district, city, village, experience, ratings, and certificate verification.',
            },
            {
              step: '02',
              title: 'Check Portfolio & Request Service',
              desc: 'Inspect past work photos, transparent ₹ visit charges, and send a service request with your preferred date and time.',
            },
            {
              step: '03',
              title: 'Coordinate & Rate Quality',
              desc: 'Track request status from Pending to Completed, message directly, and share a rating to help your local community.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 font-display text-sm font-extrabold text-teal-700">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BENEFITS FOR CUSTOMERS & WORKERS */}
      <section className="bg-navy-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-navy-700 bg-navy-800/70 p-7">
              <div className="inline-flex items-center gap-2 rounded-xl bg-teal-500/15 px-3 py-1.5 text-xs font-bold text-teal-300">
                <Users className="h-4 w-4" /> For Customers &amp; Households
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold">
                Reliable Local Help Without Guesswork
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-200">
                {[
                  'Discover skilled workers within your own village, taluka, or city',
                  'View ITI/Skill India certificate verification badges before booking',
                  'Transparent starting visit rates displayed upfront in INR (₹)',
                  'Save favourite workers and track every request status in one dashboard',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/workers"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Find a Worker Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-navy-700 bg-navy-800/70 p-7">
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-teal-300">
                <Award className="h-4 w-4" /> For Skilled Workers &amp; Technicians
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold">
                Dignified Work &amp; Direct Customer Reach
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-200">
                {[
                  'Create a digital work profile showcasing photos of completed projects',
                  'Build customer trust by uploading trade certificates for verification',
                  'Control your availability (Available, Busy, On Leave) at any time',
                  'Accept or manage incoming service requests directly from your dashboard',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-teal-400/50 bg-transparent px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 hover:border-teal-600"
              >
                Register as a Worker <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT US & CTA */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              About WorkBridge
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Bridging Maharashtra&apos;s Skilled Workforce with Everyday Opportunity
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Thousands of talented electricians, welders, fitters, masons, and mechanics in
              Maharashtra&apos;s towns and villages rely purely on word-of-mouth. WorkBridge gives
              every skilled craftsperson a verified digital identity and gives customers
              a fast, dependable way to hire local professionals.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
              >
                Try Demo Dashboards
              </Link>
              <Link
                to="/workers"
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                Browse Directory
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <SafeImage
              src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80"
              alt="Skilled fabrication worker at workshop"
              variant="photo"
              className="h-64 w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* FAQ & CONTACT */}
      <section id="faq" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            {/* FAQ */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Common Questions
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
                Frequently Asked Questions
              </h2>
              <div className="mt-6 space-y-3">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between px-5 py-4 text-left font-display text-sm font-bold text-navy-900"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-teal-700 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-200/80 px-5 py-3.5 text-sm text-slate-600">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CONTACT SECTION */}
            <div id="contact">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Get in Touch
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
                Contact WorkBridge Support
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                <PhoneCall className="h-4 w-4 text-teal-600" />
                Helpline (Demo): +91 1800-000-2026 • support@workbridge.demo
              </p>

              <form
                onSubmit={handleContactSubmit}
                className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                {contactError && (
                  <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 border border-rose-200">
                    {contactError}
                  </p>
                )}
                {contactSuccess && (
                  <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200">
                    {contactSuccess}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g., Priya Kulkarni"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="e.g., priya@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((p) => ({ ...p, message: e.target.value }))
                    }
                    placeholder="Ask about worker onboarding, district coverage, or feedback..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  <Send className="h-4 w-4" />
                  Send Message (Demo)
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
