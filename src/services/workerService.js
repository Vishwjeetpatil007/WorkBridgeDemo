/**
 * Worker Service (Phase 1: Frontend Demo Operations)
 *
 * FUTURE SUPABASE INTEGRATION:
 * Query `worker_profiles` via `supabase.from('worker_profiles').select('*')`
 * and upload profile/portfolio images to `supabase.storage.from('worker-media')`.
 */

export const workerService = {
  filterWorkers(workers, filters = {}) {
    const {
      query = '',
      profession = '',
      state = '',
      district = '',
      city = '',
      village = '',
      minExperience = 0,
      minRating = 0,
      availability = '',
      certificateStatus = '',
      includeSuspended = false,
    } = filters;

    const q = query.trim().toLowerCase();

    return workers.filter((worker) => {
      if (!includeSuspended && worker.suspended) return false;

      if (q) {
        const haystack = [
          worker.name,
          worker.profession,
          worker.state,
          worker.district,
          worker.city,
          worker.village,
          ...(worker.skills || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (profession && worker.profession !== profession) return false;
      if (state && worker.state !== state) return false;
      if (district && worker.district !== district) return false;
      if (city && worker.city !== city) return false;
      if (village && worker.village !== village) return false;
      if (Number(minExperience) > 0 && worker.experienceYears < Number(minExperience)) {
        return false;
      }
      if (Number(minRating) > 0 && worker.rating < Number(minRating)) {
        return false;
      }
      if (availability && worker.availability !== availability) return false;
      if (certificateStatus && worker.certificateStatus !== certificateStatus) {
        return false;
      }

      return true;
    });
  },

  getWorkerById(workers, workerId) {
    return workers.find((w) => w.id === workerId) || null;
  },
};
