export interface Guidance {
  visualInstruction: string;
  audioInstruction: string;
}

export interface Activity {
  activityID: number;
  missionID: number;
  stepOrder: number;
  taskName: string;
  instructions: string;
  guidance: Guidance;
}

export interface Mission {
  missionID: number;
  title: string;
  description: string;
  learningLevel: string;
  activities: Activity[];
}
