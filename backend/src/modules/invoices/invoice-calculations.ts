import type { CreateInvoiceItemDto } from "../../common/dto.js";

interface NormalizedItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
  position: number;
}

export interface InvoiceTotals {
  items: NormalizedItem[];
  subtotal: number;
  discount: number;
  taxAmount: number;
  total: number;
}

function round2(value: number): number {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function computeTotals(items: CreateInvoiceItemDto[], taxRate = 0, discount = 0): InvoiceTotals {
  const normalized = items.map((item, index) => {
    const quantity = Number(item.quantity ?? 1) || 0;
    const rate = Number(item.rate ?? 0) || 0;
    return { description: (item.description ?? "").toString(), quantity, rate, amount: round2(quantity * rate), position: index };
  });
  const subtotal = round2(normalized.reduce((sum, item) => sum + item.amount, 0));
  const normalizedDiscount = Math.min(round2(Number(discount) || 0), subtotal);
  const taxable = round2(subtotal - normalizedDiscount);
  const taxAmount = round2((taxable * (Number(taxRate) || 0)) / 100);
  return { items: normalized, subtotal, discount: normalizedDiscount, taxAmount, total: round2(taxable + taxAmount) };
}
