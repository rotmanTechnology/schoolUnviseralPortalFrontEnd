// src/types/index.ts

// ── User & Auth ────────────────────────────────────────
export type Role =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'SCHOOL_ADMIN_MAKER'
  | 'SCHOOL_ADMIN_CHECKER'
  | 'TEACHER'
  | 'PARENT';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  role: Role;
  schoolId: string | null;
}

export interface LoginRequest {
  identifier: string;   // email or phone
  credential: string;   // password or PIN
}

// ── School ─────────────────────────────────────────────
export interface School {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  lga: string;
  state: string;
  active: boolean;
  createdAt: string;
}

// ── Student ────────────────────────────────────────────
export interface Student {
  id: string;
  studentPassportId: string;
  firstName: string;
  lastName: string;
  classRoomId: string;
  classRoomName: string;
  gender: 'MALE' | 'FEMALE';
  status: 'ACTIVE' | 'INACTIVE' | 'GRADUATED'
        | 'TRANSFERRED' | 'SUSPENDED';
  dateOfBirth: string;
}

// ── Teacher ────────────────────────────────────────────
export interface Teacher {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  subject: string;
  classRoomId: string;
  classRoomName: string;
  active: boolean;
}

// ── ClassRoom ──────────────────────────────────────────
export interface ClassRoom {
  id: string;
  grade: string;
  section: string;
  fullName: string;
  academicYear: string;
  currentTerm: 'FIRST' | 'SECOND' | 'THIRD';
  active: boolean;
  studentCount: number;
}

// ── Attendance ─────────────────────────────────────────
export interface AttendanceRecord {
  id: string;
  studentId: string;
  attendanceDate: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  excuseNote: string | null;
  excuseAcknowledged: boolean;
}

export interface AttendanceReport {
  studentId: string;
  studentName: string;
  classRoomName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  attendancePercentage: number;
  records: {
    date: string;
    status: string;
    excuseNote: string | null;
  }[];
}

// ── Results ────────────────────────────────────────────
export interface ComponentScore {
  name: string;
  score: number;
  maxScore: number;
}

export interface SubjectResult {
  studentId: string;
  studentName: string;
  subject: string;
  componentScores: ComponentScore[];
  total: number;
  grade: string;
  remark: string;
  subjectPosition: number;
}

export interface TermReportCard {
  studentId: string;
  studentName: string;
  studentPassportId: string;
  className: string;
  academicYear: string;
  term: string;
  schoolName: string;
  subjectResults: SubjectResult[];
  totalScore: number;
  average: number;
  overallGrade: string;
  classPosition: number;
  totalStudentsInClass: number;
  teacherRemark: string;
  totalDays: number;
  presentDays: number;
  attendancePercentage: number;
  cumulativeAverage: number;
}

// ── Fee ────────────────────────────────────────────────
export interface FeePayment {
  id: string;
  studentId: string;
  gradeFeeId: string;
  amountPaid: number;
  totalAmount: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID';
  lastPaymentDate: string | null;
}

// ── Dashboard ──────────────────────────────────────────
export interface SuperAdminDashboard {
  totalSchools: number;
  activeSchools: number;
  totalStudents: number;
  totalTeachers: number;
  newSchoolsThisMonth: number;
}

export interface SchoolDashboard {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  pendingApprovals: number;
  unpaidFeesCount: number;
  partialFeesCount: number;
  todayAttendanceRate: number;
  attendanceMarkedToday: boolean;
  publishedResultsThisTerm: number;
  totalResultsPending: number;
}

export interface TeacherDashboard {
  assignedClassName: string;
  totalStudentsInClass: number;
  attendanceMarkedToday: boolean;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  pendingExcuseNotes: number;
  subjectsWithResultsEntered: number;
}

export interface ParentDashboard {
  totalChildren: number;
  children: ChildSummary[];
}

export interface ChildSummary {
  studentId: string;
  studentName: string;
  className: string;
  attendancePercentage: number;
  latestTermAverage: number | null;
  latestGrade: string | null;
  unpaidFeesCount: number;
  nextFeeDeadline: string | null;
  passportId: string;
}