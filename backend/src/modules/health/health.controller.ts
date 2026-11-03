import { Controller, Get } from "@nestjs/common";
import { ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { PrismaService } from "../../database/prisma.service.js";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkJson(responseSchemas.health)
  async status() {
    let db = "connected";
    try {
      await this.prisma.user.findFirst({ select: { id: true } });
    } catch {
      db = "disconnected";
    }
    return { status: "ok", uptime: process.uptime(), db, timestamp: new Date().toISOString() };
  }
}
