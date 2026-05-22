import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { MapPin, DollarSign, Users, Clock, Building2, X, CheckCircle, Send, FileText } from 'lucide-react';
import { Job } from '../../types';
import { useJobs } from '../../contexts/JobsContext';
import { useAuth } from '../../contexts/AuthContext';
import { jobTypeBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Textarea } from '../ui/Input';

interface JobDetailProps {
  job: Job;
  onClose: () => void;
}

function formatSalary(min: number, max: number, type: string): string {
  if (type === 'contract') return `$${min}–$${max}/hr`;
  const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
  return `$${fmt(min)}–$${fmt(max)}/yr`;
}

export function JobDetail({ job, onClose }: JobDetailProps) {
  const { applications, applyToJob } = useJobs();
  const { user } = useAuth();
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applied, setApplied] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const existingApp = applications.find(a => a.job_id === job.id);
  const hasApplied = !!existingApp || applied;

  useEffect(() => {
    gsap.fromTo(panelRef.current,
      { opacity: 0, x: 20 },
      { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out' }
    );
  }, [job.id]);

  const handleApply = () => {
    applyToJob(job.id, 'Alex_Rivera_Resume_2024.pdf', coverLetter);
    setApplied(true);
    setApplyModalOpen(false);
    setCoverLetter('');
  };

  return (
    <div ref={panelRef} className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-6 border-b border-slate-100">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
            {job.company_logo ? (
              <img src={job.company_logo} alt={job.company} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xl font-bold text-slate-300">
                {job.company[0]}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight">{job.title}</h2>
            <div className="flex items-center gap-1.5 mt-1">
              <Building2 size={12} className="text-slate-400" />
              <span className="text-sm text-slate-600">{job.company}</span>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Meta badges */}
        <div className="flex flex-wrap gap-2 mb-6">
          {jobTypeBadge(job.type)}
          <span className="inline-flex items-center text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-1 font-medium capitalize">
            {job.level}
          </span>
          <span className="inline-flex items-center text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-1 font-medium">
            {job.department}
          </span>
        </div>

        {/* Key details grid */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            { icon: <MapPin size={14} />, label: 'Location', value: job.location },
            { icon: <DollarSign size={14} />, label: 'Compensation', value: formatSalary(job.salary_min, job.salary_max, job.type) },
            { icon: <Users size={14} />, label: 'Views', value: `${job.views} applicants` },
            { icon: <Clock size={14} />, label: 'Posted', value: new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
          ].map(item => (
            <div key={item.label} className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl">
              <span className="text-emerald-500 mt-0.5">{item.icon}</span>
              <div>
                <p className="text-xs text-slate-500 font-medium">{item.label}</p>
                <p className="text-sm text-slate-800 font-semibold mt-0.5">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Description */}
        <section className="mb-8">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">About the Role</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>
        </section>

        {/* Requirements */}
        <section className="mb-8">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Requirements</h3>
          <ul className="flex flex-col gap-2.5">
            {job.requirements.map((req, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                <CheckCircle size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                {req}
              </li>
            ))}
          </ul>
        </section>

        {/* Tags */}
        <section>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Skills & Tools</h3>
          <div className="flex flex-wrap gap-2">
            {job.tags.map(tag => (
              <span key={tag} className="text-xs bg-slate-100 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1 font-medium">
                {tag}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Footer CTA */}
      <div className="p-6 border-t border-slate-100">
        {hasApplied ? (
          <div className="flex items-center justify-center gap-2 py-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <CheckCircle size={16} className="text-emerald-500" />
            <span className="text-sm font-medium text-emerald-700">Application Submitted</span>
          </div>
        ) : user?.role === 'candidate' ? (
          <Button fullWidth size="lg" onClick={() => setApplyModalOpen(true)}>
            <Send size={15} />
            Apply Now
          </Button>
        ) : null}
      </div>

      {/* Apply Modal */}
      <Modal isOpen={applyModalOpen} onClose={() => setApplyModalOpen(false)} title="Apply for this Role" size="md">
        <div className="p-6 flex flex-col gap-5">
          <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
            <FileText size={15} className="text-emerald-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-900">Resume on file</p>
              <p className="text-xs text-slate-500 mt-0.5">Alex_Rivera_Resume_2024.pdf &bull; 239 KB</p>
            </div>
            <CheckCircle size={14} className="text-emerald-500 ml-auto mt-0.5" />
          </div>

          <Textarea
            label="Cover Letter (optional)"
            placeholder="Tell us why you'd be a great fit for this role..."
            value={coverLetter}
            onChange={e => setCoverLetter(e.target.value)}
            rows={5}
          />

          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={() => setApplyModalOpen(false)}>Cancel</Button>
            <Button fullWidth onClick={handleApply}>
              <Send size={14} />
              Submit Application
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
