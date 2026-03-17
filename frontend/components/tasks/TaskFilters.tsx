"use client";

import type { TaskStatus } from "@/types";
import { Input } from "@/components/ui/Input";

export function TaskFilters({
  search,
  status,
  onSearchChange,
  onStatusChange
}: {
  search: string;
  status: TaskStatus | "ALL";
  onSearchChange: (v: string) => void;
  onStatusChange: (v: TaskStatus | "ALL") => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="w-full sm:max-w-sm">
        <Input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search tasks..." />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-600">Status</span>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as TaskStatus | "ALL")}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        >
          <option value="ALL">All</option>
          <option value="PENDING">PENDING</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>
    </div>
  );
}

