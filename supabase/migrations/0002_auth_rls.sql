-- Accounts and access rules, matching the live Supabase project. Run after 0001.
-- For a NEW Supabase project only: the live one already has all of this.
--
-- Security (Section 5.3): row level security is on for every table, so these
-- rules hold even if someone calls the API without using the app.

-- Helper functions ----------------------------------------------------------
-- "security definer" lets a rule look up a role without triggering the rules of
-- the table it reads.

create function public.current_user_role() returns public.user_role
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = auth.uid() $$;

create function public.is_teacher() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.teachers where id = auth.uid()) $$;

create function public.is_teacher_of(p_student uuid) returns boolean
language sql stable security definer set search_path = '' as
$$
  select exists (
    select 1 from public.students
    where id = p_student and teacher_id = auth.uid()
  )
$$;

create function public.is_unassigned_student(p_student uuid) returns boolean
language sql stable security definer set search_path = '' as
$$
  select public.is_teacher() and exists (
    select 1 from public.students
    where id = p_student and teacher_id is null
  )
$$;

-- Accounts ------------------------------------------------------------------

-- Everyone who signs up starts as a student.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as
$$
begin
  insert into public.profiles (id, username, full_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  insert into public.students (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Run from the SQL Editor only. Deletes the account's student progress.
create function public.promote_to_teacher(p_user uuid) returns void
language plpgsql security definer set search_path = '' as
$$
begin
  update public.profiles set role = 'teacher' where id = p_user;
  delete from public.students where id = p_user;
  insert into public.teachers (id) values (p_user) on conflict do nothing;
end;
$$;

revoke execute on function public.promote_to_teacher(uuid) from public, anon, authenticated;

-- Table access --------------------------------------------------------------
-- Which tables signed-in users may reach. The policies below decide which rows.
grant select, insert, update, delete on all tables in schema public to authenticated;

alter table public.profiles enable row level security;
alter table public.teachers enable row level security;
alter table public.students enable row level security;
alter table public.missions enable row level security;
alter table public.activities enable row level security;
alter table public.guidance enable row level security;
alter table public.rewards enable row level security;
alter table public.student_rewards enable row level security;
alter table public.activity_completions enable row level security;
alter table public.progress enable row level security;
alter table public.reports enable row level security;

-- Accounts
create policy "profiles: read own, own students, unassigned" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_teacher_of(id) or public.is_unassigned_student(id));
create policy "profiles: update own, not role" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.current_user_role());
create policy "teachers: read own" on public.teachers
  for select to authenticated using (id = auth.uid());
create policy "students: read own, own students, unassigned" on public.students
  for select to authenticated
  using (id = auth.uid() or teacher_id = auth.uid() or public.is_unassigned_student(id));
create policy "students: teacher manages" on public.students
  for update to authenticated
  using (public.is_teacher() and (teacher_id = auth.uid() or teacher_id is null))
  with check (teacher_id = auth.uid());

-- Learning content: everyone signed in reads it, only teachers change it
create policy "missions: read" on public.missions
  for select to authenticated using (true);
create policy "missions: teachers write" on public.missions
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "activities: read" on public.activities
  for select to authenticated using (true);
create policy "activities: teachers write" on public.activities
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "guidance: read" on public.guidance
  for select to authenticated using (true);
create policy "guidance: teachers write" on public.guidance
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "rewards: read" on public.rewards
  for select to authenticated using (true);
create policy "rewards: teachers write" on public.rewards
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- Student records: students manage their own, their teacher reads them
create policy "completions: student own" on public.activity_completions
  for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "completions: teacher reads" on public.activity_completions
  for select to authenticated using (public.is_teacher_of(student_id));
create policy "progress: student own" on public.progress
  for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "progress: teacher reads" on public.progress
  for select to authenticated using (public.is_teacher_of(student_id));
create policy "student_rewards: student own" on public.student_rewards
  for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "student_rewards: teacher reads" on public.student_rewards
  for select to authenticated using (public.is_teacher_of(student_id));

-- Reports
create policy "reports: teacher read own" on public.reports
  for select to authenticated using (teacher_id = auth.uid());
create policy "reports: teacher create" on public.reports
  for insert to authenticated
  with check (teacher_id = auth.uid() and public.is_teacher_of(student_id));
create policy "reports: teacher delete own" on public.reports
  for delete to authenticated using (teacher_id = auth.uid());
