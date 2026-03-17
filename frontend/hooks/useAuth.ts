"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, tokenStorage } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { ApiResponse, User } from "@/types";
import type { AxiosError } from "axios";

type AuthPayload = { accessToken: string; refreshToken: string; user: User };

function getApiErrorMessage(err: unknown, fallback: string) {
  const axiosErr = err as AxiosError<ApiResponse<unknown>>;
  const status = axiosErr?.response?.status;
  const data = axiosErr?.response?.data;

  if (data && typeof data === "object" && "success" in data && data.success === false) {
    const msg = (data as ApiResponse<unknown>).message;
    if (typeof msg === "string" && msg.trim().length > 0) return msg;
  }

  if (status === 401) return "Invalid email or password";
  if (status === 409) return "Email already in use";

  return err instanceof Error && err.message ? err.message : fallback;
}

export function useAuth() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  async function login(input: { email: string; password: string }) {
    try {
      const res = await api.post<ApiResponse<AuthPayload>>("/auth/login", input);
      if (!res.data.success) throw new Error(res.data.message);
      setAuth({ accessToken: res.data.data.accessToken, user: res.data.data.user });
      tokenStorage.setRefreshToken(res.data.data.refreshToken);
      toast.success("Logged in");
      router.push("/tasks");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Invalid credentials"));
    }
  }

  async function register(input: { name: string; email: string; password: string }) {
    try {
      const res = await api.post<ApiResponse<AuthPayload>>("/auth/register", input);
      if (!res.data.success) throw new Error(res.data.message);
      setAuth({ accessToken: res.data.data.accessToken, user: res.data.data.user });
      tokenStorage.setRefreshToken(res.data.data.refreshToken);
      toast.success("Account created");
      router.push("/tasks");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Registration failed"));
    }
  }

  async function logout() {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) await api.post("/auth/logout", { refreshToken });
    } catch {
    } finally {
      clearAuth();
      tokenStorage.setRefreshToken(null);
      router.push("/login");
    }
  }

  return { login, register, logout };
}

