// src/api/client.ts

import axios from "axios";
import { getItem, removeItem } from "../utils/storage";

const API_BASE_URL = "http://172.20.10.8:8080";
// Example:
// const API_BASE_URL = "http://192.168.0.105:8080";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ ATTACH TOKEN TO EVERY REQUEST
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getItem("accessToken");

      console.log("📦 AXIOS TOKEN:", token);

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    } catch (error) {
      console.log("REQUEST INTERCEPTOR ERROR:", error);
      return config;
    }
  },
  (error) => Promise.reject(error)
);

// ✅ HANDLE EXPIRED TOKEN
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      console.log("⛔ TOKEN EXPIRED");

      await removeItem("accessToken");
      await removeItem("refreshToken");
      await removeItem("userRole");
      await removeItem("schoolId");
    }

    return Promise.reject(error);
  }
);

export default apiClient;

// ✅ TOKEN HELPERS
export const saveTokens = async (
  accessToken: string,
  refreshToken?: string
) => {
  await getItem("accessToken");

  await import("../utils/storage").then(async ({
    setItem,
  }) => {
    await setItem("accessToken", accessToken);

    if (refreshToken) {
      await setItem("refreshToken", refreshToken);
    }
  });
};

export const clearTokens = async () => {
  await removeItem("accessToken");
  await removeItem("refreshToken");
  await removeItem("userRole");
  await removeItem("schoolId");
};