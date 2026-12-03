/**
 * Admin Service (Phase 1: Frontend Demo Operations)
 *
 * FUTURE SUPABASE INTEGRATION:
 * Secure admin mutations behind Supabase Row-Level Security (RLS)
 * and Edge Functions verifying `admin` role claims.
 */

export const adminService = {
  computeStats({ customers, workers, requests, certificates }) {
    return {
      totalCustomers: customers.length,
      totalWorkers: workers.length,
      verifiedWorkers: workers.filter((w) => w.certificateStatus === 'Verified').length,
      pendingVerifications: certificates.filter((c) => c.status === 'Pending').length,
      totalRequests: requests.length,
    };
  },
};
