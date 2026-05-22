import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Building2, Calendar, ExternalLink } from 'lucide-react';
import { Application, ApplicationStatus } from '../../types';
import { statusBadge } from '../ui/Badge';

interface ApplicationPipelineProps {
  applications: Application[];
}

const STAGES: { status: ApplicationStatus; label: string; color: string }[] = [
  { status: 'applied', label: 'Applied', color: 'bg-blue-500' },
  { status: 'viewed', label: 'Viewed', color: 'bg-teal-500' },
  { status: 'interviewing', label: 'Interviewing', color: 'bg-amber-500' },
  { status: 'offered', label: 'Offered', color: 'bg-emerald-500' },
  { status: 'rejected', label: 'Rejected', color: 'bg-red-500' },
];

export function ApplicationPipeline({ applications }: ApplicationPipelineProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listRef.current) return;
    const cards = listRef.current.querySelectorAll('.app-card');
    gsap.fromTo(cards,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: 'power2.out' }
    );
  }, []);

  const counts = STAGES.reduce((acc, s) => {
    acc[s.status] = applications.filter(a => a.status === s.status).length;
    return acc;
  }, {} as Record<ApplicationStatus, number>);

  return (
    <div>
      {/* Pipeline status bar */}
      <div className="grid grid-cols-5 gap-2 mb-6">
        {STAGES.map(stage => (
          <div key={stage.status} className="text-center p-3 bg-white rounded-xl border border-slate-200">
            <div className={`text-xl font-bold ${counts[stage.status] > 0 ? 'text-slate-900' : 'text-slate-300'}`}>
              {counts[stage.status]}
            </div>
            <div className={`text-xs mt-0.5 font-medium`}
              style={{ color: counts[stage.status] > 0 ? undefined : '#cbd5e1' }}
            >
              {stage.label}
            </div>
            <div className={`mt-2 h-1 rounded-full ${counts[stage.status] > 0 ? stage.color : 'bg-slate-100'}`} />
          </div>
        ))}
      </div>

      {/* Application cards */}
      <div ref={listRef} className="flex flex-col gap-3">
        {applications.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm font-medium">No applications yet</p>
            <p className="text-xs mt-1">Browse jobs and start applying</p>
          </div>
        )}
        {applications.map(app => (
          <ApplicationCard key={app.id} application={app} />
        ))}
      </div>
    </div>
  );
}

function ApplicationCard({ application }: { application: Application }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    gsap.to(cardRef.current, { y: -1, boxShadow: '0 4px 20px rgba(0,0,0,0.07)', duration: 0.2, ease: 'power2.out' });
  };

  const handleMouseLeave = () => {
    gsap.to(cardRef.current, { y: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', duration: 0.2, ease: 'power2.out' });
  };

  const job = application.job;

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="app-card flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 transition-colors"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
    >
      <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
        {job?.company_logo ? (
          <img src={job.company_logo} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-base font-bold text-slate-300">
            {job?.company?.[0] || '?'}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 truncate">{job?.title}</p>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Building2 size={10} />
            {job?.company}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Calendar size={10} />
            {new Date(application.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {statusBadge(application.status)}
        <button className="p-1.5 rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors">
          <ExternalLink size={13} />
        </button>
      </div>
    </div>
  );
}
