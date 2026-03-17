import { prisma } from "./prisma";

export class UserRepository {
  async create(data: { email: string; password: string; name: string }) {
    return prisma.user.create({
      data,
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true }
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true }
    });
  }
}

