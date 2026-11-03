import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export class RegisterDto {
  @ApiProperty({ maxLength: 80 }) @Trim() @IsString() @MinLength(1) @MaxLength(80) name!: string;
  @ApiProperty() @Trim() @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty({ minLength: 8, maxLength: 128 }) @IsString() @MinLength(8) @MaxLength(128) password!: string;
  @ApiPropertyOptional({ maxLength: 120 }) @IsOptional() @IsString() @MaxLength(120) companyName?: string;
  @ApiPropertyOptional({ maxLength: 400 }) @IsOptional() @IsString() @MaxLength(400) address?: string;
}

export class LoginDto {
  @ApiProperty() @Trim() @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(128) password!: string;
}

export class ProfileDto {
  @ApiProperty() @Trim() @IsString() @MinLength(1) @MaxLength(80) name!: string;
}

export class ChangePasswordDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(128) currentPassword!: string;
  @ApiProperty({ minLength: 8 }) @IsString() @MinLength(8) @MaxLength(128) newPassword!: string;
}

export class CreateClientDto {
  @ApiProperty() @Trim() @IsString() @MinLength(1) @MaxLength(120) name!: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @ValidateIf((_o, value) => value !== "") @IsEmail() @MaxLength(254) email?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(160) company?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(40) phone?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(400) address?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(2000) notes?: string;
}

export class UpdateClientDto extends PartialType(CreateClientDto) {}

export class CreateCatalogItemDto {
  @ApiProperty() @Trim() @IsString() @MinLength(1) @MaxLength(160) name!: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(500) description?: string;
  @ApiPropertyOptional({ minimum: 0, maximum: 100000000, default: 0 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(100_000_000) rate?: number;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(24) unit?: string;
}

export class UpdateCatalogItemDto extends PartialType(CreateCatalogItemDto) {}

export class CreateInvoiceItemDto {
  @ApiPropertyOptional({ default: "" }) @IsOptional() @Trim() @IsString() @MaxLength(500) description?: string;
  @ApiPropertyOptional({ default: 1 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(1_000_000) quantity?: number;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(100_000_000) rate?: number;
}

export class CreateInvoiceDto {
  @ApiPropertyOptional({ type: String, format: "uuid", nullable: true }) @IsOptional() @ValidateIf((_o, value) => value !== null) @Matches(uuidPattern) client_id?: string | null;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(40) invoice_number?: string;
  @ApiPropertyOptional({ enum: ["draft", "sent", "paid"], default: "draft" }) @IsOptional() @IsEnum(["draft", "sent", "paid"]) status?: string;
  @ApiPropertyOptional({ pattern: "^\\d{4}-\\d{2}-\\d{2}$" }) @IsOptional() @Matches(datePattern) issue_date?: string;
  @ApiPropertyOptional({ pattern: "^\\d{4}-\\d{2}-\\d{2}$" }) @IsOptional() @Matches(datePattern) due_date?: string;
  @ApiPropertyOptional({ default: "USD" }) @IsOptional() @Trim() @IsString() @MaxLength(8) currency?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(100) tax_rate?: number;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(100_000_000) discount?: number;
  @ApiPropertyOptional({ default: "" }) @IsOptional() @Trim() @IsString() @MaxLength(4000) notes?: string;
  @ApiPropertyOptional({ default: "" }) @IsOptional() @Trim() @IsString() @MaxLength(2000) terms?: string;
  @ApiPropertyOptional({ type: [CreateInvoiceItemDto], default: [] }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ValidateNested({ each: true }) @Type(() => CreateInvoiceItemDto) items?: CreateInvoiceItemDto[];
}

export class UpdateInvoiceDto extends PartialType(CreateInvoiceDto) {}

export class SetInvoiceStatusDto {
  @ApiProperty({ enum: ["draft", "sent", "paid"] }) @IsEnum(["draft", "sent", "paid"]) status!: string;
}

export class InvoiceQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() status?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(uuidPattern) client_id?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() search?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() sort?: string;
  @ApiPropertyOptional() @IsOptional() @IsInOrder() order?: string;
}

export class CreateExpenseDto {
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(160) vendor?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(60) category?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(datePattern) expense_date?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(100_000_000) amount?: number;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(8) currency?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(1000) notes?: string;
}

export class UpdateExpenseDto extends PartialType(CreateExpenseDto) {}

export class ExpenseQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional({ pattern: "^\\d{4}-\\d{2}$" }) @IsOptional() @Matches(/^\d{4}-\d{2}$/) month?: string;
}

export class CreatePaymentDto {
  @ApiProperty() @IsUUID() invoiceId!: string;
  @ApiProperty({ minimum: 0.01, maximum: 100000000 }) @Type(() => Number) @IsNumber() @Min(0.01) @Max(100_000_000) amount!: number;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(40) method?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(datePattern) paid_on?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(500) notes?: string;
}

export class UpdateSettingsDto {
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(120) company_name?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(500_000) logo_url?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(400) address?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(160) email?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(40) phone?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(8) currency?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(100) tax_rate?: number;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(12) invoice_prefix?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(32) accent_color?: string;
}

export class PaymentReminderDto {
  @ApiProperty() @IsUUID() invoiceId!: string;
  @ApiPropertyOptional({ enum: ["friendly", "firm", "final"], default: "friendly" }) @IsOptional() @IsEnum(["friendly", "firm", "final"]) tone?: string;
}

export class WriteNoteItemDto {
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() quantity?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() rate?: number;
}

export class WriteNoteClientDto {
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(120) name?: string;
}

export class WriteNoteDto {
  @ApiPropertyOptional({ enum: ["description", "terms"], default: "description" }) @IsOptional() @IsEnum(["description", "terms"]) kind?: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(600) prompt?: string;
  @ApiPropertyOptional({ type: [WriteNoteItemDto] }) @IsOptional() @IsArray() @ArrayMaxSize(100) @ValidateNested({ each: true }) @Type(() => WriteNoteItemDto) items?: WriteNoteItemDto[];
  @ApiPropertyOptional({ type: WriteNoteClientDto }) @IsOptional() @ValidateNested() @Type(() => WriteNoteClientDto) client?: WriteNoteClientDto;
}

function Trim(): PropertyDecorator {
  return Transform(({ value }) => typeof value === "string" ? value.trim() : value);
}

function IsInOrder(): PropertyDecorator {
  return (target, propertyKey) => {
    IsString()(target, propertyKey);
    Matches(/^(asc|desc)$/)(target, propertyKey);
  };
}
