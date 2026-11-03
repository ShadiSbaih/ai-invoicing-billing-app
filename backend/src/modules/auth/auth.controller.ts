import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { ApiCreatedJson, ApiOkJson, responseSchemas } from "../../common/api-response-schemas.js";
import type { Response } from "express";
import { CurrentUser } from "../../common/current-user.decorator.js";
import { ChangePasswordDto, LoginDto, ProfileDto, RegisterDto } from "../../common/dto.js";
import { AuthGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";
import type { PublicUser } from "./auth.types.js";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post("register")
  @ApiCreatedJson(responseSchemas.user)
  @Throttle({ default: { limit: 30, ttl: 15 * 60_000 } })
  async register(@Body() input: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.register(input);
    this.setSession(response, result.token);
    return { user: result.user };
  }

  @Post("login")
  @ApiOkJson(responseSchemas.user)
  @HttpCode(200)
  @Throttle({ default: { limit: 30, ttl: 15 * 60_000 } })
  async login(@Body() input: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(input);
    this.setSession(response, result.token);
    return { user: result.user };
  }

  @Post("logout")
  @ApiOkJson(responseSchemas.ok)
  @HttpCode(200)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(this.cookieName, { ...this.cookieOptions, maxAge: 0 });
    return { ok: true };
  }

  @Get("me")
  @ApiOkJson(responseSchemas.user)
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  me(@CurrentUser() user: PublicUser) {
    return { user };
  }

  @Patch("profile")
  @ApiOkJson(responseSchemas.user)
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  async updateProfile(@CurrentUser() user: PublicUser, @Body() input: ProfileDto) {
    return { user: await this.auth.updateName(user.id, input) };
  }

  @Patch("password")
  @ApiOkJson(responseSchemas.ok)
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 30, ttl: 15 * 60_000 } })
  @ApiCookieAuth()
  changePassword(@CurrentUser() user: PublicUser, @Body() input: ChangePasswordDto) {
    return this.auth.changePassword(user.id, input);
  }

  private get cookieName(): string {
    return this.config.get<string>("COOKIE_NAME") ?? "aibm_token";
  }

  private get cookieOptions() {
    const production = this.config.get<string>("NODE_ENV") === "production";
    return {
      httpOnly: true,
      secure: production,
      sameSite: production ? ("none" as const) : ("lax" as const),
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    };
  }

  private setSession(response: Response, token: string): void {
    response.cookie(this.cookieName, token, this.cookieOptions);
  }
}
