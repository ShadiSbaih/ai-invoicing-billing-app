import { Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import { ApiError } from "../../common/api-error.js";
import { prismaDate, toApi, toNumber, utcToday } from "../../common/serialize.js";
import type { CreateInvoiceDto, InvoiceQueryDto, SetInvoiceStatusDto, UpdateInvoiceDto } from "../../common/dto.js";
import { SettingsService } from "../settings/settings.service.js";
import { InvoicesRepository } from "./invoices.repository.js";
import { computeTotals } from "./invoice-calculations.js";
import type { InvoiceTotals } from "./invoice-calculations.js";

function effectiveStatus(invoice: { status: string; dueDate: Date | null }): string {
  if (invoice.status === "paid") return "paid";
  if (invoice.status === "sent" && invoice.dueDate && invoice.dueDate < utcToday()) return "overdue";
  return invoice.status;
}

export function serializeInvoice(value: object) {
  const row = value as Record<string, unknown> & { status: string; dueDate: Date | null; client?: Record<string, unknown> | null; items?: unknown[] };
  const { client, items, ...invoice } = row;
  const result = toApi(invoice) as Record<string, unknown>;
  result.effective_status = effectiveStatus(row);
  if (client) {
    if ("name" in client) result.client_name = client.name;
    if ("company" in client) result.client_company = client.company;
    if ("email" in client) result.client_email = client.email;
    if ("address" in client) result.client_address = client.address;
  }
  if (items) result.items = toApi(items);
  return result;
}

@Injectable()
export class InvoicesService {
  constructor(private readonly repository: InvoicesRepository, private readonly settings: SettingsService) {}

  async list(userId: string, query: InvoiceQueryDto) {
    const where: Prisma.InvoiceWhereInput = {};
    const today = utcToday();
    if (query.client_id) where.clientId = query.client_id;
    if (query.status && query.status !== "all") {
      if (query.status === "overdue") where.AND = [{ status: "sent" }, { dueDate: { lt: today } }];
      else if (query.status === "sent") where.AND = [{ status: "sent" }, { OR: [{ dueDate: null }, { dueDate: { gte: today } }] }];
      else where.status = query.status;
    }
    if (query.search) {
      where.OR = [
        { invoiceNumber: { contains: query.search, mode: "insensitive" } },
        { client: { is: { name: { contains: query.search, mode: "insensitive" } } } },
      ];
    }
    const sortMap: Record<string, Prisma.InvoiceOrderByWithRelationInput> = {
      issue_date: { issueDate: query.order === "asc" ? "asc" : "desc" },
      total: { total: query.order === "asc" ? "asc" : "desc" },
      due_date: { dueDate: query.order === "asc" ? "asc" : "desc" },
      created_at: { createdAt: query.order === "asc" ? "asc" : "desc" },
    };
    const rows = await this.repository.list(userId, where, sortMap[query.sort ?? "issue_date"] ?? sortMap.issue_date!);
    return { invoices: rows.map((row) => serializeInvoice(row)) };
  }

  async get(userId: string, id: string) {
    const invoice = await this.repository.find(userId, id);
    if (!invoice) throw ApiError.notFound("Invoice not found");
    return { invoice: serializeInvoice(invoice) };
  }

  async create(userId: string, input: CreateInvoiceDto) {
    if (input.client_id && !(await this.repository.clientOwnedBy(userId, input.client_id))) {
      throw ApiError.notFound("Client not found");
    }
    const items = input.items ?? [];
    const totals = computeTotals(items, input.tax_rate ?? 0, input.discount ?? 0);
    const status = input.status ?? "draft";
    const invoiceNumber = input.invoice_number?.trim() || await this.settings.nextInvoiceNumber(userId);
    const itemData = this.itemData(totals.items);
    const created = await this.repository.create(userId, {
      invoiceNumber,
      status,
      issueDate: prismaDate(input.issue_date),
      dueDate: prismaDate(input.due_date) ?? null,
      currency: input.currency?.trim() || "USD",
      taxRate: input.tax_rate ?? 0,
      discount: totals.discount,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      total: totals.total,
      notes: input.notes?.trim() ?? "",
      terms: input.terms?.trim() ?? "",
      paidAt: status === "paid" ? new Date() : null,
      ...(input.client_id ? { client: { connect: { id: input.client_id } } } : {}),
    }, itemData);
    return this.get(userId, created.id).then(({ invoice }) => ({ invoice }));
  }

  async update(userId: string, id: string, input: UpdateInvoiceDto) {
    const existing = await this.repository.findForUpdate(userId, id);
    if (!existing) throw ApiError.notFound("Invoice not found");
    if (input.client_id && !(await this.repository.clientOwnedBy(userId, input.client_id))) {
      throw ApiError.notFound("Client not found");
    }

    const taxRate = input.tax_rate ?? toNumber(existing.taxRate);
    const discount = input.discount ?? toNumber(existing.discount);
    let totals: InvoiceTotals | undefined;
    if (input.items) totals = computeTotals(input.items, taxRate, discount);
    else if (input.tax_rate !== undefined || input.discount !== undefined) {
      totals = computeTotals(existing.items.map((item) => ({
        description: item.description,
        quantity: toNumber(item.quantity),
        rate: toNumber(item.rate),
      })), taxRate, discount);
    }

    const data: Prisma.InvoiceUpdateInput = {};
    if (input.client_id !== undefined) data.client = input.client_id ? { connect: { id: input.client_id } } : { disconnect: true };
    if (input.invoice_number !== undefined) data.invoiceNumber = input.invoice_number;
    if (input.status !== undefined) {
      data.status = input.status;
      data.paidAt = input.status === "paid" ? new Date() : null;
    }
    if (input.issue_date !== undefined) data.issueDate = prismaDate(input.issue_date);
    if (input.due_date !== undefined) data.dueDate = prismaDate(input.due_date) ?? null;
    if (input.currency !== undefined) data.currency = input.currency;
    if (input.notes !== undefined) data.notes = input.notes;
    if (input.terms !== undefined) data.terms = input.terms;
    if (totals) {
      data.taxRate = taxRate;
      data.discount = totals.discount;
      data.subtotal = totals.subtotal;
      data.taxAmount = totals.taxAmount;
      data.total = totals.total;
    }
    await this.repository.update(userId, id, data, input.items && totals ? this.itemData(totals.items) : undefined);
    return this.get(userId, id);
  }

  async setStatus(userId: string, id: string, input: SetInvoiceStatusDto) {
    if (!(await this.repository.setStatus(userId, id, input.status)).count) throw ApiError.notFound("Invoice not found");
    return this.get(userId, id);
  }

  async remove(userId: string, id: string) {
    if (!(await this.repository.delete(userId, id)).count) throw ApiError.notFound("Invoice not found");
    return { ok: true };
  }

  private itemData(items: InvoiceTotals["items"]) {
    return items.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      rate: item.rate,
      amount: item.amount,
      position: item.position,
    }));
  }
}
