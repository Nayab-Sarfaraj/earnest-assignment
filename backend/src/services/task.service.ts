import { TaskStatus } from "@prisma/client";
import { TaskRepository } from "../repositories/task.repository";
import { AppError } from "../utils/appError";

export class TaskService {
  constructor(private readonly tasks = new TaskRepository()) {}

  async list(input: {
    userId: string;
    page: number;
    limit: number;
    status?: TaskStatus;
    search?: string;
  }) {
    const { total, data } = await this.tasks.listForUser(input);
    const totalPages = Math.max(1, Math.ceil(total / input.limit));
    return { data, total, page: input.page, limit: input.limit, totalPages };
  }

  async create(input: { userId: string; title: string; description?: string; status?: TaskStatus }) {
    return this.tasks.createForUser(input);
  }

  async getById(input: { userId: string; id: string }) {
    const task = await this.tasks.findByIdForUser(input.id, input.userId);
    if (!task) throw new AppError("Task not found", 404);
    return task;
  }

  async update(input: {
    userId: string;
    id: string;
    data: { title?: string; description?: string; status?: TaskStatus };
  }) {
    const existing = await this.tasks.findByIdForUser(input.id, input.userId);
    if (!existing) throw new AppError("Task not found", 404);

    const updated = await this.tasks.updateTask(existing.id, {
      ...(input.data.title !== undefined ? { title: input.data.title } : {}),
      ...(input.data.description !== undefined ? { description: input.data.description } : {}),
      ...(input.data.status !== undefined ? { status: input.data.status } : {})
    });
    return updated;
  }

  async delete(input: { userId: string; id: string }) {
    const existing = await this.tasks.findByIdForUser(input.id, input.userId);
    if (!existing) throw new AppError("Task not found", 404);
    await this.tasks.deleteByIdForUser(existing.id, input.userId);
    return;
  }

  async toggle(input: { userId: string; id: string }) {
    const task = await this.tasks.findByIdForUser(input.id, input.userId);
    if (!task) throw new AppError("Task not found", 404);

    const nextStatus =
      task.status === TaskStatus.PENDING
        ? TaskStatus.IN_PROGRESS
        : task.status === TaskStatus.IN_PROGRESS
          ? TaskStatus.COMPLETED
          : TaskStatus.PENDING;

    return this.tasks.updateTask(task.id, { status: nextStatus });
  }
}

