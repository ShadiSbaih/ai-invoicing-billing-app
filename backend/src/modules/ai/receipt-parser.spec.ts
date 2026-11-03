import { parseReceiptWithGemini } from "./receipt-parser.js";

jest.mock("@google/genai", () => ({
  Type: { OBJECT: "OBJECT", STRING: "STRING", NUMBER: "NUMBER", ARRAY: "ARRAY" },
}));

describe("receipt parsing with a mocked Gemini response", () => {
  it("sends the uploaded receipt to Gemini and validates the returned JSON", async () => {
    const generatedJson = JSON.stringify({
      vendor: "Paper & Pen",
      date: "2026-01-05",
      currency: "USD",
      subtotal: 10,
      tax: 0.5,
      total: 10.5,
      category: "Office",
      notes: "",
      lineItems: [{ description: "Notebook", quantity: 2, rate: 5 }],
    });
    const mockedGemini = jest.fn().mockResolvedValue(generatedJson);
    const receipt = Buffer.from("receipt bytes");

    const result = await parseReceiptWithGemini(receipt, "application/pdf", mockedGemini);

    expect(result).toEqual(JSON.parse(generatedJson));
    expect(mockedGemini).toHaveBeenCalledWith(expect.objectContaining({
      contents: [{ role: "user", parts: expect.arrayContaining([
        { text: expect.stringContaining("accounts-payable assistant") },
        { inlineData: { mimeType: "application/pdf", data: receipt.toString("base64") } },
      ]) }],
      config: expect.objectContaining({ responseMimeType: "application/json", temperature: 0.1 }),
    }));
  });
});
