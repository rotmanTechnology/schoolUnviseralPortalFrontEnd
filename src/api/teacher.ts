// src/api/teacher.ts
import apiClient from "./client";

// ── Attendance ─────────────────────────────────────────
export const markAttendance = async (data: {
  classRoomId: string;
  date?: string;
  entries: { studentId: string; status: string }[];
}) => {
  const res = await apiClient.post(
    "/api/attendance/mark", data
  );
  return res.data;
};

export const getClassAttendance = async (
  classRoomId: string,
  date?: string
) => {
  const res = await apiClient.get(
    `/api/attendance/class/${classRoomId}`,
    { params: date ? { date } : {} }
  );
  return res.data;
};

export const getPendingExcuseNotes = async (
  classRoomId: string
) => {
  const res = await apiClient.get(
    `/api/attendance/class/${classRoomId}/excuse-notes`
  );
  return res.data;
};

export const acknowledgeExcuseNote = async (
  recordId: string,
  approve: boolean
) => {
  const res = await apiClient.patch(
    `/api/attendance/excuse/${recordId}/acknowledge`,
    null,
    { params: { approve } }
  );
  return res.data;
};

// ── Results ────────────────────────────────────────────
export const getClassResults = async (
  classRoomId: string,
  academicYear: string,
  term: string
) => {
  const res = await apiClient.get(
    `/api/results/class/${classRoomId}`,
    { params: { academicYear, term } }
  );
  return res.data;
};

export const enterScore = async (data: {
  studentId: string;
  subject: string;
  academicYear: string;
  term: string;
  componentScores: Record<string, number>;
}) => {
  const res = await apiClient.post("/api/results/score", data);
  return res.data;
};

export const enterBulkScores = async (data: {
  classRoomId: string;
  subject: string;
  academicYear: string;
  term: string;
  scores: {
    studentId: string;
    componentScores: Record<string, number>;
  }[];
}) => {
  const res = await apiClient.post(
    "/api/results/score/bulk", data
  );
  return res.data;
};

export const addTeacherRemark = async (
  studentId: string,
  academicYear: string,
  term: string,
  remark: string
) => {
  const res = await apiClient.patch(
    "/api/results/remark",
    null,
    { params: { studentId, academicYear, term, remark } }
  );
  return res.data;
};

export const publishResults = async (
  classRoomId: string,
  academicYear: string,
  term: string
) => {
  const res = await apiClient.post(
    "/api/results/publish",
    null,
    { params: { classRoomId, academicYear, term } }
  );
  return res.data;
};

export const getScoreConfig = async (
  grade: string,
  academicYear: string
) => {
  const res = await apiClient.get(
    `/api/admin/score-config/grade/${grade}`,
    { params: { academicYear } }
  );
  return res.data;
};

// ── Timetable ──────────────────────────────────────────
export const getClassTimetable = async (classRoomId: string) => {
  const res = await apiClient.get(
    `/api/timetable/${classRoomId}`
  );
  return res.data;
};

export const saveDayTimetable = async (
  classRoomId: string,
  day: string,
  entries: {
    periodNumber: number;
    subject: string;
    startTime: string;
    endTime: string;
  }[]
) => {
  const res = await apiClient.post(
    `/api/timetable/${classRoomId}/day/${day}`,
    entries
  );
  return res.data;
};

// ── Students in class ──────────────────────────────────
export const getMyClassStudents = async (classRoomId: string) => {
  const res = await apiClient.get(
    `/api/admin/classes/${classRoomId}/students`
  );
  return res.data;
};

// ── Behaviour ──────────────────────────────────────────
export const addBehaviourRecord = async (
  studentId: string,
  data: {
    behaviourRating: string;
    attentiveness: string;
    teamwork: string;
    leadership: string;
    respect: string;
    punctuality: string;
    teacherComment: string;
    academicYear: string;
    term: string;
  }
) => {
  const res = await apiClient.post(
    `/api/teacher/students/${studentId}/behaviour`,
    data
  );
  return res.data;
};