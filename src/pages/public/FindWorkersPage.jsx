import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { CATEGORY_NAMES } from '../../data/categories';
import { INDIA_LOCATIONS } from '../../data/locations';
import { useAppData } from '../../hooks/useApp';
import { workerService } from '../../services/workerService';
import { WorkerCard } from '../../components/common/WorkerCard';
import { EmptyState } from '../../components/common/EmptyState';

export function FindWorkersPage() {
  const [searchParams] = useSearchParams();
  const { workers, favorites, toggleFavorite } = useAppData();

  const [filters, setFilters] = useState({
    query: searchParams.get('q') || '',
    profession: searchParams.get('profession') || '',
    state: 'Maharashtra',
    district: '',
    city: '',
    village: '',
    minExperience: '',
    minRating: '',
    availability: '',
    certificateStatus: '',
  });

  // Cascading location options from INDIA_LOCATIONS (Maharashtra)
  const selectedStateObj =
    INDIA_LOCATIONS.find((s) => s.state === filters.state) || INDIA_LOCATIONS[0];
  const districtOptions = selectedStateObj ? selectedStateObj.districts : [];
  const selectedDistrictObj = districtOptions.find(
    (d) => d.district === filters.district
  );
  const cityOptions = selectedDistrictObj
    ? selectedDistrictObj.cities
    : districtOptions.flatMap((d) => d.cities);
  const villageOptions = selectedDistrictObj
    ? selectedDistrictObj.villages
    : districtOptions.flatMap((d) => d.villages);

  const filteredWorkers = workerService.filterWorkers(workers, filters);

  const updateFilter = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'state') {
        next.district = '';
        next.city = '';
        next.village = '';
      }
      if (key === 'district') {
        next.city = '';
        next.village = '';
      }
      return next;
    });
  };

  const resetFilters = () => {
    setFilters({
      query: '',
      profession: '',
      state: 'Maharashtra',
      district: '',
      city: '',
      village: '',
      minExperience: '',
      minRating: '',
      availability: '',
      certificateStatus: '',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Verified &amp; Local Skilled Directory
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Find Skilled Workers Near You
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Filter professionals across Maharashtra by trade, district, city, village, experience, rating, and verification.
          </p>
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Filters
        </button>
      </div>

      {/* Search & Filters Panel */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label htmlFor="worker-search" className="block text-xs font-semibold text-navy-900">
              Search by Name, Profession, Skill, or Location
            </label>
            <div className="relative mt-1.5">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="worker-search"
                type="text"
                value={filters.query}
                onChange={(e) => updateFilter('query', e.target.value)}
                placeholder="e.g., Rajesh, Electrician, Baramati, Solar..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-profession" className="block text-xs font-semibold text-navy-900">
              Profession
            </label>
            <select
              id="filter-profession"
              value={filters.profession}
              onChange={(e) => updateFilter('profession', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Professions</option>
              {CATEGORY_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location & Quality Filters */}
        <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
          Location &amp; Verification Filters
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-label="Service Region"
            className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-800"
          >
            State: Maharashtra
          </div>

          <select
            aria-label="Filter by District"
            value={filters.district}
            onChange={(e) => updateFilter('district', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">All Districts</option>
            {districtOptions.map((d) => (
              <option key={d.district} value={d.district}>
                {d.district}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by City"
            value={filters.city}
            onChange={(e) => updateFilter('city', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">All Cities / Towns</option>
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Village"
            value={filters.village}
            onChange={(e) => updateFilter('village', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">All Villages</option>
            {villageOptions.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Experience"
            value={filters.minExperience}
            onChange={(e) => updateFilter('minExperience', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">Any Experience</option>
            <option value="2">2+ Years Experience</option>
            <option value="5">5+ Years Experience</option>
            <option value="10">10+ Years Experience</option>
          </select>

          <select
            aria-label="Filter by Rating"
            value={filters.minRating}
            onChange={(e) => updateFilter('minRating', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">Any Rating</option>
            <option value="4.0">4.0★ &amp; above</option>
            <option value="4.5">4.5★ &amp; above</option>
            <option value="4.8">4.8★ &amp; above</option>
          </select>

          <select
            aria-label="Filter by Availability"
            value={filters.availability}
            onChange={(e) => updateFilter('availability', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">Any Availability</option>
            <option value="Available">Available Now</option>
            <option value="Busy">Busy</option>
            <option value="On Leave">On Leave</option>
          </select>

          <select
            aria-label="Filter by Certificate Status"
            value={filters.certificateStatus}
            onChange={(e) => updateFilter('certificateStatus', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          >
            <option value="">All Certificate Statuses</option>
            <option value="Verified">Verified Certificates Only</option>
            <option value="Pending">Pending Verification</option>
            <option value="Not Submitted">Not Submitted</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600">
          Showing <span className="font-bold text-navy-900">{filteredWorkers.length}</span>{' '}
          skilled {filteredWorkers.length === 1 ? 'worker' : 'workers'}
        </p>
      </div>

      {/* Results Grid */}
      <div className="mt-4">
        {filteredWorkers.length === 0 ? (
          <EmptyState
            title="No matching skilled workers found"
            description="No workers match your current search or location filters in our demo dataset. Try clearing one or more filters."
            actionLabel="Reset All Filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredWorkers.map((worker) => (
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
    </div>
  );
}
