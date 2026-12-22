import type { Mission } from '../src/types';

/** Builds the SQL that adds the default missions to Supabase. */
export function buildMissionSeedSql(missions: Mission[]): string {
  const content = missions.map((mission) => ({
    title: mission.title,
    description: mission.description,
    learning_level: mission.learningLevel.toLowerCase(),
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
-- Run after migrations/0003_mission_activity.sql. Safe to run again.
--
-- New missions are added. A mission whose title already exists is upgraded in
-- place: its ids, rewards and every child's progress stay as they are. Steps
-- that are already interactive are never changed.
do $seed$
declare
  mission jsonb;
  activity jsonb;
  current_mission_id public.missions.id%type;
  current_activity_id public.activities.id%type;
begin
  for mission in select value from jsonb_array_elements($json$
${JSON.stringify(content, null, 2)}
$json$::jsonb)
  loop
    select id into current_mission_id
    from public.missions where title = mission->>'title' order by id limit 1;

    if current_mission_id is null then
      insert into public.missions (title, description, learning_level, picture)
      values (mission->>'title', mission->>'description',
              mission->>'learning_level', mission->>'picture')
      returning id into current_mission_id;
    else
      update public.missions
      set picture = mission->>'picture', learning_level = mission->>'learning_level'
      where id = current_mission_id and picture is null;
    end if;

    for activity in select value from jsonb_array_elements(mission->'activities')
    loop
      select id into current_activity_id from public.activities
      where mission_id = current_mission_id
        and step_order = (activity->>'step_order')::int;

      if current_activity_id is null then
        insert into public.activities
          (mission_id, step_order, task_name, instructions, activity_type, activity_config)
        values (current_mission_id, (activity->>'step_order')::int, activity->>'task_name',
                activity->>'instructions', activity->>'activity_type', activity->'activity_config')
        returning id into current_activity_id;

        insert into public.guidance (activity_id, visual_instruction, audio_instruction)
        values (current_activity_id, activity->>'visual_instruction', activity->>'audio_instruction');

        if activity->'reward' <> 'null'::jsonb then
          insert into public.rewards (activity_id, points, badge)
          values (current_activity_id, (activity->'reward'->>'points')::int,
                  activity->'reward'->>'badge');
        end if;

      elsif activity->>'activity_type' <> 'self_check' then
        update public.activities
        set task_name = activity->>'task_name',
            instructions = activity->>'instructions',
            activity_type = activity->>'activity_type',
            activity_config = activity->'activity_config'
        where id = current_activity_id and activity_type = 'self_check';

        if found then
          update public.guidance
          set visual_instruction = activity->>'visual_instruction',
              audio_instruction = activity->>'audio_instruction'
          where activity_id = current_activity_id;
        end if;

      else
        -- Adds a picture to an "I did this step!" that has no settings yet.
        update public.activities
        set activity_config = activity->'activity_config'
        where id = current_activity_id
          and activity_type = 'self_check' and activity_config = '{}'::jsonb;
      end if;
    end loop;
  end loop;
end
$seed$;
`;
}
