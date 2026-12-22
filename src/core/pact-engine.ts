/**
 * PactPi Core Engine — Exact Integer Micro-Pi Math, Zero-Trust Milestone Escrow,
 * Idempotent Payment Recovery, and Cryptographic SHA-256 Receipt Proofs.
 *
 * 1 Pi = 1,000,000 micro-Pi (integer arithmetic prevents all floating-point drift).
 */

export const MICRO_PI = 1_000_000;

export type PactStatus =
  | "DRAFT"
  | "FUNDED"
  | "PARTIALLY_RELEASED"
  | "COMPLETED"
  | "DISPUTED"
  | "REFUNDED";

export interface SplitParticipant {
  id: string;
  name: string;
  handle: string;
  weight: number;
  paid: boolean;
  paymentId?: string;
  txid?: string;
  paidAt?: string;
}

export interface Milestone {
  id: string;
  title: string;
  amountMicroPi: number;
  released: boolean;
  releasedAt?: string;
}

export interface EscrowEvent {
  id: string;
  kind: "CREATED" | "FUNDED" | "RECOVERED" | "RELEASED" | "DISPUTED" | "REFUNDED";
  note: string;
  amountMicroPi: number;
  paymentId?: string;
  txid?: string;
  at: string;
}

export interface EscrowPact {
  id: string;
  title: string;
  buyerHandle: string;
  sellerHandle: string;
  totalMicroPi: number;
  fundedMicroPi: number;
  releasedMicroPi: number;
  refundedMicroPi: number;
  status: PactStatus;
  milestones: Milestone[];
  processedPaymentIds: string[];
  events: EscrowEvent[];
  createdAt: string;
}

export interface ReceiptCertificate {
  schema: "pactpi-receipt-v1";
  kind: "SPLIT_BILL" | "ESCROW_PACT";
  entityId: string;
  title: string;
  totalMicroPi: number;
  settledMicroPi: number;
  status: string;
  entries: Array<{ label: string; amountMicroPi: number; ref?: string }>;
  issuedAt: string;
  hash: string;
}

/** Convert decimal Pi string or number into exact non-negative integer micro-Pi. */
export function piToMicroPi(pi: number | string): number {
  const num = Number(pi);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * MICRO_PI);
}

/** Format integer micro-Pi cleanly (e.g., 24_500_000 -> "24.50"). */
export function formatPi(microPi: number, decimals = 2): string {
  const safe = Number.isFinite(microPi) ? Math.trunc(microPi) : 0;
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / MICRO_PI);
  const frac = Math.floor(abs % MICRO_PI)
    .toString()
    .padStart(6, "0");
  if (decimals >= 6) return `${sign}${whole}.${frac}`;
  const trimmed = frac.slice(0, decimals).padEnd(decimals, "0");
  return `${sign}${whole}.${trimmed}`;
}

/**
 * Exact Largest-Remainder (Hamilton) integer apportionment.
 * Guarantees:
 *   1. Every share is a non-negative integer >= 0.
 *   2. sum(shares) === totalMicroPi with ZERO micro-Pi lost or invented.
 */
export function splitExactMicroPi(totalMicroPi: number, weights: number[]): number[] {
  const total = Math.max(0, Math.trunc(Number.isFinite(totalMicroPi) ? totalMicroPi : 0));
  if (weights.length === 0) return [];
  const safeWeights = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const weightSum = safeWeights.reduce((acc, w) => acc + w, 0);

  if (weightSum === 0) {
    // Fall back to equal split when all weights are zero
    return splitExactMicroPi(
      total,
      weights.map(() => 1)
    );
  }

  const raw = safeWeights.map((w, idx) => {
    const exact = (total * w) / weightSum;
    const floorVal = Math.floor(exact);
    return { idx, floorVal, rem: exact - floorVal };
  });

  let leftover = total - raw.reduce((acc, r) => acc + r.floorVal, 0);
  // Distribute remaining micro-Pi deterministically by largest fractional remainder, then index
  const order = [...raw].sort((a, b) => (b.rem !== a.rem ? b.rem - a.rem : a.idx - b.idx));
  const result = raw.map((r) => r.floorVal);
  for (let i = 0; i < leftover; i += 1) {
    result[order[i % order.length].idx] += 1;
  }
  return result;
}

export function createEscrowPact(params: {
  id?: string;
  title: string;
  buyerHandle: string;
  sellerHandle: string;
  milestones: Array<{ title: string; amountMicroPi: number }>;
}): EscrowPact {
  const title = params.title.trim();
  if (!title) throw new Error("Pact title is required.");
  if (params.milestones.length === 0) throw new Error("At least one milestone is required.");

  const milestones: Milestone[] = params.milestones.map((m, idx) => {
    const amt = Math.trunc(m.amountMicroPi);
    if (!Number.isFinite(amt) || amt <= 0) {
      throw new Error(`Milestone #${idx + 1} amount must be > 0.`);
    }
    return {
      id: `ms-${idx + 1}`,
      title: m.title.trim() || `Milestone ${idx + 1}`,
      amountMicroPi: amt,
      released: false
    };
  });

  const totalMicroPi = milestones.reduce((acc, m) => acc + m.amountMicroPi, 0);
  const now = new Date().toISOString();

  return {
    id: params.id || `pact-${Date.now().toString(36)}`,
    title,
    buyerHandle: params.buyerHandle.trim() || "@pioneer_buyer",
    sellerHandle: params.sellerHandle.trim() || "@pioneer_studio",
    totalMicroPi,
    fundedMicroPi: 0,
    releasedMicroPi: 0,
    refundedMicroPi: 0,
    status: "DRAFT",
    milestones,
    processedPaymentIds: [],
    events: [
      {
        id: `evt-0`,
        kind: "CREATED",
        note: `Created pact with ${milestones.length} milestone(s) totaling ${formatPi(totalMicroPi)} π`,
        amountMicroPi: totalMicroPi,
        at: now
      }
    ],
    createdAt: now
  };
}

function appendEvent(pact: EscrowPact, ev: Omit<EscrowEvent, "id" | "at">): EscrowEvent[] {
  return [
    ...pact.events,
    {
      ...ev,
      id: `evt-${pact.events.length}`,
      at: new Date().toISOString()
    }
  ];
}

/**
 * Fund an escrow pact via a verified Pi payment.
 * Enforces idempotency: duplicate paymentId is safely ignored (no double-credit).
 * Enforces conservation: fundedMicroPi never exceeds totalMicroPi.
 */
export function fundPact(
  pact: EscrowPact,
  payment: { paymentId: string; txid: string; amountMicroPi: number; recovered?: boolean }
): EscrowPact {
  if (!payment.paymentId) throw new Error("paymentId is required.");
  if (pact.processedPaymentIds.includes(payment.paymentId)) {
    // Idempotent no-op for duplicate callbacks
    return pact;
  }
  if (pact.status === "DISPUTED" || pact.status === "REFUNDED" || pact.status === "COMPLETED") {
    throw new Error(`Cannot fund pact in status ${pact.status}.`);
  }
  const addAmt = Math.trunc(payment.amountMicroPi);
  if (!Number.isFinite(addAmt) || addAmt <= 0) {
    throw new Error("Funding amount must be positive.");
  }
  const remaining = pact.totalMicroPi - pact.fundedMicroPi;
  if (addAmt > remaining) {
    throw new Error(`Over-funding blocked: remaining cap is ${formatPi(remaining)} π.`);
  }

  const nextFunded = pact.fundedMicroPi + addAmt;
  return {
    ...pact,
    fundedMicroPi: nextFunded,
    status: "FUNDED",
    processedPaymentIds: [...pact.processedPaymentIds, payment.paymentId],
    events: appendEvent(pact, {
      kind: payment.recovered ? "RECOVERED" : "FUNDED",
      note: payment.recovered
        ? `Recovered incomplete Pi payment ${payment.paymentId} (+${formatPi(addAmt)} π)`
        : `Funded escrow via Pi payment (+${formatPi(addAmt)} π)`,
      amountMicroPi: addAmt,
      paymentId: payment.paymentId,
      txid: payment.txid
    })
  };
}

/** Release a single milestone only when funded, NOT disputed, and invariants hold. */
export function releaseMilestone(pact: EscrowPact, milestoneId: string): EscrowPact {
  if (pact.status === "DISPUTED") {
    throw new Error("DISPUTE_LOCKED: Funds are frozen until dispute resolution.");
  }
  if (pact.status === "REFUNDED" || pact.status === "DRAFT") {
    throw new Error(`Cannot release milestone while pact is ${pact.status}.`);
  }
  const idx = pact.milestones.findIndex((m) => m.id === milestoneId);
  if (idx === -1) throw new Error(`Milestone ${milestoneId} not found.`);
  const target = pact.milestones[idx];
  if (target.released) return pact;

  const available = pact.fundedMicroPi - pact.releasedMicroPi - pact.refundedMicroPi;
  if (target.amountMicroPi > available) {
    throw new Error(`Insufficient escrowed balance (${formatPi(available)} π available).`);
  }

  const now = new Date().toISOString();
  const nextMilestones = pact.milestones.map((m, i) =>
    i === idx ? { ...m, released: true, releasedAt: now } : m
  );
  const nextReleased = pact.releasedMicroPi + target.amountMicroPi;
  const allReleased = nextMilestones.every((m) => m.released);

  return {
    ...pact,
    milestones: nextMilestones,
    releasedMicroPi: nextReleased,
    status: allReleased ? "COMPLETED" : "PARTIALLY_RELEASED",
    events: appendEvent(pact, {
      kind: "RELEASED",
      note: `Released "${target.title}" to ${pact.sellerHandle} (${formatPi(target.amountMicroPi)} π)`,
      amountMicroPi: target.amountMicroPi
    })
  };
}

/** Freeze remaining escrowed funds under dispute lock. */
export function freezeDispute(pact: EscrowPact, reason: string): EscrowPact {
  if (pact.status === "COMPLETED" || pact.status === "REFUNDED" || pact.status === "DRAFT") {
    throw new Error(`Cannot open dispute while pact is ${pact.status}.`);
  }
  if (pact.status === "DISPUTED") return pact;
  return {
    ...pact,
    status: "DISPUTED",
    events: appendEvent(pact, {
      kind: "DISPUTED",
      note: `Dispute freeze engaged: ${reason.trim() || "Buyer requested review"}`,
      amountMicroPi: pact.fundedMicroPi - pact.releasedMicroPi - pact.refundedMicroPi
    })
  };
}

/** Safely refund all unspent escrowed funds back to buyer (always allowed when disputed or funded). */
export function resolveDisputeRefund(pact: EscrowPact): EscrowPact {
  const refundable = pact.fundedMicroPi - pact.releasedMicroPi - pact.refundedMicroPi;
  if (refundable <= 0) {
    throw new Error("No unspent escrowed balance left to refund.");
  }
  return {
    ...pact,
    refundedMicroPi: pact.refundedMicroPi + refundable,
    status: "REFUNDED",
    events: appendEvent(pact, {
      kind: "REFUNDED",
      note: `Refunded unspent balance (${formatPi(refundable)} π) to ${pact.buyerHandle}`,
      amountMicroPi: refundable
    })
  };
}

/** Canonical deterministic JSON string for cryptographic hashing. */
export function canonicalReceiptPayload(
  receipt: Omit<ReceiptCertificate, "hash">
): string {
  return JSON.stringify({
    schema: receipt.schema,
    kind: receipt.kind,
    entityId: receipt.entityId,
    title: receipt.title,
    totalMicroPi: receipt.totalMicroPi,
    settledMicroPi: receipt.settledMicroPi,
    status: receipt.status,
    entries: receipt.entries.map((e) => ({
      label: e.label,
      amountMicroPi: e.amountMicroPi,
      ref: e.ref || ""
    })),
    issuedAt: receipt.issuedAt
  });
}

/** Cross-platform SHA-256 hex digest using Web Crypto (works in browser & Node 20+). */
export async function sha256Hex(message: string): Promise<string> {
  const bytes = new TextEncoder().encode(message);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function issueReceiptCertificate(
  payload: Omit<ReceiptCertificate, "hash">
): Promise<ReceiptCertificate> {
  const hash = await sha256Hex(canonicalReceiptPayload(payload));
  return { ...payload, hash };
}

export async function verifyReceiptIntegrity(
  receipt: ReceiptCertificate
): Promise<{ valid: boolean; expectedHash: string; actualHash: string; reason: string }> {
  const { hash, ...rest } = receipt;
  const expectedHash = await sha256Hex(canonicalReceiptPayload(rest));
  const valid = typeof hash === "string" && hash.toLowerCase() === expectedHash.toLowerCase();
  return {
    valid,
    expectedHash,
    actualHash: hash || "(missing)",
    reason: valid
      ? "SHA-256 cryptographic signature matches canonical receipt payload."
      : "TAMPER DETECTED: Receipt contents were modified after signing!"
  };
}
