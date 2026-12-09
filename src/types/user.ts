export type UserRole = 'student' | 'teacher';

export interface User {
  userID: number;
  username: string;
  role: UserRole;
}

export interface Student extends User {
  role: 'student';
  studentID: number;
  name: string;
  learningLevel: string;
}

export interface Teacher extends User {
  role: 'teacher';
  teacherID: number;
  name: string;
}
