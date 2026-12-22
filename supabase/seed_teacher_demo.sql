-- Sample progress for the teacher dashboard. Run after link_accounts.sql and
-- once the missions exist. Safe to run again: saved progress is never changed.
--
-- Gives student1 one finished mission and one that is just started.
-- Use a test account, never a real child's.
do $demo$
declare
  demo_student uuid := (
    select s.id from public.students s
    join public.profiles p on p.id = s.id
    where p.username = 'student1'
  );
begin
  if demo_student is null then
    raise exception 'No student called student1. Create the account first.';
  end if;

  create temporary table demo_steps on commit drop as
  select a.id as activity_id, a.mission_id, r.id as reward_id,
         coalesce(r.points, 10) as points, m.title
  from public.missions m
  join public.activities a on a.mission_id = m.id
  left join public.rewards r on r.activity_id = a.id
  where m.title = 'Brush Your Teeth'
     or (m.title = 'Wash Your Hands' and a.step_order = 1);

  insert into public.activity_completions (student_id, activity_id)
  select demo_student, activity_id from demo_steps
  on conflict do nothing;

  insert into public.student_rewards (student_id, reward_id)
  select demo_student, reward_id from demo_steps where reward_id is not null
  on conflict do nothing;

  insert into public.progress (student_id, mission_id, completed_tasks, total_points, status)
  select demo_student, mission_id, count(*), sum(points),
         case when title = 'Brush Your Teeth' then 'completed' else 'in_progress' end
  from demo_steps
  group by mission_id, title
  on conflict do nothing;
end
$demo$;
