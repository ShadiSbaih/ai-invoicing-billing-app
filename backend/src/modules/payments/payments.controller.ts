import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiCreatedJson, ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { CreatePaymentDto } from "../../common/dto.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { PaymentsService } from "./payments.service.js";

@ApiTags("payments") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("payments")
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}
  @Get() @ApiOkJson(responseSchemas.payments) list(@CurrentUser() user: PublicUser) { return this.payments.list(user.id); }
  @Post() @ApiCreatedJson(responseSchemas.paymentCreated) create(@CurrentUser() user: PublicUser, @Body() input: CreatePaymentDto) { return this.payments.create(user.id, input); }
  @Delete(":id") @ApiOkJson(responseSchemas.ok) remove(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string) { return this.payments.remove(user.id, id); }
}
