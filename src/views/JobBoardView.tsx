import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Briefcase, RotateCcw } from 'lucide-react';
import { useJobs } from '../contexts/JobsContext';
import { JobCard } from '../components/jobs/JobCard';
import { FilterSidebar } from '../components/jobs/FilterSidebar';
import { SearchBar } from '../components/jobs/SearchBar';
import { JobDetail } from '../components/jobs/JobDetail';
import { Button } from '../components/ui/Button';

export function JobBoardView() {
  const { filteredJobs, selectedJob, setSelectedJob, applications, resetFilters, filters } = useJobs();
  const cardsRef = useRef<HTMLDivElement>(null);
  const hasFilters = !!(filters.query || filters.type || filters.level || filters.department || filters.salary_min);

  useEffect(() => {
    if (!cardsRef.current) return;
    const cards = cardsRef.current.querySelectorAll('.job-card-anim');
    gsap.fromTo(cards,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'all' }
    );
  }, [filteredJobs.length]);

  return (
    <div className="min-h-screen bg-slate-50 pt-14">
      {/* Hero */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="max-w-2xl">
            <p className="text-emerald-600 text-xs font-semibold uppercase tracking-widest mb-2">
              {filteredJobs.length} open positions
            </p>
            <h1 className="text-3xl font-bold text-slate-900 mb-4 leading-tight">
              Find your next<br />great opportunity
            </h1>
            <SearchBar />
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-6">
          <FilterSidebar />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">
                Showing <span className="font-semibold text-slate-900">{filteredJobs.length}</span> results
              </p>
            </div>

            {filteredJobs.length === 0 ? (
              <EmptyState hasFilters={hasFilters} onReset={resetFilters} />
            ) : (
              <div className="flex gap-6">
                {/* Job cards */}
                <div
                  ref={cardsRef}
                  className={`flex flex-col gap-3 ${selectedJob ? 'w-80 flex-shrink-0' : 'flex-1'}`}
                >
                  {filteredJobs.map(job => (
                    <div key={job.id} className="job-card-anim">
                      <JobCard
                        job={job}
                        isSelected={selectedJob?.id === job.id}
                        onClick={() => setSelectedJob(selectedJob?.id === job.id ? null : job)}
                        hasApplied={applications.some(a => a.job_id === job.id)}
                      />
                    </div>
                  ))}
                </div>

                {/* Detail panel */}
                {selectedJob && (
                  <div className="flex-1 min-w-0 max-h-[calc(100vh-8rem)] sticky top-20">
                    <JobDetail job={selectedJob} onClose={() => setSelectedJob(null)} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ hasFilters, onReset }: { hasFilters: boolean; onReset: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.2)' });
  }, []);

  return (
    <div ref={ref} className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <Briefcase size={24} className="text-slate-300" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">No jobs found</h3>
      <p className="text-sm text-slate-400 max-w-xs mb-6">
        {hasFilters
          ? "Try adjusting your filters or search terms to find more results."
          : "No positions are currently available. Check back soon."}
      </p>
      {hasFilters && (
        <Button variant="outline" onClick={onReset}>
          <RotateCcw size={13} />
          Reset Filters
        </Button>
      )}
    </div>
  );
}
