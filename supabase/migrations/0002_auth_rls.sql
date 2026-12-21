-- Login and access control. Run after 0001.
-- One PPDK centre: every teacher can see every student.
create or replace function public.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.users where auth_id = auth.uid() $$;

create or replace function public.my_student_id() returns bigint
language sql stable security definer set search_path = '' as
$$ select s.student_id from public.students s
   join public.users u using (user_id)
   where u.auth_id = auth.uid() and u.role = 'student' $$;

create or replace function public.my_teacher_id() returns bigint
language sql stable security definer set search_path = '' as
$$ select t.teacher_id from public.teachers t
   join public.users u using (user_id)
   where u.auth_id = auth.uid() and u.role = 'teacher' $$;

alter table public.users enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.missions enable row level security;
alter table public.activities enable row level security;
alter table public.rewards enable row level security;
alter table public.progress enable row level security;
alter table public.reports enable row level security;

grant select on all tables in schema public to authenticated;
grant insert, update on public.progress to authenticated;
grant insert on public.rewards, public.reports to authenticated;
grant usage on all sequences in schema public to authenticated;

create policy "own account" on public.users for select to authenticated
  using (auth_id = auth.uid());
create policy "read students" on public.students for select to authenticated
  using (student_id = public.my_student_id() or public.my_role() = 'teacher');
create policy "own teacher row" on public.teachers for select to authenticated
  using (teacher_id = public.my_teacher_id());
create policy "read missions" on public.missions for select to authenticated
  using (public.my_role() is not null);
create policy "read activities" on public.activities for select to authenticated
  using (public.my_role() is not null);
create policy "read progress" on public.progress for select to authenticated
  using (student_id = public.my_student_id() or public.my_role() = 'teacher');
create policy "add own progress" on public.progress for insert to authenticated
  with check (student_id = public.my_student_id());
create policy "update own progress" on public.progress for update to authenticated
  using (student_id = public.my_student_id())
  with check (student_id = public.my_student_id());
create policy "read rewards" on public.rewards for select to authenticated
  using (student_id = public.my_student_id() or public.my_role() = 'teacher');
create policy "add own rewards" on public.rewards for insert to authenticated
  with check (student_id = public.my_student_id());
create policy "teachers read reports" on public.reports for select to authenticated
  using (public.my_role() = 'teacher');
create policy "teachers add own reports" on public.reports for insert to authenticated
  with check (teacher_id = public.my_teacher_id());
