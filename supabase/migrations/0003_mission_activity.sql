-- Mission and Activity module: interactive activity types.
-- Only adds columns with defaults, so existing rows and other modules keep
-- working unchanged. Safe to run more than once.
begin;

alter table public.missions
  add column if not exists learning_level text not null default 'beginner', -- same spelling as students
  add column if not exists picture text;

-- activity_type has no CHECK list on purpose: a new type is added in the app
-- without a migration, and the app shows unknown types as "I did this step!".
alter table public.activities
  add column if not exists activity_type text not null default 'self_check',
  add column if not exists activity_config jsonb not null default '{}'::jsonb;

comment on column public.missions.picture is
  'Drawing name from src/components/Picture.tsx, or an emoji';
comment on column public.activities.activity_type is
  'self_check, tap_choice, sequence or match (see activityRegistry.ts)';

commit;

-- Tells the Supabase API about the new columns straight away.
notify pgrst, 'reload schema';
