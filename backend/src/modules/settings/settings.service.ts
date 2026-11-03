import { Injectable } from "@nestjs/common";
import { toApi } from "../../common/serialize.js";
import type { UpdateSettingsDto } from "../../common/dto.js";
import { SettingsRepository } from "./settings.repository.js";

@Injectable()
export class SettingsService {
  constructor(private readonly repository: SettingsRepository) {}

  async get(userId: string) {
    return { settings: toApi(await this.repository.ensure(userId)) };
  }

  async update(userId: string, input: UpdateSettingsDto) {
    const fieldNames: Record<string, string> = {
      company_name: "companyName",
      logo_url: "logoUrl",
      tax_rate: "taxRate",
      invoice_prefix: "invoicePrefix",
      accent_color: "accentColor",
    };
    const fields = Object.fromEntries(
      Object.entries(input)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => [fieldNames[key] ?? key, value]),
    );
    if (!Object.keys(fields).length) return this.get(userId);
    return { settings: toApi(await this.repository.update(userId, fields)) };
  }

  nextInvoiceNumber(userId: string): Promise<string> {
    return this.repository.nextInvoiceNumber(userId);
  }
}
