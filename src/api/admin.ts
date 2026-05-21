// src/api/admin.ts
import apiClient from "./client";
import * as FileSystem from "expo-file-system/legacy";

const BASE_URL = "http://172.20.10.8:8080";

// ── Staff ──────────────────────────────────────────────
export const createMaker = async (
  email: string,
  password: string
) => {
  const res = await apiClient.post(
    "/api/admin/staff/maker",
    null,
    { params: { email, password } }
  );
  return res.data;
};

export const createChecker = async (
  email: string,
  password: string
) => {
  const res = await apiClient.post(
    "/api/admin/staff/checker",
    null,
    { params: { email, password } }
  );
  return res.data;
};

// ── Classes ────────────────────────────────────────────
export const getClasses = async () => {
  const res = await apiClient.get("/api/admin/classes");
  return res.data;
};

export const submitCreateClass = async (data: any) => {
  const res = await apiClient.post("/api/maker/classes", data);
  return res.data;
};

export const submitDeleteClass = async (classId: string) => {
  const res = await apiClient.delete(`/api/maker/classes/${classId}`);
  return res.data;
};

// ── Teachers ───────────────────────────────────────────
export const getTeachers = async () => {
  const res = await apiClient.get("/api/admin/teachers");
  return res.data;
};

export const submitCreateTeacher = async (data: any) => {
  const res = await apiClient.post("/api/maker/teachers", data);
  return res.data;
};

export const submitRemoveTeacher = async (teacherId: string) => {
  const res = await apiClient.delete(`/api/maker/teachers/${teacherId}`);
  return res.data;
};

// ── Students ───────────────────────────────────────────
export const getStudents = async () => {
  const res = await apiClient.get("/api/admin/students");
  return res.data;
};

export const getStudentsByClass = async (classId: string) => {
  const res = await apiClient.get(`/api/admin/classes/${classId}/students`);
  return res.data;
};

export const submitCreateStudent = async (data: any) => {
  const res = await apiClient.post("/api/maker/students", data);
  return res.data;
};

export const submitRemoveStudent = async (studentId: string) => {
  const res = await apiClient.delete(`/api/maker/students/${studentId}`);
  return res.data;
};

export const updateStudent = async (id: string, payload: any) => {
  const response = await apiClient.put(`/api/admin/students/${id}`, payload);
  return response.data;
};

// ── Approvals ──────────────────────────────────────────
export const getPendingActions = async () => {
  const res = await apiClient.get("/api/checker/pending");
  return res.data;
};

export const approveAction = async (actionId: string) => {
  const res = await apiClient.post(`/api/checker/approve/${actionId}`);
  return res.data;
};

export const rejectAction = async (actionId: string, reason: string) => {
  const res = await apiClient.post(
    `/api/checker/reject/${actionId}`,
    null,
    { params: { reason } }
  );
  return res.data;
};

// ── Assign Students ────────────────────────────────────
export const getUnassignedStudents = async () => {
  const res = await apiClient.get("/api/admin/students/unassigned");
  return res.data;
};

export const assignStudentToClass = async (
  classId: string,
  studentId: string
) => {
  const res = await apiClient.post(
    `/api/admin/classes/${classId}/students/${studentId}`
  );
  return res.data;
};

export const removeStudentFromClass = async (studentId: string) => {
  const res = await apiClient.delete(
    `/api/admin/classes/students/${studentId}`
  );
  return res.data;
};

// ── Assign Teachers ────────────────────────────────────
export const getUnassignedTeachers = async () => {
  const res = await apiClient.get("/api/admin/teachers/unassigned");
  return res.data;
};

export const assignTeacherToClass = async (
  classId: string,
  teacherId: string
) => {
  const res = await apiClient.post(
    `/api/admin/classes/${classId}/teachers/${teacherId}`
  );
  return res.data;
};

export const removeTeacherFromClass = async (teacherId: string) => {
  const res = await apiClient.delete(
    `/api/admin/classes/teachers/${teacherId}`
  );
  return res.data;
};

// ── Teachers Update ────────────────────────────────────
export const updateTeacher = async (id: string, payload: any) => {
  const response = await apiClient.put(`/api/admin/teachers/${id}`, payload);
  return response.data;
};

// ── Fees ───────────────────────────────────────────────
export const setGradeFee = async (params: any) => {
  const res = await apiClient.post("/api/admin/fees/grade", null, { params });
  return res.data;
};

export const recordPayment = async (params: any) => {
  const res = await apiClient.post("/api/admin/fees/payment", null, { params });
  return res.data;
};

export const getUnpaidFees = async () => {
  const res = await apiClient.get("/api/admin/fees/unpaid");
  return res.data;
};

// ── Promotions ─────────────────────────────────────────
export const submitTermPromotion = async (data: any) => {
  const res = await apiClient.post("/api/maker/promotions", data);
  return res.data;
};

// ── Upload Student Image ───────────────────────────────
// Uses fetch() directly — Axios corrupts binary FormData in React Native

export const uploadStudentImage = async (
  studentId: string,
  image: {
    uri: string;
    fileName?: string | null;
    mimeType?: string | null;
  }
): Promise<any> => {
  const { getItem } = await import("../utils/storage");
  const token = await getItem("accessToken");

  // ✅ Read file as base64 — works for both content:// and file:// URIs
  const base64 = await FileSystem.readAsStringAsync(image.uri, {
  encoding: "base64" as any,   // ✅ bypass the enum
});
  // ✅ Send as JSON with base64 — no multipart, no binary corruption
  const response = await fetch(
    `${BASE_URL}/api/admin/students/${studentId}/image`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        base64Image: base64,
        mimeType: image.mimeType || "image/jpeg",
        fileName: image.fileName || `student_${Date.now()}.jpg`,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const error: any = new Error(data?.message || "Upload failed");
    error.response = { data };
    throw error;
  }

  return data;
};

// ── Score Config ───────────────────────────────────────
export const createScoreConfig = async (data: any) => {
  const res = await apiClient.post("/api/admin/score-config", data);
  return res.data;
};

export const getScoreConfigs = async () => {
  const res = await apiClient.get("/api/admin/score-config");
  return res.data;
};