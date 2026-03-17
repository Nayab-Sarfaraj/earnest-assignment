"use client";

import type { Task } from "@/types";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggle
}: {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{task.title}</h3>
            <StatusBadge status={task.status} />
          </div>
          {task.description ? <p className="mt-1 line-clamp-2 text-sm text-slate-600">{task.description}</p> : null}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:flex sm:shrink-0 sm:flex-row sm:items-center">
          <Button className="w-full sm:w-auto" variant="ghost" type="button" onClick={onToggle}>
            Toggle
          </Button>
          <Button className="w-full sm:w-auto" variant="secondary" type="button" onClick={onEdit}>
            Edit
          </Button>
          <Button className="w-full sm:w-auto" variant="danger" type="button" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

