import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError";
import { verifyAccessToken } from "../utils/jwt";

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header) throw new AppError("Unauthorized", 401);

    const [type, token] = header.split(" ");
    if (type !== "Bearer" || !token) throw new AppError("Unauthorized", 401);

    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    next(new AppError("Unauthorized", 401));
  }
}

