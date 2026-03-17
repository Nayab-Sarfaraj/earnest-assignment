"use client";

import type { Task } from "@/types";
import { TaskCard } from "./TaskCard";

export function TaskList({
  tasks,
  onEdit,
  onDelete,
  onToggle
}: {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggle: (task: Task) => void;
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h3 className="text-sm font-semibold">No tasks yet</h3>
        <p className="mt-1 text-sm text-slate-600">Create your first task to get started.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} onEdit={() => onEdit(t)} onDelete={() => onDelete(t)} onToggle={() => onToggle(t)} />
      ))}
    </div>
  );
}

