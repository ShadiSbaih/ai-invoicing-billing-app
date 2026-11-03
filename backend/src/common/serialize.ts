import type { Prisma } from "../generated/prisma/client.js";

function snakeCase(value: string): string {
  return value.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  if (value && typeof value === "object" && "toNumber" in value) {
    const decimal = value as { toNumber: () => number };
    return decimal.toNumber();
  }
  return 0;
}

export function toApi<T>(value: T, property = ""): unknown {
  if (value instanceof Date) {
    return property.endsWith("_date") || property === "paid_on"
      ? value.toISOString().slice(0, 10)
      : value.toISOString();
  }
  if (value && typeof value === "object" && "toNumber" in value) {
    return toNumber(value);
  }
  if (Array.isArray(value)) return value.map((item) => toApi(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, field]) => {
        const apiKey = snakeCase(key);
        return [apiKey, toApi(field, apiKey)];
      }),
    );
  }
  return value;
}

export function asApiRecord<T extends object>(value: T): Record<string, unknown> {
  return toApi(value) as Record<string, unknown>;
}

export function prismaDate(date?: string | null): Date | undefined {
  if (!date) return undefined;
  return new Date(`${date}T00:00:00.000Z`);
}

export function utcToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function asPrismaDecimal(value: number): Prisma.Decimal {
  return value as unknown as Prisma.Decimal;
}
