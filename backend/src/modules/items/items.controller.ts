import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiCreatedJson, ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { CreateCatalogItemDto, UpdateCatalogItemDto } from "../../common/dto.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { ItemsService } from "./items.service.js";

@ApiTags("items") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("items")
export class ItemsController {
  constructor(private readonly items: ItemsService) {}
  @Get() @ApiOkJson(responseSchemas.items) list(@CurrentUser() user: PublicUser) { return this.items.list(user.id); }
  @Post() @ApiCreatedJson(responseSchemas.item) create(@CurrentUser() user: PublicUser, @Body() input: CreateCatalogItemDto) { return this.items.create(user.id, input); }
  @Patch(":id") @ApiOkJson(responseSchemas.item) update(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string, @Body() input: UpdateCatalogItemDto) { return this.items.update(user.id, id, input); }
  @Delete(":id") @ApiOkJson(responseSchemas.ok) remove(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string) { return this.items.remove(user.id, id); }
}
