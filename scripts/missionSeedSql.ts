import type { Mission } from '../src/types';

/** Builds the SQL that adds the default missions to Supabase. */
export function buildMissionSeedSql(missions: Mission[]): string {
  const content = missions.map((mission) => ({
    title: mission.title,
    description: mission.description,
    learning_level: mission.learningLevel,
    picture: mission.picture,
    activities: mission.activities.map((activity) => ({
      step_order: activity.stepOrder,
      task_name: activity.taskName,
      instructions: activity.instructions,
      activity_type: activity.activityType,
      activity_config: activity.activityConfig,
      visual_instruction: activity.guidance.visualInstruction,
      audio_instruction: activity.guidance.audioInstruction,
      reward: activity.reward
        ? { points: activity.reward.points, badge: activity.reward.badge }
        : null,
    })),
  }));

  return `-- Default missions. GENERATED from src/data/missions.ts by: npm run seed:missions
-- Run after migrations/0003_mission_activity.sql.
-- Safe to run again: a mission whose title already exists is left untouched.
do $seed$
declare
  mission jsonb;
  activity jsonb;
  new_mission_id public.missions.id%type;
  new_activity_id public.activities.id%type;
begin
  for mission in select value from jsonb_array_elements($json$
${JSON.stringify(content, null, 2)}
$json$::jsonb)
  loop
    if exists (select 1 from public.missions where title = mission->>'title') then
      raise notice 'Skipped, already exists: %', mission->>'title';
      continue;
    end if;

    insert into public.missions (title, description, learning_level, picture, is_active)
    values (mission->>'title', mission->>'description', mission->>'learning_level',
            mission->>'picture', true)
    returning id into new_mission_id;

    for activity in select value from jsonb_array_elements(mission->'activities')
    loop
      insert into public.activities
        (mission_id, step_order, task_name, instructions, activity_type, activity_config)
      values (new_mission_id, (activity->>'step_order')::int, activity->>'task_name',
              activity->>'instructions', activity->>'activity_type', activity->'activity_config')
      returning id into new_activity_id;

      insert into public.guidance (activity_id, visual_instruction, audio_instruction)
      values (new_activity_id, activity->>'visual_instruction', activity->>'audio_instruction');

      if activity->'reward' <> 'null'::jsonb then
        insert into public.rewards (activity_id, points, badge)
        values (new_activity_id, (activity->'reward'->>'points')::int, activity->'reward'->>'badge');
      end if;
    end loop;
  end loop;
end
$seed$;
`;
}
