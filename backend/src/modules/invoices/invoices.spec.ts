import { describe, expect, it } from "@jest/globals";
import { computeTotals } from "./invoice-calculations.js";

describe("invoice totals", () => {
  it("rounds line items, caps discounts at subtotal, then calculates tax", () => {
    const result = computeTotals([
      { description: "Design", quantity: 2, rate: 12.345 },
      { description: "Review", quantity: 1, rate: 5 },
    ], 10, 100);

    expect(result).toEqual({
      items: [
        { description: "Design", quantity: 2, rate: 12.345, amount: 24.69, position: 0 },
        { description: "Review", quantity: 1, rate: 5, amount: 5, position: 1 },
      ],
      subtotal: 29.69,
      discount: 29.69,
      taxAmount: 0,
      total: 0,
    });
  });
});
