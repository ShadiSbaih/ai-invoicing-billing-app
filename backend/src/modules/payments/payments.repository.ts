import { Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      include: { invoice: { include: { client: { select: { name: true } } } } },
      orderBy: [{ paidOn: "desc" }, { createdAt: "desc" }],
    });
  }

  totals(userId: string, start: Date, end: Date) {
    return this.prisma.payment.aggregate({
      where: { userId },
      _sum: { amount: true },
    }).then(async (total) => ({
      total: total._sum.amount,
      thisMonth: (await this.prisma.payment.aggregate({
        where: { userId, paidOn: { gte: start, lt: end } },
        _sum: { amount: true },
      }))._sum.amount,
    }));
  }

  findInvoice(userId: string, invoiceId: string) {
    return this.prisma.invoice.findFirst({ where: { id: invoiceId, userId }, select: { id: true, total: true, status: true, paidAt: true } });
  }

  create(userId: string, invoiceId: string, data: { amount: number; method: string; paidOn?: Date; notes: string }) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({ data: { userId, invoiceId, ...data } });
      await this.reconcile(tx, invoiceId);
      return payment;
    });
  }

  async delete(userId: string, paymentId: string) {
    const existing = await this.prisma.payment.findFirst({ where: { id: paymentId, userId }, select: { invoiceId: true } });
    if (!existing) return false;
    await this.prisma.$transaction(async (tx) => {
      await tx.payment.delete({ where: { id: paymentId } });
      await this.reconcile(tx, existing.invoiceId);
    });
    return true;
  }

  private async reconcile(tx: Prisma.TransactionClient, invoiceId: string): Promise<void> {
    const [invoice, paid] = await Promise.all([
      tx.invoice.findUnique({ where: { id: invoiceId }, select: { total: true, status: true } }),
      tx.payment.aggregate({ where: { invoiceId }, _sum: { amount: true } }),
    ]);
    if (!invoice) return;
    const paidAmount = Number(paid._sum.amount ?? 0);
    const totalAmount = Number(invoice.total);
    const data = paidAmount >= totalAmount && totalAmount > 0
      ? { status: "paid", paidAt: new Date() }
      : invoice.status === "paid"
        ? { status: "sent", paidAt: null }
        : {};
    await tx.invoice.update({ where: { id: invoiceId }, data: { ...data, updatedAt: new Date() } });
  }
}
