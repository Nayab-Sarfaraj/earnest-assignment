export type ApiSuccess<T> = { success: true; data: T; message: string };
export type ApiError = { success: false; message: string; errors?: Record<string, unknown> };
export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type PaginatedTasks = {
  data: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

