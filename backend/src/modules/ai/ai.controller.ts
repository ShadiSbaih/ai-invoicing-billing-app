import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import { Throttle } from "@nestjs/throttler";
import { UserThrottlerGuard } from "../../common/throttling.guard.js";
import multer from "multer";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { PaymentReminderDto, WriteNoteDto } from "../../common/dto.js";
import { ApiError } from "../../common/api-error.js";
import type { PublicUser } from "../auth/auth.types.js";
import { AuthGuard } from "../auth/auth.guard.js";
import { AiService } from "./ai.service.js";

const maxUploadBytes = 10 * 1024 * 1024;
const acceptedMimeTypes = new Set([
  "application/pdf", "image/png", "image/jpeg", "image/jpg", "image/webp", "image/heic", "image/heif",
]);

@ApiTags("ai") @ApiCookieAuth() @UseGuards(AuthGuard) @Controller("ai")
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post("receipt-parse")
  @HttpCode(200)
  @ApiOkJson(responseSchemas.receiptParse)
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @ApiConsumes("multipart/form-data")
  @ApiBody({ schema: { type: "object", properties: { file: { type: "string", format: "binary" } }, required: ["file"] } })
  @UseInterceptors(FileInterceptor("file", {
    storage: multer.memoryStorage(),
    limits: { fileSize: maxUploadBytes, files: 1 },
    fileFilter: (_request, file, callback) => {
      if (!acceptedMimeTypes.has(file.mimetype)) return callback(new BadRequestException("Upload a PDF or image (PNG/JPG/WEBP)"), false);
      callback(null, true);
    },
  }))
  async receiptParse(@UploadedFile() file: Express.Multer.File | undefined) {
    if (!file) throw ApiError.badRequest("No file uploaded");
    return { result: await this.ai.parseReceipt(file.buffer, file.mimetype) };
  }

  @Post("business-summary")
  @HttpCode(200)
  @ApiOkJson(responseSchemas.businessSummary)
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  businessSummary(@CurrentUser() user: PublicUser) { return this.ai.businessSummary(user.id); }

  @Post("payment-reminder")
  @HttpCode(200)
  @ApiOkJson(responseSchemas.paymentReminder)
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  paymentReminder(@CurrentUser() user: PublicUser, @Body() input: PaymentReminderDto) { return this.ai.paymentReminder(user.id, input); }

  @Post("write-note")
  @HttpCode(200)
  @ApiOkJson(responseSchemas.writeNote)
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  writeNote(@Body() input: WriteNoteDto) { return this.ai.writeNote(input); }
}
