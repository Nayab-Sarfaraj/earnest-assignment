import { TaskStatus } from "@prisma/client";
import { prisma } from "./prisma";

export type TaskListParams = {
  userId: string;
  page: number;
  limit: number;
  status?: TaskStatus;
  search?: string;
};

export class TaskRepository {
  async listForUser(params: TaskListParams) {
    const { userId, page, limit, status, search } = params;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(status ? { status } : {}),
      ...(search
        ? {
            title: {
              contains: search,
              mode: "insensitive" as const
            }
          }
        : {})
    };

    const [total, data] = await Promise.all([
      prisma.task.count({ where }),
      prisma.task.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit
      })
    ]);

    return { total, data };
  }

  async createForUser(data: {
    userId: string;
    title: string;
    description?: string;
    status?: TaskStatus;
  }) {
    return prisma.task.create({ data });
  }

  async findByIdForUser(id: string, userId: string) {
    return prisma.task.findFirst({ where: { id, userId } });
  }

  async updateByIdForUser(
    id: string,
    userId: string,
    data: { title?: string; description?: string | null; status?: TaskStatus }
  ) {
    return prisma.task.updateMany({ where: { id, userId }, data });
  }

  async deleteByIdForUser(id: string, userId: string) {
    return prisma.task.deleteMany({ where: { id, userId } });
  }

  async updateTask(id: string, data: { title?: string; description?: string | null; status?: TaskStatus }) {
    return prisma.task.update({ where: { id }, data });
  }
}

