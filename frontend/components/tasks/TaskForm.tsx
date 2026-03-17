"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Task, TaskStatus } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const schema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional()
});

type FormValues = z.infer<typeof schema>;

export function TaskForm({
  initial,
  onSubmit,
  onCancel
}: {
  initial?: Task;
  onSubmit: (values: { title: string; description?: string; status?: TaskStatus }) => Promise<void> | void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? { title: initial.title, description: initial.description ?? "", status: initial.status }
      : { title: "", description: "", status: "PENDING" }
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit({
          title: values.title,
          ...(values.description !== undefined ? { description: values.description } : {}),
          ...(values.status !== undefined ? { status: values.status } : {})
        });
      })}
    >
      <div>
        <label className="mb-1 block text-sm font-medium">Title</label>
        <Input placeholder="e.g. Prepare weekly report" {...register("title")} />
        {errors.title ? <p className="mt-1 text-xs text-red-600">{errors.title.message}</p> : null}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <Input placeholder="Optional details..." {...register("description")} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Status</label>
        <select
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          {...register("status")}
        >
          <option value="PENDING">PENDING</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" type="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}

