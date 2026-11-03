import { Injectable } from "@nestjs/common";
import { ApiError } from "../../common/api-error.js";
import { toApi, toNumber } from "../../common/serialize.js";
import type { CreateClientDto, UpdateClientDto } from "../../common/dto.js";
import { ClientsRepository } from "./clients.repository.js";

@Injectable()
export class ClientsService {
  constructor(private readonly repository: ClientsRepository) {}

  async list(userId: string) {
    const rows = await this.repository.list(userId);
    return {
      clients: rows.map((row) => {
        const { invoices, ...client } = row;
        return {
          ...toApi(client) as object,
          invoice_count: invoices.length,
          total_billed: invoices.reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
          outstanding: invoices.filter((invoice) => invoice.status !== "paid").reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
        };
      }),
    };
  }

  async get(userId: string, id: string) {
    const client = await this.repository.find(userId, id);
    if (!client) throw ApiError.notFound("Client not found");
    const { invoices, ...details } = client;
    const totalBilled = invoices.reduce((sum, invoice) => sum + toNumber(invoice.total), 0);
    const outstanding = invoices.filter((invoice) => invoice.status !== "paid").reduce((sum, invoice) => sum + toNumber(invoice.total), 0);
    return {
      client: toApi(details),
      invoices: toApi(invoices.map((invoice) => ({ ...invoice, total: toNumber(invoice.total) }))),
      stats: { totalBilled, outstanding, count: invoices.length },
    };
  }

  async create(userId: string, input: CreateClientDto) {
    const client = await this.repository.create(userId, {
      name: input.name.trim(),
      email: input.email?.trim() ?? "",
      company: input.company?.trim() ?? "",
      phone: input.phone?.trim() ?? "",
      address: input.address?.trim() ?? "",
      notes: input.notes?.trim() ?? "",
    });
    return { client: toApi(client) };
  }

  async update(userId: string, id: string, input: UpdateClientDto) {
    const data = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
    if (!Object.keys(data).length) throw ApiError.badRequest("No fields to update");
    const [client] = await this.repository.update(userId, id, data);
    if (!client) throw ApiError.notFound("Client not found");
    return { client: toApi(client) };
  }

  async remove(userId: string, id: string) {
    const result = await this.repository.delete(userId, id);
    if (!result.count) throw ApiError.notFound("Client not found");
    return { ok: true };
  }
}
