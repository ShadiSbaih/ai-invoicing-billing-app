import { Module } from "@nestjs/common";
import { UserThrottlerGuard } from "../../common/throttling.guard.js";
import { SettingsModule } from "../settings/settings.module.js";
import { AiController } from "./ai.controller.js";
import { AiService } from "./ai.service.js";

@Module({ imports: [SettingsModule], controllers: [AiController], providers: [AiService, UserThrottlerGuard] })
export class AiModule {}
