import { prisma } from "./prisma";

export class RefreshTokenRepository {
  async create(data: { token: string; userId: string; expiresAt: Date }) {
    return prisma.refreshToken.create({ data });
  }

  async findByToken(token: string) {
    return prisma.refreshToken.findUnique({ where: { token } });
  }

  async deleteByToken(token: string) {
    return prisma.refreshToken.delete({ where: { token } });
  }

  async deleteByTokenForUser(token: string, userId: string) {
    return prisma.refreshToken.deleteMany({ where: { token, userId } });
  }

  async deleteAllForUser(userId: string) {
    return prisma.refreshToken.deleteMany({ where: { userId } });
  }
}

