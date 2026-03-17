import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/appError";
import { errorResponse } from "../utils/response";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(errorResponse(err.message));
  }

  if (err instanceof ZodError) {
    return res.status(400).json(errorResponse("Validation failed", err.flatten().fieldErrors));
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json(errorResponse("A record with this value already exists"));
    }
    if (err.code === "P2025") {
      return res.status(404).json(errorResponse("Record not found"));
    }
    return res.status(400).json(errorResponse("A database error occurred"));
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json(errorResponse("Database validation error"));
  }

  return res.status(500).json(errorResponse("Internal server error"));
}

