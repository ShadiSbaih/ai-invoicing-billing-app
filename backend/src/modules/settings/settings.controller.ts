import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { UpdateSettingsDto } from "../../common/dto.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { SettingsService } from "./settings.service.js";

@ApiTags("settings") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("settings")
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}
  @Get() @ApiOkJson(responseSchemas.settings) get(@CurrentUser() user: PublicUser) { return this.settings.get(user.id); }
  @Patch() @ApiOkJson(responseSchemas.settings) update(@CurrentUser() user: PublicUser, @Body() input: UpdateSettingsDto) { return this.settings.update(user.id, input); }
}
