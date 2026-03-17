import type { PropsWithChildren } from "react";
import type { TaskStatus } from "@/types";

const styles: Record<TaskStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
  COMPLETED: "bg-green-100 text-green-800 border-green-200"
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={["inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold", styles[status]].join(" ")}>
      {status.replace("_", " ")}
    </span>
  );
}

