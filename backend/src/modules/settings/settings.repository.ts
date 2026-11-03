import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class SettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  ensure(userId: string) {
    return this.prisma.companySettings.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }

  update(userId: string, data: Record<string, unknown>) {
    return this.prisma.companySettings.upsert({
      where: { userId },
      create: { userId, ...data },
      update: { ...data, updatedAt: new Date() },
    });
  }

  nextInvoiceNumber(userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.companySettings.upsert({
        where: { userId },
        create: { userId },
        update: {},
        select: { userId: true },
      });
      const settings = await tx.companySettings.update({
        where: { userId: current.userId },
        data: { nextSeq: { increment: 1 }, updatedAt: new Date() },
        select: { invoicePrefix: true, nextSeq: true },
      });
      return `${settings.invoicePrefix}${String(settings.nextSeq - 1).padStart(4, "0")}`;
    });
  }
}
