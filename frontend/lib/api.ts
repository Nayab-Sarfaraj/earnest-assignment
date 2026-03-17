import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { useAuthStore, REFRESH_TOKEN_KEY, setAuthCookie } from "@/store/authStore";
import type { ApiResponse } from "@/types";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" }
});

function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setRefreshToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
  else window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  setAuthCookie(Boolean(token));
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshPromise: Promise<string> | null = null;

export async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) throw new Error("Missing refresh token");

    const res = await axios.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(`${baseURL}/auth/refresh`, {
      refreshToken
    });

    if (!res.data.success) throw new Error(res.data.message);
    const accessToken = res.data.data.accessToken;
    const newRefreshToken = res.data.data.refreshToken;
    setRefreshToken(newRefreshToken);
    return accessToken;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;

    if (status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        useAuthStore.getState().setAccessToken(newAccessToken);
        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return api.request(original);
      } catch {
        useAuthStore.getState().clearAuth();
        setRefreshToken(null);
        if (typeof window !== "undefined") window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export const tokenStorage = {
  getRefreshToken,
  setRefreshToken
};

