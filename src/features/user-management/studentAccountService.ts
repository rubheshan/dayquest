import { supabase } from '../../lib/supabase';

export interface StudentAccount {
  id: string;
  username: string;
  name: string;
  learningLevel: string;
  teacherID: string | null;
}

interface ProfileRow {
  username: string;
  full_name: string;
}

interface StudentRow {
  id: string;
  learning_level: string;
  teacher_id: string | null;
  profiles: ProfileRow | ProfileRow[] | null;
}

// Gets the teacher's own students and students with no teacher.
export async function getStudents(): Promise<StudentAccount[]> {
  const { data, error } = await supabase
    .from('students')
    .select('id, learning_level, teacher_id, profiles!students_id_fkey(username, full_name)');
  if (error) throw new Error('Could not load students. Please try again.');

  return ((data ?? []) as StudentRow[]).map((row) => {
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const username = profile?.username ?? '';
    return {
      id: row.id,
      username,
      name: profile?.full_name || username || 'Student',
      learningLevel: row.learning_level,
      teacherID: row.teacher_id,
    };
  });
}

// Adds a student to the class, only if they have no teacher yet.
export async function addToClass(studentID: string, teacherID: string): Promise<void> {
  const { data, error } = await supabase
    .from('students')
    .update({ teacher_id: teacherID })
    .eq('id', studentID)
    .is('teacher_id', null)
    .select('id');
  if (error || !data?.length) throw new Error('Could not add this student.');
}

// Changes the learning level of a student in the teacher's class.
export async function changeLevel(
  studentID: string,
  teacherID: string,
  level: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('students')
    .update({ learning_level: level })
    .eq('id', studentID)
    .eq('teacher_id', teacherID)
    .select('id');
  if (error || !data?.length) throw new Error('Could not change the level.');
}