export interface Reward {
  rewardID: number;
  points: number;
  badge: string;
  title: string;
}

export interface MissionProgress {
  progressID: number;
  studentID: string;
  missionID: number;
  missionTitle: string;
  completedTasksCount: number;
  totalPoints: number;
  status: 'in_progress' | 'completed';
  updatedAt: string;
}

export interface Progress {
  studentID: string;
  completedTasks: string[];
  completedActivityIDs?: number[];
  totalPoints: number;
  missions: MissionProgress[];
  updatedAt: string | null;
}

export interface Report {
  reportID: number;
  teacherID: string | null;
  studentID: string;
  studentName: string;
  reportDate: string;
  completedTasksCount: number;
  totalPoints: number;
  summary: string;
}

export interface StudentPerformance {
  studentID: string;
  name: string;
  learningLevel: string;
  teacherID: string | null;
  progress: Progress | null;
}

export interface PendingSyncItem {
  id: string;
  type: 'activity_completion' | 'progress_update' | 'reward_claim';
  payload: Record<string, unknown>;
  createdAt: string;
}
