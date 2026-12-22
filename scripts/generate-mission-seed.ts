import { writeFileSync } from 'node:fs';
import { MISSIONS } from '../src/data/missions.ts';
import { buildMissionSeedSql } from './missionSeedSql.ts';

const file = new URL('../supabase/seed_missions.sql', import.meta.url);
writeFileSync(file, buildMissionSeedSql(MISSIONS));
console.log(`Wrote ${MISSIONS.length} missions to supabase/seed_missions.sql`);
