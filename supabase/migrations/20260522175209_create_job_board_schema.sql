/*
  # Job Board Hiring Portal Schema

  1. New Tables
    - `profiles` - User profiles for both candidates and employers
      - `id` (uuid, references auth.users)
      - `role` (text, 'candidate' or 'employer')
      - `full_name`, `title`, `bio`, `avatar_url`, `company_name`, `company_logo`, `location`
      - `skills` (text array for candidates)
      - `created_at`, `updated_at`

    - `jobs` - Job listings posted by employers
      - `id`, `employer_id`, `title`, `company`, `location`, `type`, `level`, `salary_min`, `salary_max`
      - `department`, `description`, `requirements`, `tags`
      - `is_active`, `views`, `created_at`, `updated_at`

    - `applications` - Job applications by candidates
      - `id`, `job_id`, `candidate_id`, `status`, `resume_name`, `resume_size`
      - `cover_letter`, `notes`, `created_at`, `updated_at`

    - `resumes` - Uploaded resume metadata
      - `id`, `candidate_id`, `name`, `size`, `url`, `is_primary`, `created_at`

    - `notifications` - In-app notification system
      - `id`, `user_id`, `type`, `title`, `body`, `is_read`, `metadata`, `created_at`

  2. Security
    - Enable RLS on all tables
    - Policies for authenticated users to access their own data
    - Employers can view applications for their jobs
    - Candidates can view job listings
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'candidate' CHECK (role IN ('candidate', 'employer')),
  full_name text DEFAULT '',
  title text DEFAULT '',
  bio text DEFAULT '',
  avatar_url text DEFAULT '',
  company_name text DEFAULT '',
  company_logo text DEFAULT '',
  location text DEFAULT '',
  skills text[] DEFAULT '{}',
  website text DEFAULT '',
  linkedin text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  company_logo text DEFAULT '',
  location text DEFAULT '',
  type text DEFAULT 'full-time' CHECK (type IN ('full-time', 'part-time', 'contract', 'remote', 'internship')),
  level text DEFAULT 'mid' CHECK (level IN ('entry', 'mid', 'senior', 'lead', 'executive')),
  salary_min integer DEFAULT 0,
  salary_max integer DEFAULT 0,
  department text DEFAULT '',
  description text DEFAULT '',
  requirements text[] DEFAULT '{}',
  tags text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  views integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (is_active = true OR employer_id = auth.uid());

CREATE POLICY "Employers can insert jobs"
  ON jobs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = employer_id);

CREATE POLICY "Employers can update own jobs"
  ON jobs FOR UPDATE
  TO authenticated
  USING (auth.uid() = employer_id)
  WITH CHECK (auth.uid() = employer_id);

CREATE POLICY "Employers can delete own jobs"
  ON jobs FOR DELETE
  TO authenticated
  USING (auth.uid() = employer_id);

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  candidate_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'applied' CHECK (status IN ('applied', 'viewed', 'interviewing', 'offered', 'rejected')),
  resume_name text DEFAULT '',
  resume_size integer DEFAULT 0,
  cover_letter text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(job_id, candidate_id)
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Candidates can view own applications"
  ON applications FOR SELECT
  TO authenticated
  USING (candidate_id = auth.uid());

CREATE POLICY "Employers can view applications for their jobs"
  ON applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid()
    )
  );

CREATE POLICY "Candidates can insert applications"
  ON applications FOR INSERT
  TO authenticated
  WITH CHECK (candidate_id = auth.uid());

CREATE POLICY "Employers can update application status"
  ON applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid()
    )
  );

-- Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  size integer DEFAULT 0,
  url text DEFAULT '',
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Candidates can view own resumes"
  ON resumes FOR SELECT
  TO authenticated
  USING (candidate_id = auth.uid());

CREATE POLICY "Candidates can insert resumes"
  ON resumes FOR INSERT
  TO authenticated
  WITH CHECK (candidate_id = auth.uid());

CREATE POLICY "Candidates can update own resumes"
  ON resumes FOR UPDATE
  TO authenticated
  USING (candidate_id = auth.uid())
  WITH CHECK (candidate_id = auth.uid());

CREATE POLICY "Candidates can delete own resumes"
  ON resumes FOR DELETE
  TO authenticated
  USING (candidate_id = auth.uid());

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error', 'application', 'status_change', 'view')),
  title text NOT NULL DEFAULT '',
  body text DEFAULT '',
  is_read boolean DEFAULT false,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Indexes for performance
CREATE INDEX IF NOT EXISTS jobs_employer_id_idx ON jobs(employer_id);
CREATE INDEX IF NOT EXISTS jobs_type_idx ON jobs(type);
CREATE INDEX IF NOT EXISTS jobs_level_idx ON jobs(level);
CREATE INDEX IF NOT EXISTS jobs_is_active_idx ON jobs(is_active);
CREATE INDEX IF NOT EXISTS applications_job_id_idx ON applications(job_id);
CREATE INDEX IF NOT EXISTS applications_candidate_id_idx ON applications(candidate_id);
CREATE INDEX IF NOT EXISTS applications_status_idx ON applications(status);
CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON notifications(user_id);
CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications(is_read);
