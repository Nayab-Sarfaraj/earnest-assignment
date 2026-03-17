import { TaskStatus } from "@prisma/client";
import { z } from "zod";

export const taskValidators = {
  listQuery: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.nativeEnum(TaskStatus).optional(),
    search: z.string().max(100).optional()
  }),
  idParam: z.object({
    id: z.string().uuid("Invalid task ID")
  }),
  create: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    status: z.nativeEnum(TaskStatus).optional()
  }),
  update: z
    .object({
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      status: z.nativeEnum(TaskStatus).optional()
    })
    .refine((v) => Object.keys(v).length > 0, { message: "At least one field must be provided" })
};

