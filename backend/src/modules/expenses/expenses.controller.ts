import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiCreatedJson, ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { CreateExpenseDto, ExpenseQueryDto, UpdateExpenseDto } from "../../common/dto.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { ExpensesService } from "./expenses.service.js";

@ApiTags("expenses") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("expenses")
export class ExpensesController {
  constructor(private readonly expenses: ExpensesService) {}
  @Get() @ApiOkJson(responseSchemas.expenses) list(@CurrentUser() user: PublicUser, @Query() query: ExpenseQueryDto) { return this.expenses.list(user.id, query); }
  @Post() @ApiCreatedJson(responseSchemas.expense) create(@CurrentUser() user: PublicUser, @Body() input: CreateExpenseDto) { return this.expenses.create(user.id, input); }
  @Patch(":id") @ApiOkJson(responseSchemas.expense) update(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string, @Body() input: UpdateExpenseDto) { return this.expenses.update(user.id, id, input); }
  @Delete(":id") @ApiOkJson(responseSchemas.ok) remove(@CurrentUser() user: PublicUser, @Param("id", ParseUUIDPipe) id: string) { return this.expenses.remove(user.id, id); }
}
