-- DayQuest Initial Database Schema Skeleton
-- Maps to Logical View (Section 2.1) & Database Models (Section 4.1 / 5.2):
-- User, Student, Teacher, Mission, Activity, Guidance, Progress, Reward, Report

CREATE TABLE IF NOT EXISTS public.users (
  user_id BIGSERIAL PRIMARY KEY,
  auth_id UUID UNIQUE,
  username TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.students (
  student_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES public.users(user_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  learning_level TEXT NOT NULL DEFAULT 'Beginner'
);

CREATE TABLE IF NOT EXISTS public.teachers (
  teacher_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES public.users(user_id) ON DELETE CASCADE,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.missions (
  mission_id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  learning_level TEXT NOT NULL DEFAULT 'Beginner'
);

CREATE TABLE IF NOT EXISTS public.activities (
  activity_id BIGSERIAL PRIMARY KEY,
  mission_id BIGINT NOT NULL REFERENCES public.missions(mission_id) ON DELETE CASCADE,
  step_order INT NOT NULL,
  task_name TEXT NOT NULL,
  instructions TEXT NOT NULL,
  visual_instruction TEXT,
  audio_instruction TEXT
);

CREATE TABLE IF NOT EXISTS public.rewards (
  reward_id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES public.students(student_id) ON DELETE CASCADE,
  points INT NOT NULL DEFAULT 0,
  badge TEXT NOT NULL,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.progress (
  progress_id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL UNIQUE REFERENCES public.students(student_id) ON DELETE CASCADE,
  completed_tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_points INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
  report_id BIGSERIAL PRIMARY KEY,
  teacher_id BIGINT REFERENCES public.teachers(teacher_id) ON DELETE SET NULL,
  student_id BIGINT NOT NULL REFERENCES public.students(student_id) ON DELETE CASCADE,
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  summary TEXT NOT NULL
);
