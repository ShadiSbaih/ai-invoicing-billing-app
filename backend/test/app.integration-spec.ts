import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import request from "supertest";

let apiProcess: ChildProcess | undefined;
let apiUrl: string;

async function findPort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not reserve an API test port");
  const { port } = address;
  await new Promise<void>((resolveClose, reject) => server.close((error) => error ? reject(error) : resolveClose()));
  return port;
}

async function waitForApi(): Promise<void> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (apiProcess?.exitCode !== null && apiProcess?.exitCode !== undefined) {
      throw new Error(`Test API exited with code ${apiProcess.exitCode}`);
    }
    try {
      await request(apiUrl).get("/api/health").timeout({ deadline: 500 }).expect(200);
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 200));
    }
  }
  throw new Error(`Test API did not start: ${String(lastError)}`);
}

describe("Nest API compatibility and PostgreSQL flows", () => {
  beforeAll(async () => {
    const port = await findPort();
    apiUrl = `http://127.0.0.1:${port}`;
    apiProcess = spawn(process.execPath, [resolve(__dirname, "../dist/main.js")], {
      env: {
        ...process.env,
        NODE_ENV: "test",
        PORT: String(port),
        DATABASE_URL: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/invoicing_test",
        JWT_SECRET: process.env.JWT_SECRET ?? "test-only-secret-that-is-not-used-in-production",
        CLIENT_ORIGIN: "http://localhost:5173",
      },
      stdio: "ignore",
    });
    await waitForApi();
  }, 30_000);

  afterAll(() => {
    apiProcess?.kill();
  });

  it("preserves the health response and cookie-protected route error envelope", async () => {
    const health = await request(apiUrl).get("/api/health").expect(200);
    expect(health.body).toMatchObject({ status: "ok", db: "connected" });
    expect(typeof health.body.uptime).toBe("number");

    await request(apiUrl).get("/api/clients").expect(401).expect({
      error: { message: "Authentication required" },
    });
  });

  it("validates input and keeps users, invoice totals, and payment reconciliation isolated", async () => {
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const email = `migration-${suffix}@example.test`;
    const otherEmail = `other-${suffix}@example.test`;

    await request(apiUrl)
      .post("/api/auth/register")
      .send({ name: "Invalid", email, password: "short" })
      .expect(400)
      .expect((response) => expect(response.body.error.message).toBeTruthy());

    const register = await request(apiUrl)
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .send({ name: "Migration User", email, password: "password123" })
      .expect(201);
    expect(register.headers["access-control-allow-credentials"]).toBe("true");
    expect(register.body.user).toMatchObject({ email, name: "Migration User" });
    const registerCookie = register.headers["set-cookie"];
    const registerCookieLine = Array.isArray(registerCookie) ? registerCookie[0] : registerCookie;
    if (!registerCookieLine) throw new Error("Registration did not set a session cookie");
    expect(registerCookieLine).toContain("aibm_token=");
    expect(registerCookieLine.toLowerCase()).toContain("httponly");
    const cookie = registerCookieLine.split(";")[0]!;

    await request(apiUrl).get("/api/auth/me").set("Cookie", cookie).expect(200, { user: register.body.user });

    const savedSettings = await request(apiUrl)
      .patch("/api/settings")
      .set("Cookie", cookie)
      .send({ company_name: "Migration Studio", tax_rate: 7.5, invoice_prefix: "TEST-" })
      .expect(200);
    expect(savedSettings.body.settings).toMatchObject({ company_name: "Migration Studio", tax_rate: 7.5, invoice_prefix: "TEST-" });

    const createdClient = await request(apiUrl)
      .post("/api/clients")
      .set("Cookie", cookie)
      .send({ name: "Test Client", email: "" })
      .expect(201);
    expect(createdClient.body.client).toMatchObject({ name: "Test Client", email: "" });

    const createdInvoice = await request(apiUrl)
      .post("/api/invoices")
      .set("Cookie", cookie)
      .send({
        client_id: createdClient.body.client.id,
        status: "sent",
        issue_date: "2026-10-01",
        due_date: "2026-10-15",
        tax_rate: 10,
        discount: 5,
        items: [{ description: "Consulting", quantity: 2, rate: 50 }],
      })
      .expect(201);
    const invoice = createdInvoice.body.invoice;
    expect(invoice.invoice_number).toBe("TEST-0001");
    expect(invoice).toMatchObject({ subtotal: 100, discount: 5, tax_amount: 9.5, total: 104.5, effective_status: "overdue" });

    const createdPayment = await request(apiUrl)
      .post("/api/payments")
      .set("Cookie", cookie)
      .send({ invoiceId: invoice.id, amount: 104.5, method: "Bank transfer" })
      .expect(201);
    const paidInvoice = await request(apiUrl).get(`/api/invoices/${invoice.id}`).set("Cookie", cookie).expect(200);
    expect(paidInvoice.body.invoice).toMatchObject({ status: "paid", effective_status: "paid", total: 104.5 });

    const reports = await request(apiUrl).get("/api/reports").set("Cookie", cookie).expect(200);
    expect(reports.body.totals).toMatchObject({ revenue: 104.5, outstanding: 0, invoiceCount: 1 });
    expect(reports.body.statusBreakdown).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "paid", value: 104.5 }),
    ]));

    await request(apiUrl).delete(`/api/payments/${createdPayment.body.payment.id}`).set("Cookie", cookie).expect(200);
    const reopenedInvoice = await request(apiUrl).get(`/api/invoices/${invoice.id}`).set("Cookie", cookie).expect(200);
    expect(reopenedInvoice.body.invoice).toMatchObject({ status: "sent", effective_status: "overdue" });

    const otherUser = await request(apiUrl)
      .post("/api/auth/register")
      .send({ name: "Other User", email: otherEmail, password: "password123" })
      .expect(201);
    const otherCookieHeader = otherUser.headers["set-cookie"];
    const otherCookieLine = Array.isArray(otherCookieHeader) ? otherCookieHeader[0] : otherCookieHeader;
    if (!otherCookieLine) throw new Error("Second registration did not set a session cookie");
    const otherCookie = otherCookieLine.split(";")[0]!;
    const otherClients = await request(apiUrl).get("/api/clients").set("Cookie", otherCookie).expect(200);
    expect(otherClients.body.clients).toEqual([]);

    await request(apiUrl)
      .post("/api/ai/receipt-parse")
      .set("Cookie", cookie)
      .attach("file", Buffer.from("not a receipt"), { filename: "receipt.txt", contentType: "text/plain" })
      .expect(400)
      .expect((response) => expect(response.body.error.message).toBeTruthy());

    await request(apiUrl)
      .post("/api/ai/receipt-parse")
      .set("Cookie", cookie)
      .attach("file", Buffer.alloc(10 * 1024 * 1024 + 1), { filename: "large-receipt.pdf", contentType: "application/pdf" })
      .expect(400)
      .expect({ error: { message: "File exceeds 10MB limit" } });
  });
});
