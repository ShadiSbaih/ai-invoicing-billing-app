import { Injectable } from "@nestjs/common";
import { toNumber, utcToday } from "../../common/serialize.js";
import { serializeInvoice } from "../invoices/invoices.service.js";
import { DashboardRepository } from "./dashboard.repository.js";

function monthStart(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function sameMonth(date: Date, month: Date): boolean {
  return date.getUTCFullYear() === month.getUTCFullYear() && date.getUTCMonth() === month.getUTCMonth();
}

@Injectable()
export class DashboardService {
  constructor(private readonly repository: DashboardRepository) {}

  async get(userId: string) {
    const [invoices, clientCount] = await Promise.all([
      this.repository.invoices(userId),
      this.repository.clientCount(userId),
    ]);
    const today = utcToday();
    const currentMonth = monthStart(today);
    const paid = invoices.filter((invoice) => invoice.status === "paid");
    const overdue = invoices.filter((invoice) => invoice.status === "sent" && invoice.dueDate && invoice.dueDate < today);
    const revenueSeries = Array.from({ length: 6 }, (_, index) => {
      const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + index, 1));
      const monthInvoices = paid.filter((invoice) => sameMonth(invoice.paidAt ?? invoice.issueDate, month));
      return {
        label: month.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
        ym: monthKey(month),
        revenue: monthInvoices.reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        count: monthInvoices.length,
      };
    });
    return {
      stats: {
        totalRevenue: paid.reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        outstanding: invoices.filter((invoice) => invoice.status !== "paid").reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        paidThisMonth: paid.filter((invoice) => sameMonth(invoice.paidAt ?? invoice.issueDate, currentMonth)).reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        overdueCount: overdue.length,
        overdueTotal: overdue.reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        invoiceCount: invoices.length,
        clientCount,
      },
      revenueSeries,
      recentInvoices: invoices.slice(0, 5).map((invoice) => serializeInvoice(invoice)),
    };
  }
}
