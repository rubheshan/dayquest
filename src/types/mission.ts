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
}

export interface Mission {
  missionID: number;
  title: string;
  description: string;
  learningLevel: string;
  activities: Activity[];
}
