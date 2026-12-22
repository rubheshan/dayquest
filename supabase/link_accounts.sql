-- Sets up one teacher and assigns students to them. Safe to run again.
--
-- First create the accounts in Supabase: Authentication > Users > Add user,
-- with "Auto Confirm User" ticked. Use emails like teacher1@dayquest.example.
-- Every new account starts as a student.
--
-- Change the usernames below to match yours before running.

-- 1. Make teacher1 a teacher. This removes student progress saved on that account.
select public.promote_to_teacher(id)
from public.profiles
where username = 'teacher1' and role = 'student';

-- 2. Assign these students, so teacher1 can see their progress. A student who
--    already has a teacher is left alone.
update public.students
set teacher_id = (
  select t.id from public.teachers t
  join public.profiles p on p.id = t.id
  where p.username = 'teacher1'
)
where teacher_id is null
  and id in (select id from public.profiles where username in ('student1', 'student2'));

-- 3. Check the result.
select p.username, s.learning_level, t.username as teacher
from public.students s
join public.profiles p on p.id = s.id
left join public.profiles t on t.id = s.teacher_id
order by p.username;
