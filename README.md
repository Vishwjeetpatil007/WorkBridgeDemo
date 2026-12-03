# WorkBridge — Connecting Skills, Creating Opportunities

**WorkBridge** is a modern, responsive web application that connects skilled workers across Indian villages, towns, and cities with customers seeking reliable local professionals.

> **Current Phase:** Phase 1 — Complete Frontend Development (with centralized temporary demo data and simulated authentication/actions). Supabase backend integration (Auth, PostgreSQL, Storage, Realtime) will be implemented in Phase 2.

---

## Technology Stack

- **React.js** (JavaScript + JSX)
- **Vite** (Development server & production bundler)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM** (Client-side routing & role-based route guards)
- **Lucide React** (Accessible icons)
- **Future Backend (Phase 2):** Supabase Auth, PostgreSQL, Storage, and Realtime

---

## Folder Structure

```text
WorkBridgeDemo/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/          # Logo, SafeImage, WorkerCard, StatusBadge, MessagingPanel, etc.
│   │   ├── customer/        # Customer-specific modals (ReviewModal)
│   │   └── layout/          # PublicNavbar, Footer, PublicLayout, DashboardLayout
│   ├── context/             # AppDataContext & AuthContext (Phase 1 local demo state)
│   ├── data/                # Centralized demo data (categories, locations, workers, users, activity)
│   ├── hooks/               # useAuth, useAppData
│   ├── pages/
│   │   ├── admin/           # AdminDashboardPage
│   │   ├── auth/            # LoginPage, RegisterPage, ForgotPasswordPage, AdminLoginPage
│   │   ├── customer/        # CustomerDashboardPage
│   │   ├── public/          # HomePage, FindWorkersPage, WorkerProfilePage, ServiceRequestPage, NotFoundPage
│   │   └── worker/          # WorkerDashboardPage
│   ├── services/            # Service abstraction layer prepared for Supabase replacement
│   ├── utils/               # INR currency, date/timestamp, initials & form validators
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Available Pages

- `/` — Public Homepage (Hero search, 10 service categories, featured workers, how it works, benefits, about, FAQ, contact form)
- `/workers` — Find Workers directory with multi-filter search (name, profession, state, district, city, village, experience, rating, availability, certificate verification)
- `/workers/:workerId` — Worker Public Profile (bio, skills, portfolio gallery, reviews, verified badge, INR pricing, request & message actions)
- `/request-service/:workerId` — Interactive Service Request Form
- `/login` — Customer & Worker Login (with password visibility toggle & Quick Demo Access)
- `/register` — Customer or Worker Registration (no public admin sign-up)
- `/forgot-password` — Simulated Password Recovery
- `/admin/login` — Separate Admin Login
- `/customer/dashboard` — Customer Dashboard
- `/worker/dashboard` — Worker Dashboard
- `/admin/dashboard` — Admin Dashboard

---

## Demo Access Instructions

> **Notice:** Phase 1 uses temporary local demo authentication only. Do not treat demo accounts as production security.

1. Visit `/login` and click **Demo Customer** (`Ananya Deshmukh` — `ananya.customer@workbridge.demo`) or **Demo Worker** (`Rajesh Sharma` — `rajesh.sharma@workbridge.demo`), or enter any demo email with a 4+ character password.
2. Visit `/admin/login` and click **Instant Demo Admin Access** (`Vikramaditya Nair` — `admin@workbridge.demo`).
3. You can also register a new Customer or Worker account at `/register`—new accounts immediately appear in the demo session and directory.

---

## How to Run Locally

```bash
npm install
npm run dev
```

To create a production bundle:

```bash
npm run build
```

---

## Features Currently Implemented (Phase 1 Frontend)

- Responsive Navy Blue, White, and Teal UI across desktop, tablet, and mobile
- 10 service categories (`Electrician`, `Plumber`, `Carpenter`, `Welder`, `Fitter`, `Painter`, `Mechanic`, `Mason`, `AC Technician`, `Other`)
- Indian Rupee (`₹`) pricing and cascading Indian state/district/city/village filtering
- Image fallback UI (`SafeImage`) when external photographs fail to load
- Interactive Service Request creation and full status workflow (`Pending`, `Accepted`, `In Progress`, `Completed`, `Rejected`, `Cancelled`)
- Favourite worker bookmarking and Customer ratings/reviews
- Local browser previews (`FileReader`) for worker profile photos, portfolio uploads, and certificate submissions
- Local demo messaging interface with timestamps and unread indicators
- Simulated Admin dashboard for approving/rejecting certificates, handling complaints, monitoring requests, and suspending/restoring users

---

## Features Requiring Future Supabase Integration (Phase 2)

- `src/services/authService.js` & `src/context/AuthContext.jsx` → Replace demo login/register/reset with **Supabase Auth** and PostgreSQL `profiles`
- `src/context/AppDataContext.jsx` & `src/services/workerService.js`, `requestService.js`, `adminService.js` → Replace local state/`localStorage` with **Supabase PostgreSQL** tables + Row-Level Security (RLS)
- Worker profile photo, portfolio, and certificate uploads in `WorkerDashboardPage.jsx` → Upload files to **Supabase Storage** buckets
- `src/components/common/MessagingPanel.jsx` & `src/services/messagingService.js` → Connect **Supabase Realtime** channels for live multi-user chat
- Admin moderation actions → Enforce server-side admin role verification via Supabase RLS and Edge Functions
