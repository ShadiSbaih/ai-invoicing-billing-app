import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });
  }

  updateName(id: string, name: string) {
    return this.prisma.user.update({
      where: { id },
      data: { name },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });
  }
}
