import type { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { AppError } from "../utils/appError";
import { successResponse } from "../utils/response";

export class AuthController {
  constructor(private readonly auth = new AuthService()) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password } = req.body as { name: string; email: string; password: string };
      const result = await this.auth.register({ name, email, password });
      res.status(201).json(successResponse(result, "Registered"));
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body as { email: string; password: string };
      const result = await this.auth.login({ email, password });
      res.status(200).json(successResponse(result, "Logged in"));
    } catch (err) {
      next(err);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body as { refreshToken: string };
      const result = await this.auth.refresh({ refreshToken });
      res.status(200).json(successResponse(result, "Token refreshed"));
    } catch (err) {
      next(err);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body as { refreshToken: string };
      const userId = req.user?.id;
      if (!userId) throw new AppError("Unauthorized", 401);

      await this.auth.logout({ userId, refreshToken });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}

