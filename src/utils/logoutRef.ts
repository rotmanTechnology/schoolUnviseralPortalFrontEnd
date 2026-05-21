// src/utils/logoutRef.ts
// A stable ref that holds the logout function
// so it can be called from anywhere without stale closures

import { createRef } from "react";

export const logoutRef = {
  current: null as (() => Promise<void>) | null,
};

export const callLogout = async () => {
  if (logoutRef.current) {
    await logoutRef.current();
  }
};