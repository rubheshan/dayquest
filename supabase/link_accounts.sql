-- First create teacher1@dayquest.example and student1@dayquest.example in
-- Supabase: Authentication > Users (choose your own passwords, auto-confirm).
insert into public.users (auth_id, username, role)
select id, split_part(email, '@', 1),
       case when email like 'teacher%' then 'teacher' else 'student' end
from auth.users
where email in ('teacher1@dayquest.example', 'student1@dayquest.example')
on conflict do nothing;

insert into public.teachers (user_id, name)
select user_id, 'Teacher One' from public.users where username = 'teacher1'
on conflict do nothing;

insert into public.students (user_id, name)
select user_id, 'Student One' from public.users where username = 'student1'
on conflict do nothing;
