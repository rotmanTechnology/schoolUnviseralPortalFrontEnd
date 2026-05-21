// src/api/parent.ts
import apiClient from "./client";

export const getMyChildren = async () => {
  const res = await apiClient.get("/api/parent/my-children");
  return res.data;
};

export const linkChild = async (studentPassportId: string) => {
  const res = await apiClient.post(
    "/api/parent/link-child",
    null,
    { params: { studentPassportId } }
  );
  return res.data;
};

export const getChildAttendance = async (
  studentId: string,
  from?: string,
  to?: string
) => {
  const res = await apiClient.get(
    `/api/attendance/student/${studentId}/report/parent`,
    { params: { from, to } }
  );
  return res.data;
};

export const getChildReportCard = async (
  studentId: string,
  academicYear: string,
  term: string
) => {
  const res = await apiClient.get(
    `/api/results/parent/child/${studentId}/report-card`,
    { params: { academicYear, term } }
  );
  return res.data;
};

export const submitExcuseNote = async (
  studentId: string,
  date: string,
  note: string
) => {
  const res = await apiClient.post(
    "/api/attendance/excuse",
    null,
    { params: { studentId, date, note } }
  );
  return res.data;
};

export const getChildTimetable = async (classRoomId: string) => {
  const res = await apiClient.get(
    `/api/timetable/${classRoomId}`
  );
  return res.data;
};

export const getChildFees = async (studentId: string) => {
  const res = await apiClient.get(
    `/api/admin/fees/student/${studentId}`
  );
  return res.data;
};