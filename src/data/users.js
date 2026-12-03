/**
 * Centralized Demo Users (Customers, Workers, Admin).
 * Future Supabase tables: `auth.users` + `profiles`.
 * NOTE: Temporary frontend-only demo accounts. Never use in production.
 */
export const INITIAL_CUSTOMERS = [
  {
    id: 'cust-1',
    userId: 'user-cust-1',
    name: 'Ananya Deshmukh',
    email: 'ananya.customer@workbridge.demo',
    phone: '+91 98220 41234',
    role: 'customer',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Baramati',
    village: 'Malegaon Bk',
    address: 'Plot 14, Krishi Nagar, Near Sugar Mill Road, Baramati',
    joinedAt: '2026-06-15',
    suspended: false,
    avatarUrl: '',
  },
  {
    id: 'cust-2',
    userId: 'user-cust-2',
    name: 'Rohan Kulkarni',
    email: 'rohan.k@workbridge.demo',
    phone: '+91 98811 23094',
    role: 'customer',
    state: 'Maharashtra',
    district: 'Nashik',
    city: 'Sinnar',
    village: 'Ozar',
    address: 'House 42, Shivaji Chowk, Sinnar',
    joinedAt: '2026-07-02',
    suspended: false,
    avatarUrl: '',
  },
  {
    id: 'cust-3',
    userId: 'user-cust-3',
    name: 'Sneha Patil',
    email: 'sneha.patil@workbridge.demo',
    phone: '+91 98230 77812',
    role: 'customer',
    state: 'Maharashtra',
    district: 'Nagpur',
    city: 'Nagpur',
    village: 'Ramtek',
    address: 'Plot 19, Civil Lines Road, Near Ramtek Bus Stand, Nagpur',
    joinedAt: '2026-08-19',
    suspended: false,
    avatarUrl: '',
  },
  {
    id: 'cust-4',
    userId: 'user-cust-4',
    name: 'Vivek Joshi',
    email: 'vivek.joshi@workbridge.demo',
    phone: '+91 98225 61209',
    role: 'customer',
    state: 'Maharashtra',
    district: 'Kolhapur',
    city: 'Kolhapur',
    village: 'Panhala',
    address: 'B-22, Rankala Lake Road, Kolhapur',
    joinedAt: '2026-09-10',
    suspended: false,
    avatarUrl: '',
  },
];

export const DEMO_ADMIN = {
  id: 'admin-1',
  userId: 'user-admin-1',
  name: 'Vikramaditya Nair',
  email: 'admin@workbridge.demo',
  phone: '+91 99000 11223',
  role: 'admin',
  designation: 'Platform Operations Lead',
  state: 'Maharashtra',
  district: 'Pune',
  city: 'Pune',
  joinedAt: '2026-01-10',
};

/**
 * Quick-access Demo Credentials mapped by role.
 * Displayed cleanly on Login / Admin Login pages for Phase 1 testing.
 */
export const DEMO_ACCOUNTS = {
  customer: {
    id: 'cust-1',
    userId: 'user-cust-1',
    name: 'Ananya Deshmukh',
    email: 'ananya.customer@workbridge.demo',
    role: 'customer',
  },
  worker: {
    id: 'worker-1',
    userId: 'user-worker-1',
    workerId: 'worker-1',
    name: 'Rajesh Sharma',
    email: 'rajesh.sharma@workbridge.demo',
    role: 'worker',
  },
  admin: {
    id: 'admin-1',
    userId: 'user-admin-1',
    name: 'Vikramaditya Nair',
    email: 'admin@workbridge.demo',
    role: 'admin',
  },
};
