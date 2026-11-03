import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcrypt";
import type { SignOptions } from "jsonwebtoken";
import { ApiError } from "../../common/api-error.js";
import { PrismaService } from "../../database/prisma.service.js";
import type { ChangePasswordDto, LoginDto, ProfileDto, RegisterDto } from "../../common/dto.js";
import { AuthRepository } from "./auth.repository.js";
import type { PublicUser } from "./auth.types.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(input: RegisterDto): Promise<{ user: PublicUser; token: string }> {
    const email = input.email.trim().toLowerCase();
    if (await this.repository.findByEmail(email)) throw ApiError.conflict("Email already registered");

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { name: input.name.trim(), email, passwordHash },
        select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
      });
      await tx.companySettings.create({
        data: {
          userId: created.id,
          ...(input.companyName || input.address
            ? { companyName: input.companyName?.trim() ?? "", address: input.address?.trim() ?? "", email }
            : {}),
        },
      });
      return created;
    });

    return { user: this.serializeUser(user), token: await this.makeToken(user.id) };
  }

  async login(input: LoginDto): Promise<{ user: PublicUser; token: string }> {
    const record = await this.repository.findByEmail(input.email.trim().toLowerCase());
    if (!record || !(await bcrypt.compare(input.password, record.passwordHash))) {
      throw ApiError.unauthorized("Invalid credentials");
    }
    return {
      user: this.serializeUser(record),
      token: await this.makeToken(record.id),
    };
  }

  async updateName(userId: string, input: ProfileDto): Promise<PublicUser> {
    return this.serializeUser(await this.repository.updateName(userId, input.name.trim()));
  }

  async changePassword(userId: string, input: ChangePasswordDto): Promise<{ ok: true }> {
    const record = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!record) throw ApiError.unauthorized("Session no longer valid");
    if (!(await bcrypt.compare(input.currentPassword, record.passwordHash))) {
      throw ApiError.unauthorized("Current password is incorrect");
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await bcrypt.hash(input.newPassword, 12) },
    });
    return { ok: true };
  }

  async makeToken(userId: string): Promise<string> {
    const expiresIn = this.config.get<string>("JWT_EXPIRES_IN") ?? "7d";
    return this.jwt.signAsync({ sub: userId }, { expiresIn: expiresIn as SignOptions["expiresIn"] });
  }

  private serializeUser(user: {
    id: string;
    email: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.createdAt,
      updated_at: user.updatedAt,
    };
  }
}
