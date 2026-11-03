import "reflect-metadata";
import cookieParser from "cookie-parser";
import express from "express";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";
import { AppExceptionFilter } from "./common/app-exception.filter.js";
import { validationPipe } from "./common/validation.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const config = app.get(ConfigService);
  const isProduction = config.get("NODE_ENV") === "production";
  const origins = (config.get<string>("CLIENT_ORIGIN") ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.setGlobalPrefix("api");
  app.getHttpAdapter().getInstance().set("trust proxy", 1);
  app.use(express.json({ limit: "12mb" }));
  app.use(express.urlencoded({ extended: true, limit: "12mb" }));
  app.use(cookieParser());
  app.enableCors({
    credentials: true,
    origin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
  });
  app.useGlobalPipes(validationPipe);
  app.useGlobalFilters(new AppExceptionFilter(isProduction));
  app.enableShutdownHooks();

  const swagger = new DocumentBuilder()
    .setTitle("AI Invoicing & Billing API")
    .setDescription("Cookie-authenticated invoice and billing API")
    .setVersion("1.0.0")
    .addCookieAuth(config.get<string>("COOKIE_NAME") ?? "aibm_token")
    .build();
  const document = SwaggerModule.createDocument(app, swagger);
  SwaggerModule.setup("api/docs", app, document, { jsonDocumentUrl: "api/openapi.json" });

  const port = config.get<number>("PORT") ?? 8001;
  await app.listen(port, "0.0.0.0");
  if (!isProduction) console.log(`Nest API listening on http://localhost:${port}/api`);
}

void bootstrap();
