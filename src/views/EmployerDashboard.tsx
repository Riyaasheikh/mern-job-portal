import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Plus, Briefcase, Users, TrendingUp, Eye, ToggleLeft, ToggleRight, CreditCard as Edit2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useJobs } from '../contexts/JobsContext';
import { ATSBoard } from '../components/dashboard/ATSBoard';
import { PostJobForm } from '../components/dashboard/PostJobForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { jobTypeBadge } from '../components/ui/Badge';

type Tab = 'overview' | 'jobs' | 'applicants';

const MOCK_EMPLOYER_APPLICATIONS = [
  {
    id: 'ats-app-001',
    job_id: 'job-001',
    candidate_id: 'cand-a',
    status: 'applied' as const,
    resume_name: 'jane_smith_cv.pdf',
    resume_size: 210000,
    cover_letter: '',
    notes: '',
    created_at: '2024-02-10T10:00:00Z',
    updated_at: '2024-02-10T10:00:00Z',
    candidate: { id: 'cand-a', full_name: 'Jane Smith', title: 'Frontend Dev', role: 'candidate' as const, bio: '', avatar_url: '', company_name: '', company_logo: '', location: 'NYC', skills: [], website: '', linkedin: '', created_at: '', updated_at: '' },
    job: undefined,
  },
  {
    id: 'ats-app-002',
    job_id: 'job-001',
    candidate_id: 'cand-b',
    status: 'interviewing' as const,
    resume_name: 'michael_lee_resume.pdf',
    resume_size: 310000,
    cover_letter: '',
    notes: '',
    created_at: '2024-02-08T09:00:00Z',
    updated_at: '2024-02-12T14:00:00Z',
    candidate: { id: 'cand-b', full_name: 'Michael Lee', title: 'React Engineer', role: 'candidate' as const, bio: '', avatar_url: '', company_name: '', company_logo: '', location: 'SF', skills: [], website: '', linkedin: '', created_at: '', updated_at: '' },
    job: undefined,
  },
  {
    id: 'ats-app-003',
    job_id: 'job-001',
    candidate_id: 'cand-c',
    status: 'offered' as const,
    resume_name: 'priya_cv.pdf',
    resume_size: 195000,
    cover_letter: '',
    notes: '',
    created_at: '2024-02-05T11:00:00Z',
    updated_at: '2024-02-11T16:00:00Z',
    candidate: { id: 'cand-c', full_name: 'Priya Nair', title: 'Sr. Engineer', role: 'candidate' as const, bio: '', avatar_url: '', company_name: '', company_logo: '', location: 'Austin', skills: [], website: '', linkedin: '', created_at: '', updated_at: '' },
    job: undefined,
  },
  {
    id: 'ats-app-004',
    job_id: 'job-008',
    candidate_id: 'cand-d',
    status: 'applied' as const,
    resume_name: 'tom_contract_cv.pdf',
    resume_size: 180000,
    cover_letter: '',
    notes: '',
    created_at: '2024-02-16T08:00:00Z',
    updated_at: '2024-02-16T08:00:00Z',
    candidate: { id: 'cand-d', full_name: 'Tom Wu', title: 'Frontend Freelancer', role: 'candidate' as const, bio: '', avatar_url: '', company_name: '', company_logo: '', location: 'Remote', skills: [], website: '', linkedin: '', created_at: '', updated_at: '' },
    job: undefined,
  },
  {
    id: 'ats-app-005',
    job_id: 'job-001',
    candidate_id: 'cand-e',
    status: 'rejected' as const,
    resume_name: 'sam_resume.pdf',
    resume_size: 222000,
    cover_letter: '',
    notes: '',
    created_at: '2024-02-07T14:00:00Z',
    updated_at: '2024-02-09T10:00:00Z',
    candidate: { id: 'cand-e', full_name: 'Sam Foster', title: 'Junior Dev', role: 'candidate' as const, bio: '', avatar_url: '', company_name: '', company_logo: '', location: 'Chicago', skills: [], website: '', linkedin: '', created_at: '', updated_at: '' },
    job: undefined,
  },
];

export function EmployerDashboard() {
  const { user } = useAuth();
  const { jobs, toggleJobActive } = useJobs();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [postJobOpen, setPostJobOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const employerJobs = jobs.filter(j => j.employer_id === user?.id || j.employer_id === 'employer-001');

  const atsApps = MOCK_EMPLOYER_APPLICATIONS.map(app => ({
    ...app,
    job: employerJobs.find(j => j.id === app.job_id),
  }));

  useEffect(() => {
    gsap.fromTo(contentRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    );
  }, [activeTab]);

  const stats = {
    active: employerJobs.filter(j => j.is_active).length,
    totalJobs: employerJobs.length,
    applicants: atsApps.length,
    views: employerJobs.reduce((sum, j) => sum + j.views, 0),
  };

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'jobs', label: 'Job Listings' },
    { id: 'applicants', label: 'Applicant Tracking' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pt-14">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-2xl font-bold text-white">
                {user?.company_name?.[0] || 'E'}
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">{user?.company_name || 'Your Company'}</h1>
                <p className="text-sm text-slate-500 mt-0.5">{user?.full_name} &bull; Talent Acquisition</p>
                {user?.location && <p className="text-xs text-slate-400 mt-1">{user.location}</p>}
              </div>
            </div>
            <Button size="lg" onClick={() => setPostJobOpen(true)}>
              <Plus size={15} />
              Post a Job
            </Button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'px-4 py-3 text-sm font-medium border-b-2 transition-all duration-150',
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-700'
                    : 'border-transparent text-slate-500 hover:text-slate-700',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div ref={contentRef}>
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-6">
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Active Listings', value: stats.active, icon: <Briefcase size={18} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Total Jobs', value: stats.totalJobs, icon: <Briefcase size={18} />, color: 'text-slate-700', bg: 'bg-slate-100' },
                  { label: 'Total Applicants', value: stats.applicants, icon: <Users size={18} />, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'Total Views', value: stats.views.toLocaleString(), icon: <Eye size={18} />, color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map(s => (
                  <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.color} flex items-center justify-center flex-shrink-0`}>
                      {s.icon}
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent jobs */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-900">Recent Listings</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('jobs')}>View All</Button>
                </div>
                <JobListTable jobs={employerJobs.slice(0, 4)} onToggle={toggleJobActive} />
              </div>

              {/* ATS preview */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-900">Applicant Pipeline</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('applicants')}>View Full ATS</Button>
                </div>
                <ATSBoard jobs={employerJobs} applications={atsApps} />
              </div>
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-semibold text-slate-900">All Job Listings</h2>
                <Button size="sm" onClick={() => setPostJobOpen(true)}>
                  <Plus size={13} />
                  Post New Job
                </Button>
              </div>
              <JobListTable jobs={employerJobs} onToggle={toggleJobActive} showAll />
            </div>
          )}

          {activeTab === 'applicants' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Applicant Tracking System</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Drag candidates through your hiring pipeline</p>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp size={13} className="text-slate-400" />
                  <span className="text-xs text-slate-500">{atsApps.length} total applicants</span>
                </div>
              </div>
              <ATSBoard jobs={employerJobs} applications={atsApps} />
            </div>
          )}
        </div>
      </div>

      {/* Post Job Modal */}
      <Modal isOpen={postJobOpen} onClose={() => setPostJobOpen(false)} title="Post a New Job" size="lg">
        <div className="p-6">
          <PostJobForm onSuccess={() => setPostJobOpen(false)} />
        </div>
      </Modal>
    </div>
  );
}

function JobListTable({
  jobs,
  onToggle,
  showAll = false,
}: {
  jobs: ReturnType<typeof Array.prototype.filter>;
  onToggle: (id: string) => void;
  showAll?: boolean;
}) {
  const displayJobs = showAll ? jobs : jobs;

  if (displayJobs.length === 0) {
    return (
      <div className="text-center py-10">
        <Briefcase size={24} className="text-slate-200 mx-auto mb-2" />
        <p className="text-sm text-slate-400">No job listings yet</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-slate-100">
      {displayJobs.map((job: { id: string; title: string; company: string; type: string; level: string; views: number; is_active: boolean; created_at: string }) => (
        <div key={job.id} className="flex items-center gap-4 py-3.5">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{job.title}</p>
            <div className="flex items-center gap-3 mt-0.5">
              {jobTypeBadge(job.type)}
              <span className="text-xs text-slate-400 capitalize">{job.level}</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Eye size={10} />
                {job.views}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${job.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
              {job.is_active ? 'Active' : 'Paused'}
            </span>
            <button
              onClick={() => onToggle(job.id)}
              className={`transition-colors ${job.is_active ? 'text-emerald-500 hover:text-emerald-600' : 'text-slate-300 hover:text-slate-400'}`}
              title={job.is_active ? 'Pause listing' : 'Activate listing'}
            >
              {job.is_active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
            </button>
            <button className="p-1.5 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <Edit2 size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
