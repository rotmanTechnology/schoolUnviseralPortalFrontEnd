// src/utils/authCallback.ts
// This bridges the API client and AuthContext
// without circular imports

let logoutCallback: (() => void) | null = null;

export const setLogoutCallback = (fn: () => void) => {
  logoutCallback = fn;
};

export const triggerLogout = () => {
  if (logoutCallback) {
    logoutCallback();
  }
};