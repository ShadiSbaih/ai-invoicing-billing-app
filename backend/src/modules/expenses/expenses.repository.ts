import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class ExpensesRepository {
  constructor(private readonly prisma: PrismaService) {}
  list(userId: string, filters: { category?: string; month?: string }) {
    const monthStart = filters.month ? new Date(`${filters.month}-01T00:00:00.000Z`) : undefined;
    const monthEnd = monthStart ? new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 1)) : undefined;
    return this.prisma.expense.findMany({
      where: {
        userId,
        ...(filters.category && filters.category !== "all" ? { category: filters.category } : {}),
        ...(monthStart && monthEnd ? { expenseDate: { gte: monthStart, lt: monthEnd } } : {}),
      },
      orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
    });
  }
  totals(userId: string) {
    return this.prisma.expense.aggregate({ where: { userId }, _sum: { amount: true } });
  }
  thisMonthTotal(userId: string, start: Date, end: Date) {
    return this.prisma.expense.aggregate({
      where: { userId, expenseDate: { gte: start, lt: end } },
      _sum: { amount: true },
    });
  }
  categories(userId: string) {
    return this.prisma.expense.findMany({
      where: { userId, category: { not: "" } },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    });
  }
  create(userId: string, data: { vendor: string; category: string; expenseDate?: Date; amount: number; currency: string; notes: string }) {
    return this.prisma.expense.create({ data: { userId, ...data } });
  }
  update(userId: string, id: string, data: Record<string, unknown>) {
    return this.prisma.expense.updateManyAndReturn({ where: { id, userId }, data: { ...data, updatedAt: new Date() } });
  }
  delete(userId: string, id: string) {
    return this.prisma.expense.deleteMany({ where: { id, userId } });
  }
}
