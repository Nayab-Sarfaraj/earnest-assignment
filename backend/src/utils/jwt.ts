import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { JwtPayload } from "../types/auth";

export function signAccessToken(payload: JwtPayload) {
  const expiresIn = env.JWT_ACCESS_EXPIRES_IN as unknown as Exclude<SignOptions["expiresIn"], undefined>;
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET as Secret, options);
}

export function signRefreshToken(payload: JwtPayload) {
  const expiresIn = env.JWT_REFRESH_EXPIRES_IN as unknown as Exclude<SignOptions["expiresIn"], undefined>;
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET as Secret, options);
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET as Secret) as JwtPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET as Secret) as JwtPayload;
}

