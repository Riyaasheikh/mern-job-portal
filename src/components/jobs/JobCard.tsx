import { useRef } from 'react';
import { gsap } from 'gsap';
import { MapPin, Clock, DollarSign, Users, Bookmark } from 'lucide-react';
import { Job } from '../../types';
import { jobTypeBadge } from '../ui/Badge';

interface JobCardProps {
  job: Job;
  isSelected?: boolean;
  onClick: () => void;
  hasApplied?: boolean;
}

function formatSalary(min: number, max: number, type: string): string {
  if (type === 'contract') return `$${min}–$${max}/hr`;
  const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
  return `$${fmt(min)}–$${fmt(max)}/yr`;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function JobCard({ job, isSelected, onClick, hasApplied }: JobCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (isSelected) return;
    gsap.to(cardRef.current, { y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.08)', duration: 0.2, ease: 'power2.out' });
  };

  const handleMouseLeave = () => {
    if (isSelected) return;
    gsap.to(cardRef.current, { y: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', duration: 0.2, ease: 'power2.out' });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={[
        'relative bg-white rounded-2xl p-5 border cursor-pointer transition-colors duration-150',
        isSelected
          ? 'border-emerald-400 ring-2 ring-emerald-100 shadow-md'
          : 'border-slate-200 hover:border-slate-300',
      ].join(' ')}
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
    >
      {hasApplied && (
        <div className="absolute top-3 right-3">
          <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full px-2 py-0.5 font-medium">
            Applied
          </span>
        </div>
      )}

      <div className="flex items-start gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
          {job.company_logo ? (
            <img src={job.company_logo} alt={job.company} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lg font-bold text-slate-400">
              {job.company[0]}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-1">{job.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{job.company}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {jobTypeBadge(job.type)}
        <span className="inline-flex items-center text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-1 font-medium capitalize">
          {job.level}
        </span>
        <span className="inline-flex items-center text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-1 font-medium">
          {job.department}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <MapPin size={11} className="text-slate-400" />
          <span className="truncate">{job.location}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <DollarSign size={11} className="text-slate-400" />
          <span className="truncate">{formatSalary(job.salary_min, job.salary_max, job.type)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={11} className="text-slate-400" />
          <span>{job.views} views</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={11} className="text-slate-400" />
          <span>{timeAgo(job.created_at)}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-100">
        {job.tags.slice(0, 3).map(tag => (
          <span key={tag} className="text-xs text-slate-600 bg-slate-100 rounded-md px-2 py-0.5">
            {tag}
          </span>
        ))}
        {job.tags.length > 3 && (
          <span className="text-xs text-slate-400 bg-slate-100 rounded-md px-2 py-0.5">
            +{job.tags.length - 3}
          </span>
        )}
      </div>

      <button className="absolute bottom-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors">
        <Bookmark size={13} />
      </button>
    </div>
  );
}
