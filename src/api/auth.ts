// src/api/auth.ts

import apiClient, {
  saveTokens,
  clearTokens,
} from "./client";

import {
  setItem,
  removeItem,
} from "../utils/storage";

import {
  AuthResponse,
  LoginRequest,
} from "../types";

// ✅ LOGIN
export const loginApi = async (
  data: LoginRequest
): Promise<AuthResponse> => {

  const response = await apiClient.post(
    "/api/auth/login",
    data
  );

  const result: AuthResponse = response.data;

  console.log("✅ LOGIN RESPONSE:", result);

  // SAVE TOKENS
  await saveTokens(
    result.accessToken,
    result.refreshToken
  );

  // SAVE USER INFO
  await setItem("userRole", result.role);

  await setItem(
    "schoolId",
    result.schoolId ?? ""
  );

  return result;
};

// ✅ LOGOUT
export const logoutApi = async (
  refreshToken: string
) => {

  try {

    await apiClient.post(
      "/api/auth/logout",
      null,
      {
        params: { token: refreshToken },
      }
    );

  } catch (e) {

    console.log("Logout API error:", e);

  } finally {

    await clearTokens();
  }
};

// ✅ EMAIL VERIFICATION
export const sendVerificationEmailApi =
  async (email: string) => {

    const response = await apiClient.post(
      "/api/auth/send-verification",
      null,
      {
        params: { email },
      }
    );

    return response.data;
  };

export const verifyEmailApi = async (
  token: string
) => {

  const response = await apiClient.post(
    "/api/auth/verify-email",
    { token }
  );

  return response.data;
};

// ✅ PASSWORD RESET
export const forgotPasswordApi =
  async (email: string) => {

    const response = await apiClient.post(
      "/api/auth/forgot-password",
      { email }
    );

    return response.data;
  };

export const resetPasswordApi = async (
  token: string,
  newPassword: string
) => {

  const response = await apiClient.post(
    "/api/auth/reset-password",
    {
      token,
      newPassword,
    }
  );

  return response.data;
};