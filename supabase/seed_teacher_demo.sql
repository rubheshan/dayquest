-- Demo students for the teacher dashboard. Run once, on a test database.
with u as (
  insert into public.users (username, role)
  values ('demo_aiman', 'student'), ('demo_meiling', 'student')
  returning user_id, username
), s as (
  insert into public.students (user_id, name, learning_level)
  select user_id, case username when 'demo_aiman' then 'Aiman' else 'Mei Ling' end, 'Beginner' from u
  returning student_id, name
)
insert into public.progress (student_id, completed_tasks, total_points)
select student_id, '["Brush teeth", "Wash hands"]'::jsonb, 20 from s where name = 'Aiman';
