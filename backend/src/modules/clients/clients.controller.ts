import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiCreatedJson, ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { CreateClientDto, UpdateClientDto } from "../../common/dto.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { ClientsService } from "./clients.service.js";

@ApiTags("clients")
@ApiCookieAuth()
@UseGuards(AuthGuard)
@Controller("clients")
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get() @ApiOkJson(responseSchemas.clients) list(@CurrentUser() user: PublicUser) { return this.clients.list(user.id); }
  @Get(":id") @ApiOkJson(responseSchemas.clientDetail) get(@CurrentUser() user: PublicUser, @Param("id", new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string) { return this.clients.get(user.id, id); }
  @Post() @ApiCreatedJson(responseSchemas.client) create(@CurrentUser() user: PublicUser, @Body() input: CreateClientDto) { return this.clients.create(user.id, input); }
  @Patch(":id") @ApiOkJson(responseSchemas.client) update(@CurrentUser() user: PublicUser, @Param("id", new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string, @Body() input: UpdateClientDto) { return this.clients.update(user.id, id, input); }
  @Delete(":id") @ApiOkJson(responseSchemas.ok) remove(@CurrentUser() user: PublicUser, @Param("id", new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string) { return this.clients.remove(user.id, id); }
}
