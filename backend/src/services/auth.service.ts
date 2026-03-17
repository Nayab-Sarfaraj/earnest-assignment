import { UserRepository } from "../repositories/user.repository";
import { RefreshTokenRepository } from "../repositories/refreshToken.repository";
import { AppError } from "../utils/appError";
import { comparePassword, hashPassword } from "../utils/bcrypt";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";

const REFRESH_TOKEN_EXPIRES_DAYS = 7;

export class AuthService {
  constructor(
    private readonly users = new UserRepository(),
    private readonly refreshTokens = new RefreshTokenRepository()
  ) {}

  async register(input: { name: string; email: string; password: string }) {
    const existing = await this.users.findByEmail(input.email);
    if (existing) throw new AppError("Email already in use", 409);

    const hashed = await hashPassword(input.password);
    const user = await this.users.create({ email: input.email, password: hashed, name: input.name });

    const payload = { sub: user.id, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
    await this.refreshTokens.create({ token: refreshToken, userId: user.id, expiresAt });

    return { accessToken, refreshToken, user };
  }

  async login(input: { email: string; password: string }) {
    const userRecord = await this.users.findByEmail(input.email);
    if (!userRecord) throw new AppError("Invalid email or password", 401);

    const ok = await comparePassword(input.password, userRecord.password);
    if (!ok) throw new AppError("Invalid email or password", 401);

    const user = { id: userRecord.id, email: userRecord.email, name: userRecord.name, createdAt: userRecord.createdAt, updatedAt: userRecord.updatedAt };
    const payload = { sub: user.id, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
    await this.refreshTokens.create({ token: refreshToken, userId: user.id, expiresAt });

    return { accessToken, refreshToken, user };
  }

  async refresh(input: { refreshToken: string }) {
    let payload: { sub: string; email: string };
    try {
      payload = verifyRefreshToken(input.refreshToken);
    } catch {
      throw new AppError("Invalid refresh token", 401);
    }

    const tokenRecord = await this.refreshTokens.findByToken(input.refreshToken);
    if (!tokenRecord) {
      await this.refreshTokens.deleteAllForUser(payload.sub);
      throw new AppError("Refresh token reuse detected", 401);
    }
    if (tokenRecord.expiresAt.getTime() < Date.now()) throw new AppError("Refresh token expired", 401);
    if (tokenRecord.userId !== payload.sub) throw new AppError("Refresh token invalid", 401);

    const accessToken = signAccessToken({ sub: payload.sub, email: payload.email });

    await this.refreshTokens.deleteByToken(input.refreshToken);

    const refreshToken = signRefreshToken({ sub: payload.sub, email: payload.email });
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
    await this.refreshTokens.create({ token: refreshToken, userId: payload.sub, expiresAt });

    return { accessToken, refreshToken };
  }

  async logout(input: { userId: string; refreshToken: string }) {
    const result = await this.refreshTokens.deleteByTokenForUser(input.refreshToken, input.userId);
    if (result.count === 0) throw new AppError("Refresh token not found", 404);
    return;
  }
}

