import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}
  invoices(userId: string) {
    return this.prisma.invoice.findMany({
      where: { userId },
      include: { client: { select: { id: true, name: true } } },
    });
  }
  expenses(userId: string) {
    return this.prisma.expense.findMany({ where: { userId }, select: { amount: true, expenseDate: true } });
  }
}
