import { supabase } from '../../lib/supabase';
import type { Progress, Student } from '../../types';

export interface ReportRecord {
  reportID: number;
  teacherID: number | null;
  studentID: number;
  reportDate: string;
  summary: string;
}

export interface CreateReportInput {
  teacherID: number | null;
  studentID: number;
  reportDate: string;
  summary: string;
}

/**
 * Repository contract (Section 4.1 & 4.2: Backend -> Repositories).
 * Isolates database access from Teacher Reporting business logic and UI
 * to support Maintainability (Section 4.3).
 */
export interface TeacherReportingRepository {
  getStudents(): Promise<Student[]>;
  getAllProgress(): Promise<Progress[]>;
  getProgressByStudentId(studentID: number): Promise<Progress | null>;
  getReports(): Promise<ReportRecord[]>;
  createReport(input: CreateReportInput): Promise<ReportRecord>;
}

interface StudentRow {
  student_id: number;
  user_id: number;
  name: string;
  learning_level: string;
}

interface ProgressRow {
  progress_id: number;
  student_id: number;
  completed_tasks: unknown;
  total_points: number;
  updated_at: string;
}

interface ReportRow {
  report_id: number;
  teacher_id: number | null;
  student_id: number;
  report_date: string;
  summary: string;
}

function mapStudentRow(row: StudentRow): Student {
  return {
    userID: row.user_id,
    studentID: row.student_id,
    username: '',
    role: 'student',
    name: row.name,
    learningLevel: row.learning_level,
  };
}

function mapProgressRow(row: ProgressRow): Progress {
  const completedTasks = Array.isArray(row.completed_tasks)
    ? row.completed_tasks.filter((task): task is string => typeof task === 'string')
    : [];

  return {
    progressID: row.progress_id,
    studentID: row.student_id,
    completedTasks,
    totalPoints: row.total_points,
    updatedAt: row.updated_at,
  };
}

function mapReportRow(row: ReportRow): ReportRecord {
  return {
    reportID: row.report_id,
    teacherID: row.teacher_id,
    studentID: row.student_id,
    reportDate: row.report_date,
    summary: row.summary,
  };
}

export const supabaseTeacherReportingRepository: TeacherReportingRepository = {
  async getStudents(): Promise<Student[]> {
    const { data, error } = await supabase
      .from('students')
      .select('student_id, user_id, name, learning_level')
      .order('student_id', { ascending: true });

    if (error) {
      throw new Error(`Failed to load students: ${error.message}`);
    }

    return ((data ?? []) as StudentRow[]).map(mapStudentRow);
  },

  async getAllProgress(): Promise<Progress[]> {
    const { data, error } = await supabase
      .from('progress')
      .select('progress_id, student_id, completed_tasks, total_points, updated_at');

    if (error) {
      throw new Error(`Failed to load student progress: ${error.message}`);
    }

    return ((data ?? []) as ProgressRow[]).map(mapProgressRow);
  },

  async getProgressByStudentId(studentID: number): Promise<Progress | null> {
    const { data, error } = await supabase
      .from('progress')
      .select('progress_id, student_id, completed_tasks, total_points, updated_at')
      .eq('student_id', studentID)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load learning progress: ${error.message}`);
    }

    return data ? mapProgressRow(data as ProgressRow) : null;
  },

  async getReports(): Promise<ReportRecord[]> {
    const { data, error } = await supabase
      .from('reports')
      .select('report_id, teacher_id, student_id, report_date, summary')
      .order('report_date', { ascending: false })
      .order('report_id', { ascending: false });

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
      })
      .select('report_id, teacher_id, student_id, report_date, summary')
      .single();

    if (error) {
      throw new Error(`Failed to generate report: ${error.message}`);
    }

    return mapReportRow(data as ReportRow);
  },
};
