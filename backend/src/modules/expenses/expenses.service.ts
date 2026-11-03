import { Injectable } from "@nestjs/common";
import { ApiError } from "../../common/api-error.js";
import { prismaDate, toApi, toNumber, utcToday } from "../../common/serialize.js";
import type { CreateExpenseDto, ExpenseQueryDto, UpdateExpenseDto } from "../../common/dto.js";
import { ExpensesRepository } from "./expenses.repository.js";

@Injectable()
export class ExpensesService {
  constructor(private readonly repository: ExpensesRepository) {}

  async list(userId: string, query: ExpenseQueryDto) {
    const expenses = await this.repository.list(userId, query);
    const total = await this.repository.totals(userId);
    const today = utcToday();
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
    const thisMonth = await this.repository.thisMonthTotal(userId, start, end);
    const categories = await this.repository.categories(userId);
    return {
      expenses: toApi(expenses),
      totals: { total: toNumber(total._sum.amount), thisMonth: toNumber(thisMonth._sum.amount) },
      categories: categories.map((item) => item.category),
    };
  }

  async create(userId: string, input: CreateExpenseDto) {
    const expense = await this.repository.create(userId, {
      vendor: input.vendor?.trim() ?? "",
      category: input.category?.trim() ?? "General",
      expenseDate: prismaDate(input.expense_date),
      amount: input.amount ?? 0,
      currency: input.currency?.trim() || "USD",
      notes: input.notes?.trim() ?? "",
    });
    return { expense: toApi(expense) };
  }

  async update(userId: string, id: string, input: UpdateExpenseDto) {
    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input)) {
      if (value === undefined) continue;
      data[key === "expense_date" ? "expenseDate" : key] = key === "expense_date" ? prismaDate(value as string) : value;
    }
    if (!Object.keys(data).length) throw ApiError.badRequest("No fields to update");
    const [expense] = await this.repository.update(userId, id, data);
    if (!expense) throw ApiError.notFound("Expense not found");
    return { expense: toApi(expense) };
  }

  async remove(userId: string, id: string) {
    if (!(await this.repository.delete(userId, id)).count) throw ApiError.notFound("Expense not found");
    return { ok: true };
  }
}
