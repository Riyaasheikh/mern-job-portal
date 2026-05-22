import { SlidersHorizontal, X } from 'lucide-react';
import { useJobs } from '../../contexts/JobsContext';
import { JobType, ExperienceLevel } from '../../types';
import { DEPARTMENTS } from '../../data/mockData';
import { Button } from '../ui/Button';

const JOB_TYPES: { value: JobType; label: string }[] = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'remote', label: 'Remote' },
  { value: 'contract', label: 'Contract' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' },
];

const LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
  { value: 'executive', label: 'Executive' },
];

const SALARY_RANGES = [
  { value: 60000, label: '$60k+' },
  { value: 90000, label: '$90k+' },
  { value: 120000, label: '$120k+' },
  { value: 150000, label: '$150k+' },
];

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">{title}</h4>
      {children}
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={[
        'text-xs font-medium rounded-lg px-3 py-1.5 border transition-all duration-150',
        active
          ? 'bg-emerald-500 text-white border-emerald-500'
          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50',
      ].join(' ')}
    >
      {label}
    </button>
  );
}

export function FilterSidebar() {
  const { filters, setFilters, resetFilters, filteredJobs, jobs } = useJobs();
  const hasActiveFilters = filters.type || filters.level || filters.department || filters.salary_min > 0;

  return (
    <div className="w-64 flex-shrink-0">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-20">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={14} className="text-slate-600" />
            <span className="text-sm font-semibold text-slate-900">Filters</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">{filteredJobs.length}/{jobs.filter(j => j.is_active).length}</span>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="p-1 h-auto">
                <X size={12} />
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <FilterSection title="Job Type">
            <div className="flex flex-wrap gap-1.5">
              {JOB_TYPES.map(jt => (
                <FilterChip
                  key={jt.value}
                  label={jt.label}
                  active={filters.type === jt.value}
                  onClick={() => setFilters({ type: filters.type === jt.value ? '' : jt.value })}
                />
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Experience Level">
            <div className="flex flex-col gap-1.5">
              {LEVELS.map(l => (
                <label key={l.value} className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => setFilters({ level: filters.level === l.value ? '' : l.value })}
                    className={[
                      'w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-150 cursor-pointer',
                      filters.level === l.value
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-slate-300 group-hover:border-emerald-300',
                    ].join(' ')}
                  >
                    {filters.level === l.value && (
                      <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                        <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span
                    onClick={() => setFilters({ level: filters.level === l.value ? '' : l.value })}
                    className="text-sm text-slate-700 group-hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    {l.label}
                  </span>
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Minimum Salary">
            <div className="flex flex-wrap gap-1.5">
              {SALARY_RANGES.map(sr => (
                <FilterChip
                  key={sr.value}
                  label={sr.label}
                  active={filters.salary_min === sr.value}
                  onClick={() => setFilters({ salary_min: filters.salary_min === sr.value ? 0 : sr.value })}
                />
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Department">
            <select
              value={filters.department}
              onChange={e => setFilters({ department: e.target.value })}
              className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 text-slate-700 bg-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </FilterSection>
        </div>

        {hasActiveFilters && (
          <Button variant="outline" size="sm" fullWidth onClick={resetFilters} className="mt-5">
            <X size={12} />
            Clear All Filters
          </Button>
        )}
      </div>
    </div>
  );
}
