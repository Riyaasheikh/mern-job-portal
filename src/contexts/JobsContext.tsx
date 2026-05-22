import { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { Job, JobFilters, Application, Notification } from '../types';
import { mockJobs, mockApplications, mockNotifications } from '../data/mockData';

interface JobsContextValue {
  jobs: Job[];
  filters: JobFilters;
  filteredJobs: Job[];
  applications: Application[];
  notifications: Notification[];
  unreadCount: number;
  selectedJob: Job | null;
  setFilters: (filters: Partial<JobFilters>) => void;
  resetFilters: () => void;
  setSelectedJob: (job: Job | null) => void;
  applyToJob: (jobId: string, resumeName: string, coverLetter?: string) => void;
  updateApplicationStatus: (appId: string, status: Application['status']) => void;
  markNotificationRead: (notifId: string) => void;
  markAllRead: () => void;
  addNotification: (n: Omit<Notification, 'id' | 'created_at'>) => void;
  addJob: (job: Job) => void;
  updateJob: (jobId: string, updates: Partial<Job>) => void;
  toggleJobActive: (jobId: string) => void;
}

const DEFAULT_FILTERS: JobFilters = {
  query: '',
  type: '',
  level: '',
  department: '',
  salary_min: 0,
  salary_max: 0,
};

const JobsContext = createContext<JobsContextValue | null>(null);

export function JobsProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [filters, setFiltersState] = useState<JobFilters>(DEFAULT_FILTERS);
  const [applications, setApplications] = useState<Application[]>(mockApplications);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      if (!job.is_active) return false;
      if (filters.query) {
        const q = filters.query.toLowerCase();
        if (!job.title.toLowerCase().includes(q) &&
            !job.company.toLowerCase().includes(q) &&
            !job.department.toLowerCase().includes(q) &&
            !job.tags.some(t => t.toLowerCase().includes(q))) {
          return false;
        }
      }
      if (filters.type && job.type !== filters.type) return false;
      if (filters.level && job.level !== filters.level) return false;
      if (filters.department && job.department !== filters.department) return false;
      if (filters.salary_min > 0 && job.salary_max < filters.salary_min) return false;
      return true;
    });
  }, [jobs, filters]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const setFilters = (partial: Partial<JobFilters>) => {
    setFiltersState(prev => ({ ...prev, ...partial }));
  };

  const resetFilters = () => setFiltersState(DEFAULT_FILTERS);

  const applyToJob = (jobId: string, resumeName: string, coverLetter = '') => {
    const newApp: Application = {
      id: `app-${Date.now()}`,
      job_id: jobId,
      candidate_id: 'candidate-001',
      status: 'applied',
      resume_name: resumeName,
      resume_size: 245000,
      cover_letter: coverLetter,
      notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      job: jobs.find(j => j.id === jobId),
    };
    setApplications(prev => [newApp, ...prev]);

    const job = jobs.find(j => j.id === jobId);
    addNotification({
      user_id: 'candidate-001',
      type: 'application',
      title: 'Application Submitted',
      body: `Your application for ${job?.title} at ${job?.company} was submitted successfully.`,
      is_read: false,
      metadata: { job_id: jobId },
    });

    console.log(`[NodeMailer Simulation] Email sent to candidate: "Application received for ${job?.title} at ${job?.company}"`);
  };

  const updateApplicationStatus = (appId: string, status: Application['status']) => {
    setApplications(prev => prev.map(app => {
      if (app.id !== appId) return app;
      const updated = { ...app, status, updated_at: new Date().toISOString() };

      addNotification({
        user_id: app.candidate_id,
        type: 'status_change',
        title: 'Application Update',
        body: `Your application for ${app.job?.title} moved to ${status.charAt(0).toUpperCase() + status.slice(1)}.`,
        is_read: false,
        metadata: { job_id: app.job_id, app_id: appId, status },
      });

      console.log(`[NodeMailer Simulation] Email sent to candidate: Application status changed to "${status}" for ${app.job?.title}`);
      return updated;
    }));
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, is_read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const addNotification = (n: Omit<Notification, 'id' | 'created_at'>) => {
    const newNotif: Notification = {
      ...n,
      id: `notif-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const addJob = (job: Job) => {
    setJobs(prev => [job, ...prev]);
  };

  const updateJob = (jobId: string, updates: Partial<Job>) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, ...updates, updated_at: new Date().toISOString() } : j));
  };

  const toggleJobActive = (jobId: string) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, is_active: !j.is_active } : j));
  };

  return (
    <JobsContext.Provider value={{
      jobs, filters, filteredJobs, applications, notifications, unreadCount,
      selectedJob, setFilters, resetFilters, setSelectedJob, applyToJob,
      updateApplicationStatus, markNotificationRead, markAllRead, addNotification,
      addJob, updateJob, toggleJobActive,
    }}>
      {children}
    </JobsContext.Provider>
  );
}

export function useJobs() {
  const ctx = useContext(JobsContext);
  if (!ctx) throw new Error('useJobs must be used within JobsProvider');
  return ctx;
}
