import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Job, JobType, ExperienceLevel } from '../../types';
import { useJobs } from '../../contexts/JobsContext';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { DEPARTMENTS } from '../../data/mockData';

interface PostJobFormProps {
  onSuccess: () => void;
}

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

export function PostJobForm({ onSuccess }: PostJobFormProps) {
  const { addJob } = useJobs();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<JobType>('full-time');
  const [level, setLevel] = useState<ExperienceLevel>('mid');
  const [department, setDepartment] = useState('Engineering');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [description, setDescription] = useState('');
  const [requirementInput, setRequirementInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const addRequirement = () => {
    const val = requirementInput.trim();
    if (val && !requirements.includes(val)) {
      setRequirements(prev => [...prev, val]);
      setRequirementInput('');
    }
  };

  const addTag = () => {
    const val = tagInput.trim();
    if (val && !tags.includes(val)) {
      setTags(prev => [...prev, val]);
      setTagInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !location || !description) return;

    setLoading(true);
    setTimeout(() => {
      const newJob: Job = {
        id: `job-${Date.now()}`,
        employer_id: user?.id || 'employer-001',
        title,
        company: user?.company_name || 'Your Company',
        company_logo: user?.company_logo || '',
        location,
        type,
        level,
        salary_min: parseInt(salaryMin) || 0,
        salary_max: parseInt(salaryMax) || 0,
        department,
        description,
        requirements,
        tags,
        is_active: true,
        views: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      addJob(newJob);
      setLoading(false);
      onSuccess();
    }, 800);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input label="Job Title *" placeholder="e.g. Senior Frontend Engineer" value={title} onChange={e => setTitle(e.target.value)} required />

      <div className="grid grid-cols-2 gap-4">
        <Input label="Location *" placeholder="e.g. San Francisco, CA" value={location} onChange={e => setLocation(e.target.value)} required />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Department</label>
          <select value={department} onChange={e => setDepartment(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all">
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Job Type</label>
          <select value={type} onChange={e => setType(e.target.value as JobType)} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all">
            {JOB_TYPES.map(jt => <option key={jt.value} value={jt.value}>{jt.label}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Experience Level</label>
          <select value={level} onChange={e => setLevel(e.target.value as ExperienceLevel)} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all">
            {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label={type === 'contract' ? 'Min Rate ($/hr)' : 'Min Salary ($)'}
          type="number"
          placeholder={type === 'contract' ? '80' : '100000'}
          value={salaryMin}
          onChange={e => setSalaryMin(e.target.value)}
        />
        <Input
          label={type === 'contract' ? 'Max Rate ($/hr)' : 'Max Salary ($)'}
          type="number"
          placeholder={type === 'contract' ? '120' : '140000'}
          value={salaryMax}
          onChange={e => setSalaryMax(e.target.value)}
        />
      </div>

      <Textarea label="Job Description *" placeholder="Describe the role, team, and impact..." value={description} onChange={e => setDescription(e.target.value)} rows={4} />

      {/* Requirements */}
      <div>
        <label className="text-xs font-medium text-slate-600 block mb-1.5">Requirements</label>
        <div className="flex gap-2 mb-2">
          <input
            value={requirementInput}
            onChange={e => setRequirementInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRequirement(); } }}
            placeholder="Add a requirement and press Enter"
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
          />
          <Button type="button" variant="outline" size="sm" onClick={addRequirement}>
            <Plus size={13} />
          </Button>
        </div>
        <div className="flex flex-col gap-1.5">
          {requirements.map((req, i) => (
            <div key={i} className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-xs text-slate-700 flex-1">{req}</span>
              <button type="button" onClick={() => setRequirements(prev => prev.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-500 transition-colors flex-shrink-0">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="text-xs font-medium text-slate-600 block mb-1.5">Skills & Tags</label>
        <div className="flex gap-2 mb-2">
          <input
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
            placeholder="e.g. React, TypeScript..."
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
          />
          <Button type="button" variant="outline" size="sm" onClick={addTag}>
            <Plus size={13} />
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.map(tag => (
            <span key={tag} className="flex items-center gap-1.5 text-xs bg-slate-100 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1">
              {tag}
              <button type="button" onClick={() => setTags(prev => prev.filter(t => t !== tag))} className="text-slate-400 hover:text-red-500 transition-colors">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <Button type="submit" size="lg" loading={loading} className="mt-2">
        Post Job Listing
      </Button>
    </form>
  );
}
