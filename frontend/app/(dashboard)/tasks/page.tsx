"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { Task, TaskStatus } from "@/types";
import { useAuthStore } from "@/store/authStore";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { refreshAccessToken, tokenStorage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Spinner } from "@/components/ui/Spinner";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskForm } from "@/components/tasks/TaskForm";

export default function TasksPage() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const { logout } = useAuth();
  const { data, loading, fetchTasks, createTask, updateTask, deleteTask, toggleTask } = useTasks();

  const [bootstrapping, setBootstrapping] = useState(true);
  const [page, setPage] = useState(1);
  const limit = 10;
  const [status, setStatus] = useState<TaskStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState<Task | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const refreshToken = tokenStorage.getRefreshToken();
        if (!accessToken && refreshToken) {
          const newAccessToken = await refreshAccessToken();
          setAccessToken(newAccessToken);
        }
      } catch {
        if (typeof window !== "undefined") window.location.href = "/login";
        return;
      } finally {
        if (!cancelled) setBootstrapping(false);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [accessToken, setAccessToken]);

  const query = useMemo(
    () => ({
      page,
      limit,
      ...(status !== "ALL" ? { status } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {})
    }),
    [page, limit, status, debouncedSearch]
  );

  useEffect(() => {
    if (bootstrapping) return;
    fetchTasks(query).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load tasks"));
  }, [fetchTasks, query, bootstrapping]);

  const totalPages = data?.totalPages ?? 1;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Tasks</h1>
          <p className="mt-1 text-sm text-slate-600">{user ? `Signed in as ${user.name}` : "Your tasks dashboard"}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            className="w-full sm:w-auto"
            variant="secondary"
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Add Task
          </Button>
          <Button className="w-full sm:w-auto" variant="ghost" type="button" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <TaskFilters
          search={search}
          status={status}
          onSearchChange={(v) => {
            setPage(1);
            setSearch(v);
          }}
          onStatusChange={(v) => {
            setPage(1);
            setStatus(v);
          }}
        />
      </div>

      <div className="mt-6">
        {bootstrapping ? (
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <Spinner label="Signing you in..." />
          </div>
        ) : loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <Spinner />
          </div>
        ) : (
          <TaskList
            tasks={data?.data ?? []}
            onEdit={(t) => {
              setEditing(t);
              setModalOpen(true);
            }}
            onDelete={(t) => {
              setDeleting(t);
              setConfirmOpen(true);
            }}
            onToggle={async (t) => {
              try {
                await toggleTask(t.id);
                await fetchTasks(query);
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Toggle failed");
              }
            }}
          />
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          variant="secondary"
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Prev
        </Button>
        <p className="text-center text-sm text-slate-600">
          Page <span className="font-medium text-slate-900">{page}</span> of{" "}
          <span className="font-medium text-slate-900">{totalPages}</span>
        </p>
        <Button
          className="w-full sm:w-auto"
          variant="secondary"
          type="button"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        >
          Next
        </Button>
      </div>

      <Modal open={modalOpen} title={editing ? "Edit task" : "Add task"} onClose={() => setModalOpen(false)}>
        <TaskForm
          initial={editing ?? undefined}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            try {
              if (editing) await updateTask(editing.id, values);
              else await createTask(values);
              setModalOpen(false);
              await fetchTasks(query);
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Save failed");
            }
          }}
        />
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete task?"
        description={deleting ? `This will permanently delete "${deleting.title}".` : undefined}
        confirmText="Delete"
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteTask(deleting.id);
            setConfirmOpen(false);
            setDeleting(null);
            await fetchTasks(query);
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Delete failed");
          }
        }}
      />
    </main>
  );
}

