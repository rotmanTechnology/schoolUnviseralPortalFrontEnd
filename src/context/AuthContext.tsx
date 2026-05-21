// src/context/AuthContext.tsx

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import {
  getItem,
  setItem,
  removeItem,
} from "../utils/storage";

interface AuthUser {
  role: string;
  schoolId: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (
    token: string,
    role: string,
    schoolId: string | null
  ) => Promise<void>;

  logout: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | null>(
    null
  );

// ✅ TOKEN CHECK
const isTokenExpired = (
  token: string
) => {

  try {

    const payload = JSON.parse(
      atob(token.split(".")[1])
    );

    return payload.exp * 1000 < Date.now();

  } catch {

    return true;
  }
};

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  // ✅ LOGOUT
  const logout = async () => {

    console.log("🚪 LOGOUT");

    await removeItem("accessToken");

    await removeItem("refreshToken");

    await removeItem("userRole");

    await removeItem("schoolId");

    setUser(null);
  };

  // ✅ LOAD USER ON START
  useEffect(() => {

    const loadSession = async () => {

      try {

        console.log("🔄 LOADING SESSION");

        const token =
          await getItem("accessToken");

        const role =
          await getItem("userRole");

        const schoolId =
          await getItem("schoolId");

        console.log("📦 TOKEN:", token);

        console.log("📦 ROLE:", role);

        if (
          token &&
          role &&
          !isTokenExpired(token)
        ) {

          setUser({
            role,
            schoolId:
              schoolId || null,
          });

          console.log(
            "✅ SESSION RESTORED"
          );

        } else {

          console.log(
            "⛔ SESSION INVALID"
          );

          await logout();
        }

      } catch (e) {

        console.log(
          "❌ SESSION ERROR:",
          e
        );

      } finally {

        setIsLoading(false);
      }
    };

    loadSession();

  }, []);

  // ✅ LOGIN
  const login = async (
    token: string,
    role: string,
    schoolId: string | null
  ) => {

    console.log("✅ LOGIN SAVING");

    await setItem(
      "accessToken",
      token
    );

    await setItem(
      "userRole",
      role
    );

    await setItem(
      "schoolId",
      schoolId || ""
    );

    setUser({
      role,
      schoolId,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {

  const context =
    useContext(AuthContext);

  if (!context) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};