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
  teacherID: number | null;
  studentID: number;
  studentName: string;
  reportDate: string;
  completedTasksCount: number;
  totalPoints: number;
  summary: string;
}

export interface StudentPerformance {
  studentID: number;
  name: string;
  learningLevel: string;
  progress: Progress | null;
}

export interface PendingSyncItem {
  id: string;
  type: 'progress_update' | 'reward_claim';
  payload: Record<string, unknown>;
  createdAt: string;
}
