import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { User, FileText, TrendingUp, CreditCard as Edit3, Save, X, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useJobs } from '../contexts/JobsContext';
import { Resume } from '../types';
import { ApplicationPipeline } from '../components/dashboard/ApplicationPipeline';
import { ResumeUpload } from '../components/dashboard/ResumeUpload';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';

type Tab = 'overview' | 'applications' | 'resumes' | 'profile';

const TAB_CONFIG: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <TrendingUp size={14} /> },
  { id: 'applications', label: 'Applications', icon: <TrendingUp size={14} /> },
  { id: 'resumes', label: 'Resumes', icon: <FileText size={14} /> },
  { id: 'profile', label: 'Profile', icon: <User size={14} /> },
];

const INITIAL_RESUMES: Resume[] = [
  {
    id: 'resume-001',
    candidate_id: 'candidate-001',
    name: 'Alex_Rivera_Resume_2024.pdf',
    size: 245000,
    url: '#',
    is_primary: true,
    created_at: '2024-01-20T00:00:00Z',
  },
];

export function CandidateDashboard() {
  const { user, updateProfile } = useAuth();
  const { applications } = useJobs();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [resumes, setResumes] = useState<Resume[]>(INITIAL_RESUMES);
  const [editingProfile, setEditingProfile] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    title: user?.title || '',
    bio: user?.bio || '',
    location: user?.location || '',
  });
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(contentRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    );
  }, [activeTab]);

  const handleUpload = (resume: Resume) => setResumes(prev => [...prev, resume]);
  const handleDelete = (id: string) => setResumes(prev => prev.filter(r => r.id !== id));
  const handleSetPrimary = (id: string) => setResumes(prev => prev.map(r => ({ ...r, is_primary: r.id === id })));

  const handleSaveProfile = () => {
    updateProfile({ ...form, skills });
    setEditingProfile(false);
  };

  const addSkill = () => {
    const val = skillInput.trim();
    if (val && !skills.includes(val)) {
      setSkills(prev => [...prev, val]);
      setSkillInput('');
    }
  };

  const stats = {
    total: applications.length,
    active: applications.filter(a => ['applied', 'viewed', 'interviewing'].includes(a.status)).length,
    offers: applications.filter(a => a.status === 'offered').length,
    interviews: applications.filter(a => a.status === 'interviewing').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-14">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-start gap-4">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="" className="w-16 h-16 rounded-2xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 text-2xl font-bold">
                {user?.full_name?.[0] || 'U'}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-slate-900">{user?.full_name}</h1>
              <p className="text-sm text-slate-500 mt-0.5">{user?.title || 'Job Seeker'}</p>
              {user?.location && (
                <p className="text-xs text-slate-400 mt-1">{user.location}</p>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1">
            {TAB_CONFIG.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-150',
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div ref={contentRef}>
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-6">
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Total Applied', value: stats.total, color: 'text-slate-900' },
                  { label: 'Active', value: stats.active, color: 'text-blue-600' },
                  { label: 'Interviews', value: stats.interviews, color: 'text-amber-600' },
                  { label: 'Offers', value: stats.offers, color: 'text-emerald-600' },
                ].map(s => (
                  <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className={`text-3xl font-bold ${s.color} mb-1`}>{s.value}</div>
                    <div className="text-xs text-slate-500 font-medium">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent applications preview */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-sm font-semibold text-slate-900 mb-4">Recent Applications</h2>
                <ApplicationPipeline applications={applications.slice(0, 4)} />
              </div>
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-6">Application Pipeline</h2>
              <ApplicationPipeline applications={applications} />
            </div>
          )}

          {activeTab === 'resumes' && (
            <div className="max-w-xl">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-sm font-semibold text-slate-900 mb-1">Resume Management</h2>
                <p className="text-xs text-slate-400 mb-6">Upload and manage your resumes. Mark one as primary for quick applications.</p>
                <ResumeUpload
                  resumes={resumes}
                  onUpload={handleUpload}
                  onDelete={handleDelete}
                  onSetPrimary={handleSetPrimary}
                />
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-semibold text-slate-900">Profile Information</h2>
                  {!editingProfile ? (
                    <Button variant="outline" size="sm" onClick={() => setEditingProfile(true)}>
                      <Edit3 size={12} />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditingProfile(false)}>
                        <X size={12} />
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleSaveProfile}>
                        <Save size={12} />
                        Save
                      </Button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-4">
                  {editingProfile ? (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Full Name" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} />
                        <Input label="Professional Title" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Senior Engineer" />
                      </div>
                      <Input label="Location" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. New York, NY" />
                      <Textarea label="Bio" value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Tell employers about yourself..." rows={3} />

                      <div>
                        <label className="text-xs font-medium text-slate-600 block mb-1.5">Skills</label>
                        <div className="flex gap-2 mb-2">
                          <input
                            value={skillInput}
                            onChange={e => setSkillInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                            placeholder="Add a skill..."
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
                          />
                          <Button type="button" variant="outline" size="sm" onClick={addSkill}>
                            <Plus size={13} />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {skills.map(skill => (
                            <span key={skill} className="flex items-center gap-1.5 text-xs bg-slate-100 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1">
                              {skill}
                              <button onClick={() => setSkills(prev => prev.filter(s => s !== skill))} className="text-slate-400 hover:text-red-500 transition-colors">
                                <X size={10} />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <ProfileField label="Full Name" value={user?.full_name} />
                      <ProfileField label="Professional Title" value={user?.title} />
                      <ProfileField label="Location" value={user?.location} />
                      <ProfileField label="Bio" value={user?.bio} />
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-2">Skills</p>
                        {(user?.skills || []).length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {(user?.skills || []).map(skill => (
                              <span key={skill} className="text-xs bg-slate-100 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1 font-medium">
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-400">No skills added</p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-sm text-slate-800">{value || <span className="text-slate-400 italic">Not set</span>}</p>
    </div>
  );
}
