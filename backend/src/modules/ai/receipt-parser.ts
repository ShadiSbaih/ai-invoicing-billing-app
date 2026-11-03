import { Type } from "@google/genai";
import type { GenerateContentParameters } from "@google/genai";
import { z } from "zod";

const receiptResponseSchema = {
  type: Type.OBJECT,
  required: ["vendor", "total", "lineItems"],
  properties: {
    vendor: { type: Type.STRING, description: "Merchant / vendor name" },
    date: { type: Type.STRING, description: "ISO date YYYY-MM-DD if visible, else empty" },
    currency: { type: Type.STRING, description: "3-letter code like USD, else empty" },
    subtotal: { type: Type.NUMBER },
    tax: { type: Type.NUMBER },
    total: { type: Type.NUMBER },
    category: { type: Type.STRING, description: "Expense category e.g. Meals, Software, Travel" },
    notes: { type: Type.STRING },
    lineItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["description", "quantity", "rate"],
        properties: {
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          rate: { type: Type.NUMBER, description: "Unit price" },
        },
      },
    },
  },
};

const receiptValidator = z.object({
  vendor: z.string().default(""),
  date: z.string().default(""),
  currency: z.string().default(""),
  subtotal: z.number().default(0),
  tax: z.number().default(0),
  total: z.number().default(0),
  category: z.string().default(""),
  notes: z.string().default(""),
  lineItems: z.array(z.object({
    description: z.string().default(""),
    quantity: z.coerce.number().default(1),
    rate: z.coerce.number().default(0),
  })).default([]),
});

type GeminiTextGenerator = (request: Omit<GenerateContentParameters, "model">) => Promise<string>;

export async function parseReceiptWithGemini(
  buffer: Buffer,
  mimeType: string,
  generate: GeminiTextGenerator,
) {
  const prompt = [
    "You are an accounts-payable assistant. Extract structured data from this receipt or invoice image/PDF.",
    "Return the vendor, date, currency, each line item (description, quantity, unit rate), subtotal, tax, and grand total.",
    "If a value is not visible, use an empty string or 0. Quantities default to 1 when not shown.",
    "Suggest a sensible expense category.",
  ].join("\n");
  const text = await generate({
    contents: [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType, data: buffer.toString("base64") } }] }],
    config: { responseMimeType: "application/json", responseSchema: receiptResponseSchema, temperature: 0.1 },
  });
  return receiptValidator.parse(JSON.parse(text));
}
