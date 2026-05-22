import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Users, ChevronDown, Calendar } from 'lucide-react';
import { Application, ApplicationStatus, Job } from '../../types';
import { useJobs } from '../../contexts/JobsContext';
import { statusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface ATSBoardProps {
  jobs: Job[];
  applications: Application[];
}

const STATUS_ORDER: ApplicationStatus[] = ['applied', 'viewed', 'interviewing', 'offered', 'rejected'];

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Applied', color: 'border-blue-200', bg: 'bg-blue-50' },
  viewed: { label: 'Viewed', color: 'border-teal-200', bg: 'bg-teal-50' },
  interviewing: { label: 'Interviewing', color: 'border-amber-200', bg: 'bg-amber-50' },
  offered: { label: 'Offered', color: 'border-emerald-200', bg: 'bg-emerald-50' },
  rejected: { label: 'Rejected', color: 'border-red-200', bg: 'bg-red-50' },
};

export function ATSBoard({ jobs, applications }: ATSBoardProps) {
  const { updateApplicationStatus } = useJobs();
  const [selectedJobId, setSelectedJobId] = useState<string>('all');
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!boardRef.current) return;
    const cols = boardRef.current.querySelectorAll('.ats-col');
    gsap.fromTo(cols,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.07, ease: 'power2.out' }
    );
  }, [selectedJobId]);

  const filteredApps = selectedJobId === 'all'
    ? applications
    : applications.filter(a => a.job_id === selectedJobId);

  const appsByStatus = STATUS_ORDER.reduce((acc, status) => {
    acc[status] = filteredApps.filter(a => a.status === status);
    return acc;
  }, {} as Record<ApplicationStatus, Application[]>);

  return (
    <div>
      {/* Job filter */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative">
          <select
            value={selectedJobId}
            onChange={e => setSelectedJobId(e.target.value)}
            className="appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-sm text-slate-700 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all cursor-pointer"
          >
            <option value="all">All Positions ({applications.length} applicants)</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>
                {job.title} ({applications.filter(a => a.job_id === job.id).length})
              </option>
            ))}
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <span className="text-xs text-slate-500">{filteredApps.length} candidates</span>
      </div>

      {/* Kanban columns */}
      <div ref={boardRef} className="grid grid-cols-5 gap-3 overflow-x-auto pb-2">
        {STATUS_ORDER.map(status => {
          const config = STATUS_CONFIG[status];
          const apps = appsByStatus[status];
          return (
            <div key={status} className={`ats-col flex flex-col gap-2 min-w-0`}>
              <div className={`flex items-center justify-between px-3 py-2 rounded-xl border ${config.color} ${config.bg}`}>
                <span className="text-xs font-semibold text-slate-700">{config.label}</span>
                <span className="text-xs font-bold text-slate-500 bg-white/60 rounded-full w-5 h-5 flex items-center justify-center">
                  {apps.length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {apps.map(app => (
                  <ATSCard
                    key={app.id}
                    application={app}
                    currentStatus={status}
                    onStatusChange={(newStatus) => updateApplicationStatus(app.id, newStatus)}
                  />
                ))}
                {apps.length === 0 && (
                  <div className="py-6 text-center">
                    <Users size={16} className="text-slate-300 mx-auto mb-1" />
                    <p className="text-xs text-slate-300">Empty</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ATSCard({
  application,
  currentStatus,
  onStatusChange,
}: {
  application: Application;
  currentStatus: ApplicationStatus;
  onStatusChange: (s: ApplicationStatus) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    gsap.to(cardRef.current, { y: -1, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', duration: 0.15, ease: 'power2.out' });
  };

  const handleMouseLeave = () => {
    gsap.to(cardRef.current, { y: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', duration: 0.15, ease: 'power2.out' });
    setMenuOpen(false);
  };

  const nextActions: { status: ApplicationStatus; label: string }[] = STATUS_ORDER
    .filter(s => s !== currentStatus)
    .map(s => ({ status: s, label: STATUS_CONFIG[s].label }));

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="bg-white rounded-xl p-3 border border-slate-200 relative"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
    >
      <div className="flex items-start gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400 flex-shrink-0">
          {application.candidate?.full_name?.[0] || application.candidate_id.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {application.candidate?.full_name || 'Candidate'}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {application.job?.title || 'Unknown Role'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs text-slate-400">
          <Calendar size={9} />
          {new Date(application.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            className="p-1 h-auto text-xs"
            onClick={() => setMenuOpen(p => !p)}
          >
            Move
            <ChevronDown size={9} />
          </Button>
          {menuOpen && (
            <div className="absolute right-0 bottom-full mb-1 w-36 bg-white rounded-xl border border-slate-200 shadow-lg z-10 overflow-hidden">
              {nextActions.map(action => (
                <button
                  key={action.status}
                  onClick={() => { onStatusChange(action.status); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors text-left"
                >
                  {statusBadge(action.status)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
