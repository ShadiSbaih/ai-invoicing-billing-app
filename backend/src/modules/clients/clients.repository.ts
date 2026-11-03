import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class ClientsRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.client.findMany({
      where: { userId },
      include: {
        invoices: {
          where: { userId },
          select: { id: true, total: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  find(userId: string, id: string) {
    return this.prisma.client.findFirst({
      where: { id, userId },
      include: {
        invoices: {
          where: { userId },
          select: {
            id: true,
            invoiceNumber: true,
            status: true,
            issueDate: true,
            dueDate: true,
            total: true,
            currency: true,
            createdAt: true,
          },
          orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
        },
      },
    });
  }

  create(userId: string, data: { name: string; email: string; company: string; phone: string; address: string; notes: string }) {
    return this.prisma.client.create({ data: { userId, ...data } });
  }

  update(userId: string, id: string, data: Record<string, unknown>) {
    return this.prisma.client.updateManyAndReturn({
      where: { id, userId },
      data: { ...data, updatedAt: new Date() },
    });
  }

  delete(userId: string, id: string) {
    return this.prisma.client.deleteMany({ where: { id, userId } });
  }
}
