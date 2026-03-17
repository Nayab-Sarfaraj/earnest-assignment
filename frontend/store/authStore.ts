import { create } from "zustand";
import type { User } from "@/types";

type AuthState = {
  accessToken: string | null;
  user: User | null;
  setAuth: (input: { accessToken: string; user: User }) => void;
  setAccessToken: (accessToken: string | null) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setAuth: ({ accessToken, user }) => set({ accessToken, user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearAuth: () => set({ accessToken: null, user: null })
}));

export const REFRESH_TOKEN_KEY = "refreshToken";
export const AUTH_COOKIE_KEY = "tms_auth";

export function setAuthCookie(present: boolean) {
  if (typeof document === "undefined") return;
  if (present) {
    document.cookie = `${AUTH_COOKIE_KEY}=1; path=/; samesite=lax`;
  } else {
    document.cookie = `${AUTH_COOKIE_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax`;
  }
}

