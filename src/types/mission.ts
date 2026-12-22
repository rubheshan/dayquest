export interface Guidance {
  visualInstruction: string;
  audioInstruction: string;
}

export interface ActivityReward {
  rewardID: number;
  points: number;
  badge: string;
}

export interface Activity {
  activityID: number;
  missionID: number;
  stepOrder: number;
  taskName: string;
  instructions: string;
  guidance: Guidance;
  reward?: ActivityReward | null;
  /** Which interaction to show. Missing or unknown types use "self_check". */
  activityType?: string;
  /** Settings for that interaction. Each activity type validates its own. */
  activityConfig?: unknown;
}

export interface Mission {
  missionID: number;
  title: string;
  description: string;
  learningLevel: string;
  activities: Activity[];
  /** Picture name or emoji shown on the mission card. */
  picture?: string | null;
  /** True for bundled missions, which have no database rows to save against. */
  isBuiltIn?: boolean;
}
