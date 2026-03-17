"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { ApiResponse, PaginatedTasks, Task, TaskStatus } from "@/types";

export function useTasks() {
  const [data, setData] = useState<PaginatedTasks | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchTasks = useCallback(
    async (params: { page: number; limit: number; status?: TaskStatus; search?: string }) => {
      setLoading(true);
      try {
        const res = await api.get<ApiResponse<PaginatedTasks>>("/tasks", { params });
        if (!res.data.success) throw new Error(res.data.message);
        setData(res.data.data);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const createTask = useCallback(async (input: { title: string; description?: string; status?: TaskStatus }) => {
    const res = await api.post<ApiResponse<Task>>("/tasks", input);
    if (!res.data.success) throw new Error(res.data.message);
    toast.success("Task created");
    return res.data.data;
  }, []);

  const updateTask = useCallback(
    async (id: string, input: { title?: string; description?: string; status?: TaskStatus }) => {
      const res = await api.patch<ApiResponse<Task>>(`/tasks/${id}`, input);
      if (!res.data.success) throw new Error(res.data.message);
      toast.success("Task updated");
      return res.data.data;
    },
    []
  );

  const deleteTask = useCallback(async (id: string) => {
    await api.delete(`/tasks/${id}`);
    toast.success("Task deleted");
  }, []);

  const toggleTask = useCallback(async (id: string) => {
    const res = await api.patch<ApiResponse<Task>>(`/tasks/${id}/toggle`);
    if (!res.data.success) throw new Error(res.data.message);
    toast.success("Status updated");
    return res.data.data;
  }, []);

  return { data, loading, fetchTasks, createTask, updateTask, deleteTask, toggleTask };
}

