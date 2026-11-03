import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { ReportsService } from "./reports.service.js";

@ApiTags("reports") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("reports")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}
  @Get() @ApiOkJson(responseSchemas.reports) get(@CurrentUser() user: PublicUser) { return this.reports.get(user.id); }
}
