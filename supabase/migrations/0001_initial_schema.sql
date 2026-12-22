-- DayQuest tables, matching the live Supabase project.
-- For a NEW Supabase project only: the live one already has all of this.
--
-- Maps to the Logical View (2.1) and Database Models (4.1, 5.2):
--   User -> profiles            Mission  -> missions       Reward   -> rewards, student_rewards
--   Student -> students         Activity -> activities     Progress -> progress, activity_completions
--   Teacher -> teachers         Guidance -> guidance       Report   -> reports

create type public.user_role as enum ('student', 'teacher');

-- One row per login. Supabase Auth keeps the password, never this table.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  full_name text not null default '',
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.teachers (
  id uuid primary key references public.profiles (id) on delete cascade
);

create table public.students (
  id uuid primary key references public.profiles (id) on delete cascade,
  learning_level text not null default 'beginner',
  -- A teacher sees only the progress of students assigned to them here.
  teacher_id uuid references public.teachers (id) on delete set null
);

create table public.missions (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.activities (
  id bigint generated always as identity primary key,
  mission_id bigint not null references public.missions (id) on delete cascade,
  step_order integer not null check (step_order > 0),
  task_name text not null,
  instructions text not null default '',
  unique (mission_id, step_order)
);

create table public.guidance (
  id bigint generated always as identity primary key,
  activity_id bigint not null unique references public.activities (id) on delete cascade,
  visual_instruction text not null default '',
  audio_instruction text not null default ''
);

-- What a step awards. student_rewards records who has earned it.
create table public.rewards (
  id bigint generated always as identity primary key,
  activity_id bigint unique references public.activities (id) on delete cascade,
  points integer not null default 0 check (points >= 0),
  badge text
);

create table public.student_rewards (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.students (id) on delete cascade,
  reward_id bigint not null references public.rewards (id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (student_id, reward_id)
);

create table public.activity_completions (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.students (id) on delete cascade,
  activity_id bigint not null references public.activities (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (student_id, activity_id)
);

create table public.progress (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.students (id) on delete cascade,
  mission_id bigint not null references public.missions (id) on delete cascade,
  completed_tasks integer not null default 0 check (completed_tasks >= 0),
  total_points integer not null default 0 check (total_points >= 0),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  updated_at timestamptz not null default now(),
  unique (student_id, mission_id)
);

create table public.reports (
  id bigint generated always as identity primary key,
  teacher_id uuid not null references public.teachers (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  report_date date not null default current_date,
  summary text not null default '',
  data jsonb not null default '{}'::jsonb
);
