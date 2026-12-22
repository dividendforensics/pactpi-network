import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import {
  createEscrowPact,
  formatPi,
  freezeDispute,
  fundPact,
  issueReceiptCertificate,
  piToMicroPi,
  releaseMilestone,
  resolveDisputeRefund,
  splitExactMicroPi,
  verifyReceiptIntegrity
} from "../src/core/pact-engine";

describe("PactPi Core — Property-Based Fuzzing & Formal Invariants", () => {
  it("preserves exact integer micro-Pi conservation across 200 fuzzed splits", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 500_000_000 }),
        fc.array(fc.integer({ min: 1, max: 20 }), { minLength: 1, maxLength: 12 }),
        (totalMicro, weights) => {
          const shares = splitExactMicroPi(totalMicro, weights);
          const sum = shares.reduce((acc, v) => acc + v, 0);
          return (
            shares.length === weights.length &&
            shares.every((s) => Number.isInteger(s) && s >= 0) &&
            sum === totalMicro
          );
        }
      ),
      { numRuns: 200 }
    );
  });

  it("handles zero-weight fallback safely without NaN or loss", () => {
    const shares = splitExactMicroPi(10_000_001, [0, 0, 0]);
    expect(shares.reduce((a, b) => a + b, 0)).toBe(10_000_001);
    expect(formatPi(shares[0], 6)).toBe("3.333334");
  });

  it("enforces escrow funding bounds, idempotent replay defense, dispute lock, and safe refund", () => {
    let pact = createEscrowPact({
      title: "Fuzzed Design Pact",
      buyerHandle: "@buyer",
      sellerHandle: "@seller",
      milestones: [
        { title: "M1", amountMicroPi: piToMicroPi(10) },
        { title: "M2", amountMicroPi: piToMicroPi(15) },
        { title: "M3", amountMicroPi: piToMicroPi(5) }
      ]
    });

    // Fund 30 Pi
    pact = fundPact(pact, { paymentId: "pi-pay-1", txid: "tx-1", amountMicroPi: piToMicroPi(30) });
    expect(pact.fundedMicroPi).toBe(piToMicroPi(30));

    // Idempotent duplicate paymentId MUST NOT double-credit
    const replayed = fundPact(pact, { paymentId: "pi-pay-1", txid: "tx-1", amountMicroPi: piToMicroPi(30) });
    expect(replayed.fundedMicroPi).toBe(piToMicroPi(30));

    // Over-funding rejected
    expect(() =>
      fundPact(pact, { paymentId: "pi-pay-over", txid: "tx-2", amountMicroPi: piToMicroPi(1) })
    ).toThrow(/Over-funding/);

    // Release milestone 1 (10 Pi)
    pact = releaseMilestone(pact, "ms-1");
    expect(pact.releasedMicroPi).toBe(piToMicroPi(10));
    expect(pact.status).toBe("PARTIALLY_RELEASED");

    // Freeze dispute -> milestone release MUST fail
    pact = freezeDispute(pact, "Missing deliverable");
    expect(pact.status).toBe("DISPUTED");
    expect(() => releaseMilestone(pact, "ms-2")).toThrow(/DISPUTE_LOCKED/);

    // Safe buyer refund returns remaining 20 Pi
    pact = resolveDisputeRefund(pact);
    expect(pact.refundedMicroPi).toBe(piToMicroPi(20));
    expect(pact.releasedMicroPi + pact.refundedMicroPi).toBe(pact.fundedMicroPi);
    expect(pact.status).toBe("REFUNDED");
  });

  it("detects even a single micro-Pi tamper in SHA-256 receipt certificates", async () => {
    const cert = await issueReceiptCertificate({
      schema: "pactpi-receipt-v1",
      kind: "ESCROW_PACT",
      entityId: "pact-1",
      title: "Logo Design",
      totalMicroPi: 25_000_000,
      settledMicroPi: 25_000_000,
      status: "COMPLETED",
      entries: [{ label: "Final", amountMicroPi: 25_000_000, ref: "RELEASED" }],
      issuedAt: "2026-12-22T00:00:00.000Z"
    });

    const okCheck = await verifyReceiptIntegrity(cert);
    expect(okCheck.valid).toBe(true);

    const tamperedCheck = await verifyReceiptIntegrity({
      ...cert,
      totalMicroPi: cert.totalMicroPi + 1
    });
    expect(tamperedCheck.valid).toBe(false);
    expect(tamperedCheck.reason).toContain("TAMPER DETECTED");
  });
});
