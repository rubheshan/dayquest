import { readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { buildMissionSeedSql } from '../scripts/missionSeedSql';
import { MISSIONS } from '../src/data';
import { getActivityType } from '../src/features/activities/activityRegistry';

vi.mock('../src/lib/supabase', () => ({ supabase: {} }));

const activities = MISSIONS.flatMap((mission) => mission.activities);

test.each(activities.map((item) => [`${item.activityID} ${item.taskName}`, item] as const))(
  '%s has valid settings for its type',
  (_name, activity) => {
    // Broken settings would silently become self_check.
    expect(getActivityType(activity).type).toBe(activity.activityType);
  },
);

test('activity ids are unique', () => {
  expect(new Set(activities.map((item) => item.activityID)).size).toBe(activities.length);
});

test('seed_missions.sql is up to date (run: npm run seed:missions)', () => {
  expect(readFileSync('supabase/seed_missions.sql', 'utf8')).toBe(buildMissionSeedSql(MISSIONS));
});
