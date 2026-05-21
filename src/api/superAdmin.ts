// src/api/superAdmin.ts
import apiClient from "./client";

// ── Schools ────────────────────────────────────────────
export const getAllSchools = async () => {
  const res = await apiClient.get("/api/super-admin/schools");
  return res.data;
};

export const createSchool = async (data: {
  name: string;
  address: string;
  phone: string;
  email: string;
  lga: string;
  state: string;
}) => {
  const res = await apiClient.post(
    "/api/super-admin/schools", data
  );
  return res.data;
};

export const toggleSchoolStatus = async (id: string) => {
  const res = await apiClient.patch(
    `/api/super-admin/schools/${id}/toggle-status`
  );
  return res.data;
};

// ── Admins ─────────────────────────────────────────────
// export const createSchoolAdmin = async (data: {
//   email: string;
//   password: string;
//   schoolId: string;
// }) => {
//   const res = await apiClient.post(
//     "/api/super-admin/admins", data
//   );
//   return res.data;
// };

export const createSchoolAdmin = async (data: {
  email: string;
  password: string;
  schoolId: string;
}) => {
  const res = await apiClient.post(
    "/api/super-admin/admins",
    data  // ← send as JSON body
  );
  return res.data;
};

export const getAdminsBySchool = async (schoolId: string) => {
  const res = await apiClient.get(
    `/api/super-admin/admins/school/${schoolId}`
  );
  return res.data;
};

export const disableAdmin = async (adminId: string) => {
  const res = await apiClient.patch(
    `/api/super-admin/admins/${adminId}/disable`
  );
  return res.data;
};