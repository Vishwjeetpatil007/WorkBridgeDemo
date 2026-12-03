import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '../common/Logo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light showTagline />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Empowering skilled workers across Maharashtra&apos;s villages, towns, and cities
              while helping households and businesses hire trusted local professionals.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/workers" className="hover:text-teal-400 transition-colors">
                  Find Skilled Workers
                </Link>
              </li>
              <li>
                <a href="/#categories" className="hover:text-teal-400 transition-colors">
                  Service Categories
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-teal-400 transition-colors">
                  How WorkBridge Works
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-teal-400 transition-colors">
                  Frequently Asked Questions
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Access &amp; Demo Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="hover:text-teal-400 transition-colors">
                  Customer &amp; Worker Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">
                  Register as Worker / Customer
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-teal-400 transition-colors">
                  Forgot Password
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-teal-400 transition-colors">
                  Admin Login (No Public Signup)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Contact (Demo)
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>Sector 4, Civic Hub, Pune, Maharashtra 411001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                <span>+91 1800-000-2026 (Toll-Free Demo)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <span>support@workbridge.demo</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {CURRENT_YEAR} WorkBridge. Phase 1 Frontend Prototype.</p>
          <p>Demo data &amp; temporary local authentication only — Supabase backend integration in Phase 2.</p>
        </div>
      </div>
    </footer>
  );
}
