import { Injectable } from "@nestjs/common";
import { toNumber, utcToday } from "../../common/serialize.js";
import { ReportsRepository } from "./reports.repository.js";

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(date: Date): string {
  return date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
}

function sameMonth(date: Date, month: Date): boolean {
  return date.getUTCFullYear() === month.getUTCFullYear() && date.getUTCMonth() === month.getUTCMonth();
}

function daysBetween(later: Date, earlier: Date): number {
  return Math.floor((Date.UTC(later.getUTCFullYear(), later.getUTCMonth(), later.getUTCDate()) - Date.UTC(earlier.getUTCFullYear(), earlier.getUTCMonth(), earlier.getUTCDate())) / 86_400_000);
}

@Injectable()
export class ReportsService {
  constructor(private readonly repository: ReportsRepository) {}

  async get(userId: string) {
    const [invoices, expenses] = await Promise.all([
      this.repository.invoices(userId),
      this.repository.expenses(userId),
    ]);
    const today = utcToday();
    const paid = invoices.filter((invoice) => invoice.status === "paid");
    const sent = invoices.filter((invoice) => invoice.status === "sent");
    const revenue = paid.reduce((sum, invoice) => sum + toNumber(invoice.total), 0);
    const expenseTotal = expenses.reduce((sum, expense) => sum + toNumber(expense.amount), 0);

    const monthly = Array.from({ length: 6 }, (_, index) => {
      const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + index, 1));
      return {
        label: monthLabel(month),
        ym: monthKey(month),
        revenue: paid.filter((invoice) => sameMonth(invoice.paidAt ?? invoice.issueDate, month)).reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        expenses: expenses.filter((expense) => sameMonth(expense.expenseDate, month)).reduce((sum, expense) => sum + toNumber(expense.amount), 0),
      };
    });

    const aging = { current: 0, d30: 0, d60: 0, d90: 0, d90plus: 0 };
    for (const invoice of sent) {
      const amount = toNumber(invoice.total);
      if (!invoice.dueDate || invoice.dueDate >= today) aging.current += amount;
      else {
        const days = daysBetween(today, invoice.dueDate);
        if (days <= 30) aging.d30 += amount;
        else if (days <= 60) aging.d60 += amount;
        else if (days <= 90) aging.d90 += amount;
        else aging.d90plus += amount;
      }
    }

    const byClient = new Map<string, { id: string; name: string; billed: number; paid: number }>();
    for (const invoice of invoices) {
      if (!invoice.client) continue;
      const entry = byClient.get(invoice.client.id) ?? { id: invoice.client.id, name: invoice.client.name, billed: 0, paid: 0 };
      const total = toNumber(invoice.total);
      entry.billed += total;
      if (invoice.status === "paid") entry.paid += total;
      byClient.set(invoice.client.id, entry);
    }

    const breakdown = {
      draft: 0,
      sent: 0,
      overdue: 0,
      paid: 0,
    };
    for (const invoice of invoices) {
      const amount = toNumber(invoice.total);
      if (invoice.status === "draft") breakdown.draft += amount;
      else if (invoice.status === "paid") breakdown.paid += amount;
      else if (invoice.status === "sent" && invoice.dueDate && invoice.dueDate < today) breakdown.overdue += amount;
      else if (invoice.status === "sent") breakdown.sent += amount;
    }

    return {
      totals: {
        revenue,
        expenses: expenseTotal,
        netProfit: Math.round((revenue - expenseTotal) * 100) / 100,
        outstanding: invoices.filter((invoice) => invoice.status !== "paid").reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        invoiceCount: invoices.length,
      },
      monthly,
      aging: [
        { bucket: "Current", value: aging.current },
        { bucket: "1-30d", value: aging.d30 },
        { bucket: "31-60d", value: aging.d60 },
        { bucket: "61-90d", value: aging.d90 },
        { bucket: "90d+", value: aging.d90plus },
      ],
      topClients: [...byClient.values()].sort((a, b) => b.billed - a.billed).slice(0, 5),
      statusBreakdown: [
        { name: "Draft", value: breakdown.draft, key: "draft" },
        { name: "Sent", value: breakdown.sent, key: "sent" },
        { name: "Overdue", value: breakdown.overdue, key: "overdue" },
        { name: "Paid", value: breakdown.paid, key: "paid" },
      ],
    };
  }
}
