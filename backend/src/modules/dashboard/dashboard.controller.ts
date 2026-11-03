import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { DashboardService } from "./dashboard.service.js";

@ApiTags("dashboard") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("dashboard")
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}
  @Get() @ApiOkJson(responseSchemas.dashboard) get(@CurrentUser() user: PublicUser) { return this.dashboard.get(user.id); }
}
