# PactPi — Verified Group Split, Milestone Escrow & Receipts for Pi Network

**Built 100% new for the Pi Next Hackathon (`200,000 USDT` prize pool · Judges' Pick 1st `$25,000 USDT`).**

Everyday Pioneers need two things before spending Pi with strangers or friends: **exact fair bill splitting** (zero floating-point rounding drift) and **zero-trust milestone escrow with dispute locks and tamper-evident receipts**. **PactPi** delivers both inside a sleek mobile-first **Pi Browser** web app backed by **Pi SDK v2**, a real Node **Pi Platform API v2 bridge** (`server/index.ts`), **Z3 SMT formal proofs**, and **200-run `fast-check` property fuzzing**.

- **Live Demo (GitHub Pages):** https://dividendforensics.github.io/pactpi-network/
- **License:** MIT
- **Honest Mode Badge:** Inside **Pi Browser** with `PI_API_KEY`, PactPi executes live `Pi.init`, `Pi.authenticate`, `onIncompletePaymentFound`, `Pi.createPayment`, and `api.minepi.com/v2/payments/{id}/approve|complete`. On desktop previews without Pi Browser/keys, the header explicitly displays **`SIMULATED TESTNET PREVIEW`** running the exact same lifecycle callbacks so judges can evaluate every flow in 10 seconds.

---

## Quick Start (1 Command)

```bash
npm install
npm test              # Runs 200-run fast-check fuzzing + SHA-256 tamper + real HTTP API tests
npm run dev           # Starts Vite frontend (port 5173)
npm run server        # Starts Pi Platform API v2 bridge (port 8787)
npm run build         # Production build -> dist/
```

To enable **live Pi Testnet/Mainnet transactions**, copy `.env.example` to `.env` and fill your own `PI_API_KEY` from the **Pi Developer Web Console** (never commit `.env`!).

---

## Formal Safety Proofs (Z3 SMT — `UNSAT` = 0 Counterexamples)

Run `python verification/verify_pact_z3.py` (with `z3-solver`) to independently verify all 4 theorems:
1. **`exact_micro_pi_split_conservation`** — Largest-Remainder apportionment guarantees `sum(shares) === total` with zero micro-Pi drift.
2. **`escrow_funding_conservation_bounds`** — `0 <= funded <= total`; over-funding rejected.
3. **`dispute_freeze_zero_release_lock`** — Whenever `status === DISPUTED`, released delta is locked to `0`.
4. **`refund_plus_release_never_exceeds_funded`** — Combined refunds + releases can never exceed escrowed funds.

---

## Reused IP vs. Newly Built for Pi Next
- **100% NEW (Built for Pi Next Hackathon):** Entire `PactPi` codebase (`src/core/pact-engine.ts`, `src/core/pi-sdk.ts`, `src/core/audio.ts`, `server/index.ts`, React UI, procedural glassmorphism artwork, Z3 SMT verification suite, `fast-check` fuzz tests, HTTP integration tests, narrated live demo video).
- **Zero pre-existing project code reused.**
