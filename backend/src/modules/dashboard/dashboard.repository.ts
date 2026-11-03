import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}
  invoices(userId: string) {
    return this.prisma.invoice.findMany({
      where: { userId },
      include: { client: { select: { name: true, company: true } } },
      orderBy: { createdAt: "desc" },
    });
  }
  clientCount(userId: string) { return this.prisma.client.count({ where: { userId } }); }
}
