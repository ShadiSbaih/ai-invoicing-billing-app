import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";
import { MulterError } from "multer";
import { Prisma } from "../generated/prisma/client.js";

@Catch()
@Injectable()
export class AppExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  constructor(private readonly production: boolean) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === "string") {
        message = body;
      } else if (body && typeof body === "object") {
        const record = body as Record<string, unknown>;
        message = typeof record.message === "string" ? record.message : message;
        details = record.details ?? (Array.isArray(record.message) ? record.message : undefined);
      }
    } else if (exception instanceof MulterError) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.code === "LIMIT_FILE_SIZE" ? "File exceeds 10MB limit" : exception.message;
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2002") {
        status = HttpStatus.CONFLICT;
        message = "That value is already in use";
        details = exception.meta?.target;
      } else if (exception.code === "P2003") {
        status = HttpStatus.BAD_REQUEST;
        message = "Referenced record does not exist";
      } else if (exception.code === "P2025") {
        status = HttpStatus.NOT_FOUND;
        message = "Record not found";
      }
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }

    const body: { error: { message: string; details?: unknown; stack?: string } } = {
      error: { message },
    };
    if (details !== undefined) body.error.details = details;
    if (!this.production && exception instanceof Error) body.error.stack = exception.stack;
    response.status(status).json(body);
  }
}
