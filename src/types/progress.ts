export interface Reward {
  rewardID: number;
  points: number;
  badge: string;
  title: string;
}

export interface Progress {
  progressID: number;
  studentID: number;
  completedTasks: string[];
  totalPoints: number;
  updatedAt: string;
}

export interface Report {
  reportID: number;
  studentID: number;
  studentName: string;
  reportDate: string;
  completedMissionsCount: number;
  totalPoints: number;
  summary: string;
}

export interface PendingSyncItem {
  id: string;
  type: 'progress_update' | 'reward_claim';
  payload: Record<string, unknown>;
  createdAt: string;
}
