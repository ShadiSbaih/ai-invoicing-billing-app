import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

if (process.env.NODE_ENV === "production") {
  throw new Error("The demo seed is disabled in production.");
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed the database.");

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString,
    ssl: /(?:localhost|127\.0\.0\.1|\[::1\])/.test(connectionString) ? false : { rejectUnauthorized: false },
  }),
});

async function main(): Promise<void> {
  const email = "alex@timetoprogram.com";
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, name: "Alex Chen", passwordHash: await bcrypt.hash("Test@1234", 12) },
    update: {},
  });
  await prisma.companySettings.upsert({ where: { userId: user.id }, create: { userId: user.id, companyName: "Alex Chen Consulting", email }, update: {} });

  let client = await prisma.client.findFirst({ where: { userId: user.id, email: "hello@northstar.example" } });
  client ??= await prisma.client.create({ data: { userId: user.id, name: "Northstar Studio", company: "Northstar Studio", email: "hello@northstar.example" } });

  let item = await prisma.catalogItem.findFirst({ where: { userId: user.id, name: "Product design" } });
  item ??= await prisma.catalogItem.create({ data: { userId: user.id, name: "Product design", description: "Product design services", rate: 125, unit: "hour" } });

  await prisma.invoice.upsert({
    where: { userId_invoiceNumber: { userId: user.id, invoiceNumber: "DEMO-0001" } },
    create: {
      userId: user.id,
      clientId: client.id,
      invoiceNumber: "DEMO-0001",
      status: "sent",
      issueDate: new Date(Date.UTC(2026, 0, 10)),
      dueDate: new Date(Date.UTC(2026, 1, 9)),
      currency: "USD",
      subtotal: 500,
      total: 500,
      items: { create: [{ description: item.description, quantity: 4, rate: 125, amount: 500, position: 0 }] },
    },
    update: {},
  });

  const existingExpense = await prisma.expense.findFirst({ where: { userId: user.id, vendor: "Demo software subscription", amount: 49 } });
  if (!existingExpense) await prisma.expense.create({ data: { userId: user.id, vendor: "Demo software subscription", category: "Software", amount: 49, currency: "USD" } });
  console.log(`Seeded demo account ${email} without deleting existing records.`);
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
