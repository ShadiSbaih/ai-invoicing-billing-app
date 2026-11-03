import { Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class InvoicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string, where: Prisma.InvoiceWhereInput, orderBy: Prisma.InvoiceOrderByWithRelationInput) {
    return this.prisma.invoice.findMany({
      where: { userId, ...where },
      include: { client: { select: { name: true, company: true } } },
      orderBy: [orderBy, { createdAt: "desc" }],
    });
  }

  find(userId: string, id: string) {
    return this.prisma.invoice.findFirst({
      where: { id, userId },
      include: {
        client: { select: { name: true, email: true, company: true, address: true } },
        items: { orderBy: { position: "asc" } },
      },
    });
  }

  findForUpdate(userId: string, id: string) {
    return this.prisma.invoice.findFirst({
      where: { id, userId },
      include: { items: { orderBy: { position: "asc" } } },
    });
  }

  clientOwnedBy(userId: string, clientId: string) {
    return this.prisma.client.findFirst({ where: { id: clientId, userId }, select: { id: true } });
  }

  create(userId: string, data: Omit<Prisma.InvoiceCreateInput, "user" | "items">, items: Prisma.InvoiceItemCreateWithoutInvoiceInput[]) {
    return this.prisma.invoice.create({
      data: { ...data, user: { connect: { id: userId } }, items: { create: items } },
      select: { id: true },
    });
  }

  async update(userId: string, id: string, data: Prisma.InvoiceUpdateInput, items?: Prisma.InvoiceItemCreateWithoutInvoiceInput[]) {
    return this.prisma.$transaction(async (tx) => {
      await tx.invoice.update({ where: { id, userId }, data: { ...data, updatedAt: new Date() } });
      if (items) {
        await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
        if (items.length) await tx.invoiceItem.createMany({ data: items.map((item) => ({ ...item, invoiceId: id })) });
      }
    });
  }

  setStatus(userId: string, id: string, status: string) {
    return this.prisma.invoice.updateMany({
      where: { id, userId },
      data: { status, paidAt: status === "paid" ? new Date() : null, updatedAt: new Date() },
    });
  }

  delete(userId: string, id: string) {
    return this.prisma.invoice.deleteMany({ where: { id, userId } });
  }
}
