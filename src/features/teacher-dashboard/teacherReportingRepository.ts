import { supabase } from '../../lib/supabase';
import type { MissionProgress, Progress, Student } from '../../types';

export interface ReportRecord {
  reportID: number;
  teacherID: string | null;
  studentID: string;
  reportDate: string;
  summary: string;
  data: {
    completedTasksCount?: number;
    completedMissionsCount?: number;
    earnedBadgesCount?: number;
    totalPoints?: number;
    teacherNote?: string;
  } | null;
}

export interface CreateReportInput {
  teacherID: string;
  studentID: string;
  reportDate: string;
  summary: string;
  data: {
    completedTasksCount: number;
    completedMissionsCount: number;
    earnedBadgesCount: number;
    totalPoints: number;
    teacherNote?: string;
  };
}

export interface ActivityCompletionRecord {
  studentID: string;
  taskName: string;
  completedAt: string;
}

export interface StudentBadgeRecord {
  studentID: string;
  badge: string;
  points: number;
  earnedAt: string;
}

/**
 * Repository contract (Section 4.1 & 4.2: Backend -> Repositories).
 * Isolates database access from Teacher Reporting business logic and UI
 * to support Maintainability (Section 4.3).
 */
export interface TeacherReportingRepository {
  getStudents(): Promise<Student[]>;
  getAllMissionProgress(): Promise<MissionProgress[]>;
  getActivityCompletions(studentID?: string): Promise<ActivityCompletionRecord[]>;
  getMissionProgressByStudentId(studentID: string): Promise<MissionProgress[]>;
  getStudentBadges(studentID?: string): Promise<StudentBadgeRecord[]>;
  getReports(): Promise<ReportRecord[]>;
  createReport(input: CreateReportInput): Promise<ReportRecord>;
  deleteReport(reportID: number): Promise<void>;
}

interface StudentRow {
  id: string;
  learning_level: string;
  teacher_id: string | null;
  profiles:
    | { username: string; full_name: string }
    | { username: string; full_name: string }[]
    | null;
}

interface ProgressRow {
  id: number;
  student_id: string;
  mission_id: number;
  completed_tasks: number;
  total_points: number;
  status: 'in_progress' | 'completed';
  updated_at: string;
  missions: { title: string } | { title: string }[] | null;
}

interface CompletionRow {
  student_id: string;
  activity_id: number;
  completed_at: string;
  activities: { task_name: string } | { task_name: string }[] | null;
}

interface StudentRewardRow {
  student_id: string;
  earned_at: string;
  rewards:
    | { badge: string | null; points: number }
    | { badge: string | null; points: number }[]
    | null;
}

interface ReportRow {
  id: number;
  teacher_id: string | null;
  student_id: string;
  report_date: string;
  summary: string;
  data: {
    completedTasksCount?: number;
    completedMissionsCount?: number;
    earnedBadgesCount?: number;
    totalPoints?: number;
    teacherNote?: string;
  } | null;
}

function firstOrNull<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapStudentRow(row: StudentRow): Student {
  const profile = firstOrNull(row.profiles);
  const username = profile?.username ?? '';
  const name = profile?.full_name || username || 'Student';

  return {
    userID: row.id,
    studentID: row.id,
    username,
    fullName: name,
    role: 'student',
    name,
    learningLevel: row.learning_level,
    teacherID: row.teacher_id,
  };
}

function mapMissionProgressRow(row: ProgressRow): MissionProgress {
  const mission = firstOrNull(row.missions);
  return {
    progressID: row.id,
    studentID: row.student_id,
    missionID: row.mission_id,
    missionTitle: mission?.title ?? `Mission #${row.mission_id}`,
    completedTasksCount: row.completed_tasks,
    totalPoints: row.total_points,
    status: row.status,
    updatedAt: row.updated_at,
  };
}

function mapCompletionRow(row: CompletionRow): ActivityCompletionRecord {
  const activity = firstOrNull(row.activities);
  return {
    studentID: row.student_id,
    taskName: activity?.task_name ?? `Activity #${row.activity_id}`,
    completedAt: row.completed_at,
  };
}

function mapBadgeRow(row: StudentRewardRow): StudentBadgeRecord {
  const reward = firstOrNull(row.rewards);
  return {
    studentID: row.student_id,
    badge: reward?.badge ?? 'Star Learner',
    points: reward?.points ?? 0,
    earnedAt: row.earned_at,
  };
}

function mapReportRow(row: ReportRow): ReportRecord {
  return {
    reportID: row.id,
    teacherID: row.teacher_id,
    studentID: row.student_id,
    reportDate: row.report_date,
    summary: row.summary,
    data: row.data,
  };
}

export function buildProgressFromRecords(
  studentID: string,
  missions: MissionProgress[],
  completions: ActivityCompletionRecord[],
): Progress | null {
  if (missions.length === 0 && completions.length === 0) return null;

  return {
    studentID,
    completedTasks: completions.map((item) => item.taskName),
    totalPoints: missions.reduce((sum, item) => sum + item.totalPoints, 0),
    missions,
    updatedAt:
      missions[0]?.updatedAt ??
      completions[completions.length - 1]?.completedAt ??
      null,
  };
}

export const supabaseTeacherReportingRepository: TeacherReportingRepository = {
  async getStudents(): Promise<Student[]> {
    const { data, error } = await supabase
      .from('students')
      .select(
        'id, learning_level, teacher_id, profiles!students_id_fkey(username, full_name)',
      )
      .order('id', { ascending: true });

    if (error) {
      throw new Error(`Failed to load students: ${error.message}`);
    }

    return ((data ?? []) as StudentRow[]).map(mapStudentRow);
  },

  async getAllMissionProgress(): Promise<MissionProgress[]> {
    const { data, error } = await supabase
      .from('progress')
      .select(
        'id, student_id, mission_id, completed_tasks, total_points, status, updated_at, missions(title)',
      )
      .order('updated_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to load student progress: ${error.message}`);
    }

    return ((data ?? []) as ProgressRow[]).map(mapMissionProgressRow);
  },

  async getActivityCompletions(
    studentID?: string,
  ): Promise<ActivityCompletionRecord[]> {
    let query = supabase
      .from('activity_completions')
      .select('student_id, activity_id, completed_at, activities(task_name)')
      .order('completed_at', { ascending: true });

    if (studentID) {
      query = query.eq('student_id', studentID);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to load completed activities: ${error.message}`);
    }

    return ((data ?? []) as CompletionRow[]).map(mapCompletionRow);
  },

  async getMissionProgressByStudentId(
    studentID: string,
  ): Promise<MissionProgress[]> {
    const { data, error } = await supabase
      .from('progress')
      .select(
        'id, student_id, mission_id, completed_tasks, total_points, status, updated_at, missions(title)',
      )
      .eq('student_id', studentID)
      .order('updated_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to load learning progress: ${error.message}`);
    }

    return ((data ?? []) as ProgressRow[]).map(mapMissionProgressRow);
  },

  async getStudentBadges(studentID?: string): Promise<StudentBadgeRecord[]> {
    let query = supabase
      .from('student_rewards')
      .select('student_id, earned_at, rewards(badge, points)')
      .order('earned_at', { ascending: false });

    if (studentID) {
      query = query.eq('student_id', studentID);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to load student badges: ${error.message}`);
    }

    return ((data ?? []) as StudentRewardRow[]).map(mapBadgeRow);
  },

  async getReports(): Promise<ReportRecord[]> {
    const { data, error } = await supabase
      .from('reports')
      .select('id, teacher_id, student_id, report_date, summary, data')
      .order('report_date', { ascending: false })
      .order('id', { ascending: false });

    if (error) {
      throw new Error(`Failed to load reports: ${error.message}`);
    }

    return ((data ?? []) as ReportRow[]).map(mapReportRow);
  },

  async createReport(input: CreateReportInput): Promise<ReportRecord> {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        teacher_id: input.teacherID,
        student_id: input.studentID,
        report_date: input.reportDate,
        summary: input.summary,
        data: input.data,
      })
      .select('id, teacher_id, student_id, report_date, summary, data')
      .single();

    if (error) {
      throw new Error(`Failed to generate report: ${error.message}`);
    }

    return mapReportRow(data as ReportRow);
  },

  async deleteReport(reportID: number): Promise<void> {
    const { error } = await supabase
      .from('reports')
      .delete()
      .eq('id', reportID);

    if (error) {
      throw new Error(`Failed to delete report: ${error.message}`);
    }
  },
};
