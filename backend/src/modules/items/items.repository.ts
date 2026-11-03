import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";

@Injectable()
export class ItemsRepository {
  constructor(private readonly prisma: PrismaService) {}
  list(userId: string) { return this.prisma.catalogItem.findMany({ where: { userId }, orderBy: { name: "asc" } }); }
  create(userId: string, data: { name: string; description: string; rate: number; unit: string }) { return this.prisma.catalogItem.create({ data: { userId, ...data } }); }
  update(userId: string, id: string, data: Record<string, unknown>) { return this.prisma.catalogItem.updateManyAndReturn({ where: { id, userId }, data: { ...data, updatedAt: new Date() } }); }
  delete(userId: string, id: string) { return this.prisma.catalogItem.deleteMany({ where: { id, userId } }); }
}
