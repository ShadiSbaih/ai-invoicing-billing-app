import { Injectable } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { Request } from "express";

@Injectable()
export class GlobalThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.path.startsWith("/api/ai/")) return true;
    return super.shouldSkip(context);
  }
}

@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  // Mirrors ThrottlerGuard's request signature so this guard can use its configured fallback.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected getTracker(request: Record<string, any>): Promise<string> {
    const user = (request as { user?: { id?: string } }).user;
    return user?.id ? Promise.resolve(`user:${user.id}`) : super.getTracker(request);
  }
}
