import { BadRequestException, ValidationPipe } from "@nestjs/common";
import type { ValidationError } from "class-validator";

function flattenErrors(errors: ValidationError[], prefix: string[] = []): Array<Record<string, unknown>> {
  return errors.flatMap((error) => {
    const path = [...prefix, error.property];
    const own = Object.values(error.constraints ?? {}).map((message) => ({
      code: "invalid_value",
      path,
      message,
    }));
    return [...own, ...flattenErrors(error.children ?? [], path)];
  });
}

export const validationPipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: false,
  exceptionFactory: (errors) =>
    new BadRequestException({
      message: "Validation failed",
      details: flattenErrors(errors),
    }),
});
