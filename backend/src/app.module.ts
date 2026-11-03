import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { GlobalThrottlerGuard } from "./common/throttling.guard.js";
import { validateEnvironment } from "./config/environment.js";
import { PrismaModule } from "./database/prisma.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { ClientsModule } from "./modules/clients/clients.module.js";
import { InvoicesModule } from "./modules/invoices/invoices.module.js";
import { ItemsModule } from "./modules/items/items.module.js";
import { PaymentsModule } from "./modules/payments/payments.module.js";
import { ExpensesModule } from "./modules/expenses/expenses.module.js";
import { DashboardModule } from "./modules/dashboard/dashboard.module.js";
import { ReportsModule } from "./modules/reports/reports.module.js";
import { SettingsModule } from "./modules/settings/settings.module.js";
import { AiModule } from "./modules/ai/ai.module.js";
import { HealthModule } from "./modules/health/health.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    PrismaModule,
    AuthModule,
    ClientsModule,
    InvoicesModule,
    ItemsModule,
    PaymentsModule,
    ExpensesModule,
    DashboardModule,
    ReportsModule,
    SettingsModule,
    AiModule,
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: GlobalThrottlerGuard }],
})
export class AppModule {}
