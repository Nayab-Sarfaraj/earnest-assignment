import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
import { ZodError } from "zod";
import { errorResponse } from "../utils/response";

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body) as unknown;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json(errorResponse("Validation failed", err.flatten().fieldErrors));
      }
      next(err);
    }
  };
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query) as unknown as Request["query"];
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json(errorResponse("Validation failed", err.flatten().fieldErrors));
      }
      next(err);
    }
  };
}

export function validateParams(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params) as unknown as Request["params"];
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json(errorResponse("Validation failed", err.flatten().fieldErrors));
      }
      next(err);
    }
  };
}

