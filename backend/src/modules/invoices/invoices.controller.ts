import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiCreatedJson, ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { CreateInvoiceDto, InvoiceQueryDto, SetInvoiceStatusDto, UpdateInvoiceDto } from "../../common/dto.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { InvoicesService } from "./invoices.service.js";

@ApiTags("invoices") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("invoices")
export class InvoicesController {
  constructor(private readonly invoices: InvoicesService) {}
  @Get() @ApiOkJson(responseSchemas.invoices) list(@CurrentUser() user: PublicUser, @Query() query: InvoiceQueryDto) { return this.invoices.list(user.id, query); }
  @Get(":id") @ApiOkJson(responseSchemas.invoice) get(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string) { return this.invoices.get(user.id, id); }
  @Post() @ApiCreatedJson(responseSchemas.invoice) create(@CurrentUser() user: PublicUser, @Body() input: CreateInvoiceDto) { return this.invoices.create(user.id, input); }
  @Patch(":id") @ApiOkJson(responseSchemas.invoice) update(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string, @Body() input: UpdateInvoiceDto) { return this.invoices.update(user.id, id, input); }
  @Patch(":id/status") @ApiOkJson(responseSchemas.invoice) setStatus(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string, @Body() input: SetInvoiceStatusDto) { return this.invoices.setStatus(user.id, id, input); }
  @Delete(":id") @ApiOkJson(responseSchemas.ok) remove(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string) { return this.invoices.remove(user.id, id); }
}
