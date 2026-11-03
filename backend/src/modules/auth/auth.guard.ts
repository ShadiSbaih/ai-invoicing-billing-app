import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import { ApiError } from "../../common/api-error.js";
import { PrismaService } from "../../database/prisma.service.js";
import type { PublicUser } from "./auth.types.js";

interface SessionPayload {
  sub: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const cookieName = this.config.get<string>("COOKIE_NAME") ?? "aibm_token";
    const token = request.cookies?.[cookieName] as string | undefined;
    if (!token) throw ApiError.unauthorized();

    let payload: SessionPayload;
    try {
      payload = await this.jwt.verifyAsync<SessionPayload>(token);
    } catch {
      throw ApiError.unauthorized("Invalid or expired session");
    }

    if (!payload.sub) throw ApiError.unauthorized("Invalid or expired session");
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });
    if (!user) throw ApiError.unauthorized("Session no longer valid");

    request.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.createdAt,
      updated_at: user.updatedAt,
    } satisfies PublicUser;
    return true;
  }
}
