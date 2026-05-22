export type UserRole = 'candidate' | 'employer';

export type JobType = 'full-time' | 'part-time' | 'contract' | 'remote' | 'internship';

export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive';

export type ApplicationStatus = 'applied' | 'viewed' | 'interviewing' | 'offered' | 'rejected';

export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'application' | 'status_change' | 'view';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  title: string;
  bio: string;
  avatar_url: string;
  company_name: string;
  company_logo: string;
  location: string;
  skills: string[];
  website: string;
  linkedin: string;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  employer_id: string;
  title: string;
  company: string;
  company_logo: string;
  location: string;
  type: JobType;
  level: ExperienceLevel;
  salary_min: number;
  salary_max: number;
  department: string;
  description: string;
  requirements: string[];
  tags: string[];
  is_active: boolean;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  candidate_id: string;
  status: ApplicationStatus;
  resume_name: string;
  resume_size: number;
  cover_letter: string;
  notes: string;
  created_at: string;
  updated_at: string;
  job?: Job;
  candidate?: Profile;
}

export interface Resume {
  id: string;
  candidate_id: string;
  name: string;
  size: number;
  url: string;
  is_primary: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface JobFilters {
  query: string;
  type: JobType | '';
  level: ExperienceLevel | '';
  department: string;
  salary_min: number;
  salary_max: number;
}
