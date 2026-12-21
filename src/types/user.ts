export type UserRole = 'student' | 'teacher';

export interface User {
  userID: string;
  username: string;
  fullName: string;
  role: UserRole;
}

export interface Student extends User {
  role: 'student';
  studentID: string;
  name: string;
  learningLevel: string;
  teacherID: string | null;
}

export interface Teacher extends User {
  role: 'teacher';
  teacherID: string;
  name: string;
}
