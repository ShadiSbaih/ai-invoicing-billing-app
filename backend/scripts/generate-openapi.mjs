import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

process.env.GENERATE_OPENAPI = "true";
process.env.DATABASE_URL ??= "postgresql://postgres:postgres@127.0.0.1:5432/openapi";
process.env.JWT_SECRET ??= "openapi-generation-only-secret";

const { AppModule } = await import("../dist/app.module.js");
const app = await NestFactory.create(AppModule, { logger: false, bodyParser: false });
app.setGlobalPrefix("api");
await app.init();
const document = SwaggerModule.createDocument(
  app,
  new DocumentBuilder()
    .setTitle("AI Invoicing & Billing API")
    .setDescription("Cookie-authenticated invoice and billing API")
    .setVersion("1.0.0")
    .addCookieAuth("aibm_token")
    .build(),
);
const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.generated");
await mkdir(directory, { recursive: true });
await writeFile(path.join(directory, "openapi.json"), `${JSON.stringify(document, null, 2)}
`);
await app.close();
