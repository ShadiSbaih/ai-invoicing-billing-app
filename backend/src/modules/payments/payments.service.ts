import { Injectable } from "@nestjs/common";
import { ApiError } from "../../common/api-error.js";
import { prismaDate, toApi, toNumber, utcToday } from "../../common/serialize.js";
import type { CreatePaymentDto } from "../../common/dto.js";
import { PaymentsRepository } from "./payments.repository.js";

@Injectable()
export class PaymentsService {
  constructor(private readonly repository: PaymentsRepository) {}

  async list(userId: string) {
    const today = utcToday();
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
    const [rows, totals] = await Promise.all([this.repository.list(userId), this.repository.totals(userId, start, end)]);
    return {
      payments: rows.map((payment) => {
        const { invoice, ...row } = payment;
        return {
        ...toApi(row) as object,
        invoice_number: invoice.invoiceNumber,
        invoice_total: toNumber(invoice.total),
        client_name: invoice.client?.name ?? null,
      }; }),
      totals: { total: toNumber(totals.total), thisMonth: toNumber(totals.thisMonth) },
    };
  }

  async create(userId: string, input: CreatePaymentDto) {
    const invoice = await this.repository.findInvoice(userId, input.invoiceId);
    if (!invoice) throw ApiError.notFound("Invoice not found");
    const payment = await this.repository.create(userId, input.invoiceId, {
      amount: input.amount,
      method: input.method?.trim() ?? "",
      paidOn: prismaDate(input.paid_on),
      notes: input.notes?.trim() ?? "",
    });
    return { payment: { ...toApi(payment) as object, amount: toNumber(payment.amount) } };
  }

  async remove(userId: string, id: string) {
    if (!(await this.repository.delete(userId, id))) throw ApiError.notFound("Payment not found");
    return { ok: true };
  }
}
