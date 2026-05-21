import apiClient from "./client";

// SUPER ADMIN
export const getSuperAdminDashboard = async () => {
  const response = await apiClient.get("/api/dashboard/super-admin");
  return response.data;
};

// SCHOOL
export const getSchoolDashboard = async () => {
  const response = await apiClient.get("/api/dashboard/school");
  return response.data;
};

// TEACHER
export const getTeacherDashboard = async () => {
  const response = await apiClient.get("/api/dashboard/teacher");
  return response.data;
};

// PARENT
export const getParentDashboard = async () => {
  const response = await apiClient.get("/api/dashboard/parent");
  return response.data;
};