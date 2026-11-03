import { plainToInstance, Transform } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Min, validateSync } from "class-validator";

class EnvironmentVariables {
  @IsOptional()
  @IsIn(["development", "test", "production"])
  NODE_ENV = "development";

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  PORT = 8001;

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  JWT_SECRET!: string;

  @IsOptional()
  @IsString()
  JWT_EXPIRES_IN = "7d";

  @IsOptional()
  @IsString()
  COOKIE_NAME = "aibm_token";

  @IsOptional()
  @IsString()
  CLIENT_ORIGIN = "http://localhost:5173";

  @IsOptional()
  @IsString()
  GEMINI_API_KEY = "";

  @IsOptional()
  @IsString()
  GEMINI_MODEL = "gemini-3.6-flash";
}

export function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const result = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(result, { skipMissingProperties: false });
  if (errors.length > 0) {
    const keys = errors.map((error) => error.property).join(", ");
    throw new Error(`Invalid environment configuration: ${keys}`);
  }
  return result;
}
