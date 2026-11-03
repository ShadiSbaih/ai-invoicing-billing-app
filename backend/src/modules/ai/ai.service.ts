import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleGenAI } from "@google/genai";
import type { GenerateContentParameters } from "@google/genai";
import { ApiError } from "../../common/api-error.js";
import { toNumber, utcToday } from "../../common/serialize.js";
import { PrismaService } from "../../database/prisma.service.js";
import { SettingsService } from "../settings/settings.service.js";
import type { PaymentReminderDto, WriteNoteDto } from "../../common/dto.js";
import { parseReceiptWithGemini } from "./receipt-parser.js";

interface ReminderInput {
  tone: string;
  invoice: { number: string; total: number; currency: string; dueDate: Date | null };
  client: { name: string | null; company: string | null };
  company: { name: string };
  daysOverdue: number;
}

@Injectable()
export class AiService {
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
  ) {
    this.model = this.config.get<string>("GEMINI_MODEL") ?? "gemini-3.6-flash";
  }

  async parseReceipt(buffer: Buffer, mimeType: string) {
    return parseReceiptWithGemini(buffer, mimeType, (request) => this.generate(request));
  }

  async businessSummary(userId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { userId },
      include: { client: { select: { name: true } } },
    });
    const today = utcToday();
    const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    const previousMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1));
    const sameMonth = (date: Date, target: Date) => date.getUTCFullYear() === target.getUTCFullYear() && date.getUTCMonth() === target.getUTCMonth();
    const paid = invoices.filter((invoice) => invoice.status === "paid");
    const overdue = invoices.filter((invoice) => invoice.status === "sent" && invoice.dueDate && invoice.dueDate < today);
    const data = {
      revenueThisMonth: paid.filter((invoice) => sameMonth(invoice.paidAt ?? invoice.issueDate, month)).reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
      revenueLastMonth: paid.filter((invoice) => sameMonth(invoice.paidAt ?? invoice.issueDate, previousMonth)).reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
      outstanding: invoices.filter((invoice) => invoice.status !== "paid").reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
      overdueCount: overdue.length,
      overdueTotal: overdue.reduce((sum, invoice) => sum + toNumber(invoice.total), 0),
      topOverdue: overdue.sort((a, b) => toNumber(b.total) - toNumber(a.total)).slice(0, 3).map((invoice) => ({
        client: invoice.client?.name ?? null,
        invoice: invoice.invoiceNumber,
        amount: toNumber(invoice.total),
        daysOverdue: invoice.dueDate ? Math.max(0, Math.floor((today.getTime() - invoice.dueDate.getTime()) / 86_400_000)) : 0,
      })),
    };
    const summary = await this.generate({
      contents: [{ role: "user", parts: [{ text: [
        "You are a friendly financial analyst for a small business owner.",
        "Given this month's billing data (JSON), write a concise 2-3 sentence plain-English summary.",
        "Mention revenue trend vs last month with a percentage if computable, count and dollar total of overdue invoices,",
        "and one actionable suggestion (e.g. follow up with a specific client). Be specific with numbers. No markdown, no bullet points.",
        "", "DATA:", JSON.stringify(data),
      ].join("\n") }] }],
      config: { temperature: 0.5 },
    });
    return { summary: summary.trim(), data };
  }

  async paymentReminder(userId: string, input: PaymentReminderDto) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: input.invoiceId, userId },
      include: { client: { select: { name: true, email: true, company: true } } },
    });
    if (!invoice) throw ApiError.notFound("Invoice not found");
    const settingsResponse = await this.settings.get(userId);
    const companyName = String((settingsResponse.settings as Record<string, unknown>).company_name || "");
    const today = utcToday();
    const daysOverdue = invoice.dueDate ? Math.max(0, Math.floor((today.getTime() - invoice.dueDate.getTime()) / 86_400_000)) : 0;
    const draft = await this.generateReminder({
      tone: input.tone ?? "friendly",
      invoice: { number: invoice.invoiceNumber, total: toNumber(invoice.total), currency: invoice.currency, dueDate: invoice.dueDate },
      client: { name: invoice.client?.name ?? null, company: invoice.client?.company ?? null },
      company: { name: companyName || "" },
      daysOverdue,
    });
    return { draft, meta: { daysOverdue, to: invoice.client?.email ?? null } };
  }

  async writeNote(input: WriteNoteDto) {
    const target = input.kind === "terms"
      ? "professional payment-terms / notes text for the bottom of an invoice"
      : "a concise, professional service description for an invoice line item or summary";
    const contents = [
      `Write ${target}.`,
      input.prompt ? `The user's request: ${input.prompt}` : "",
      "Keep it polished and brief (1-3 sentences). Plain text only, no markdown, no preamble.",
      input.items?.length ? `Line items for context: ${JSON.stringify(input.items)}` : "",
      input.client ? `Client: ${JSON.stringify(input.client)}` : "",
    ].filter(Boolean).join("\n");
    return { text: (await this.generate({ contents: [{ role: "user", parts: [{ text: contents }] }], config: { temperature: 0.7 } })).trim() };
  }

  private async generateReminder(input: ReminderInput) {
    const toneGuide = input.tone === "firm"
      ? "firm but professional — this invoice is significantly overdue"
      : input.tone === "final"
        ? "serious and direct — a final notice before escalation, still courteous"
        : "warm, polite and friendly — a gentle nudge";
    const text = await this.generate({
      contents: [{ role: "user", parts: [{ text: [
        `Write a payment reminder email. Tone: ${toneGuide}.`,
        "Return a short subject line, then a blank line, then the email body.",
        "Use the merchant/company name as the signature. Keep it under 130 words. Plain text, no markdown.",
        "", "CONTEXT:", JSON.stringify(input),
      ].join("\n") }] }],
      config: { temperature: 0.6 },
    });
    const trimmed = text.trim();
    const newline = trimmed.indexOf("\n");
    return newline < 0
      ? { subject: "", body: trimmed }
      : { subject: trimmed.slice(0, newline).replace(/^subject:\s*/i, "").trim(), body: trimmed.slice(newline + 1).trim() };
  }

  private async generate(request: Omit<GenerateContentParameters, "model">): Promise<string> {
    const apiKey = this.config.get<string>("GEMINI_API_KEY");
    if (!apiKey) throw new ApiError(500, "GEMINI_API_KEY is not configured on the server.");
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({ ...request, model: this.model });
    const text = result.text;
    if (!text) throw new Error("Empty response from Gemini");
    return text;
  }
}
