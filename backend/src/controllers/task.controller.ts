import type { Request, Response, NextFunction } from "express";
import type { TaskStatus } from "@prisma/client";
import { TaskService } from "../services/task.service";
import { AppError } from "../utils/appError";
import { successResponse } from "../utils/response";

export class TaskController {
  constructor(private readonly tasks = new TaskService()) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);

      const { page, limit, status, search } = req.query as unknown as {
        page: number;
        limit: number;
        status?: TaskStatus;
        search?: string;
      };

      const result = await this.tasks.list({
        userId,
        page,
        limit,
        ...(status !== undefined ? { status } : {}),
        ...(search !== undefined ? { search } : {})
      });
      res.status(200).json(successResponse(result, "Tasks fetched"));
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);

      const { title, description, status } = req.body as {
        title: string;
        description?: string;
        status?: TaskStatus;
      };
      const task = await this.tasks.create({
        userId,
        title,
        ...(description !== undefined ? { description } : {}),
        ...(status !== undefined ? { status } : {})
      });
      res.status(201).json(successResponse(task, "Task created"));
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);

      const { id } = req.params as { id: string };
      const task = await this.tasks.getById({ userId, id });
      res.status(200).json(successResponse(task, "Task fetched"));
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);
      const { id } = req.params as { id: string };

      const { title, description, status } = req.body as {
        title?: string;
        description?: string;
        status?: TaskStatus;
      };
      const task = await this.tasks.update({
        userId,
        id,
        data: {
          ...(title !== undefined ? { title } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(status !== undefined ? { status } : {})
        }
      });
      res.status(200).json(successResponse(task, "Task updated"));
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);

      const { id } = req.params as { id: string };
      await this.tasks.delete({ userId, id });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  toggle = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);

      const { id } = req.params as { id: string };
      const task = await this.tasks.toggle({ userId, id });
      res.status(200).json(successResponse(task, "Task toggled"));
    } catch (err) {
      next(err);
    }
  };
}

