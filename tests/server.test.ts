import { afterAll, beforeAll, describe, expect, it } from "vitest";
import http from "node:http";
import { createPactPiServer } from "../server/index";

let server: http.Server;
let baseUrl = "";

beforeAll(async () => {
  server = createPactPiServer({ apiKey: "", sandbox: true });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Failed to bind server");
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("PactPi API Server (Pi Platform v2 Bridge)", () => {
  it("reports healthy sandbox simulation mode", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const json = (await res.json()) as Record<string, unknown>;
    expect(json.ok).toBe(true);
    expect(json.mode).toBe("SANDBOX_SIMULATION");
  });

  it("completes idempotent approve -> complete -> incomplete recovery handshake", async () => {
    const a1 = await fetch(`${baseUrl}/api/pi/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: "pi_test_001", amountPi: 5.5, memo: "Split test" })
    });
    expect(a1.status).toBe(200);

    const a2 = await fetch(`${baseUrl}/api/pi/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: "pi_test_001", amountPi: 5.5 })
    });
    const a2Json = (await a2.json()) as Record<string, unknown>;
    expect(a2Json.idempotent).toBe(true);

    const c1 = await fetch(`${baseUrl}/api/pi/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: "pi_test_001", txid: "tx_abc123456", amountPi: 5.5 })
    });
    expect(c1.status).toBe(200);

    const rec = await fetch(`${baseUrl}/api/pi/incomplete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: "pi_test_002", txid: "tx_rec987654", amountPi: 2.0 })
    });
    expect(rec.status).toBe(200);
  });

  it("rejects malformed paymentId with HTTP 400", async () => {
    const bad = await fetch(`${baseUrl}/api/pi/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: "x; DROP TABLE" })
    });
    expect(bad.status).toBe(400);
  });
});
