# Muse 제출용 정보 — Pi Next Hackathon (`PactPi`)

- **대회명:** Pi Next Hackathon (Pi Network · 마감 **`2027-01-06 16:59 KST`** / `2027-01-05 23:59 PST`, 총상금 **`200,000 USDT`**, 심사위원상 1등 **`25,000 USDT`**)
- **프로젝트명:** PactPi
- **태그라인 (1줄, 영어):** Exact integer micro-Pi group bill splitting, zero-trust milestone escrow with dispute locks, tamper-evident SHA-256 receipts, and Z3 formally verified invariants for Pi Network.
- **카테고리/트랙:** Open Theme — Everyday Utility & Trust Infrastructure (Pi SDK v2 Web App)
- **공개 repo URL:** https://github.com/dividendforensics/pactpi-network (commit `39bbb68`, MIT 라이선스)
- **라이브 데모 링크:** https://dividendforensics.github.io/pactpi-network/ (`HTTP 200`, Playwright Live QA **`CONSOLE_ERRORS=0`, `PAGE_ERRORS=0`**)
- **데모 영상 YouTube URL:** *(업로드 필요 — **영어 Neural TTS 나레이션 + 실시간 Playwright 조작 1080p MP4 준비 완료**: `D:\Hackathons\09_PiNext_2027-01\deliverables\pactpi-demo-narrated.mp4`, **`66.73초`**, `6.12 MB`, `1920x1080 30fps`, `mean -19.0 dB / max -1.5 dB`)*
- **스크린샷 파일 경로 (로컬 & 공개 GitHub raw URL — 전부 HTTP 200 검증 완료):**
  1. `D:\Hackathons\09_PiNext_2027-01\deliverables\screenshots\01-hero-split-bill.png` — https://raw.githubusercontent.com/dividendforensics/pactpi-network/main/docs/screenshots/01-hero-split-bill.png
  2. `D:\Hackathons\09_PiNext_2027-01\deliverables\screenshots\02-pi-payment-escrow.png` — https://raw.githubusercontent.com/dividendforensics/pactpi-network/main/docs/screenshots/02-pi-payment-escrow.png
  3. `D:\Hackathons\09_PiNext_2027-01\deliverables\screenshots\03-receipt-tamper-recovery.png` — https://raw.githubusercontent.com/dividendforensics/pactpi-network/main/docs/screenshots/03-receipt-tamper-recovery.png
  4. `D:\Hackathons\09_PiNext_2027-01\deliverables\screenshots\04-z3-formal-proof.png` — https://raw.githubusercontent.com/dividendforensics/pactpi-network/main/docs/screenshots/04-z3-formal-proof.png
- **Built With 태그:** `pi-network`, `pi-sdk`, `typescript`, `react`, `vite`, `nodejs`, `z3-smt`, `fast-check`, `vitest`, `web-crypto`, `sha-256`
- **설명문 (Inspiration / What it does / How we built it / Challenges / Accomplishments / What's next):**
  - **Inspiration:** When Pioneers split dinner bills or pay a freelancer in Pi, two fears slow adoption: floating-point rounding arguments and trusting a stranger without escrow protection. **PactPi** removes both risks with exact integer math, milestone escrow, and verifiable cryptographic receipts.
  - **What it does:** A mobile-first Pi Browser web app with four real interactive modules: (1) **Split Bill** using exact Largest-Remainder integer micro-Pi (`1 π = 1,000,000 μπ`) apportionment so `sum(shares) === total` with zero drift; (2) **Escrow Pact** with milestone funding, step-by-step release, instant **Dispute Freeze** lock, and safe buyer refund; (3) **Verify Receipt** issuing canonical **Web Crypto SHA-256** certificates with live **Tamper Attack** detection and mandatory **`onIncompletePaymentFound`** stuck-payment recovery; and (4) **Formal Proof** displaying **Z3 SMT (`UNSAT`)** verification proofs and fuzz-test guarantees.
  - **How we built it:** React 19 + TypeScript strict mode + Vite (`79.9 kB` gzip), official **Pi SDK v2** adapter (`Pi.init`, `Pi.authenticate`, `onIncompletePaymentFound`, `Pi.createPayment`), zero-dependency Node HTTP bridge (`server/index.ts` forwarding to `https://api.minepi.com/v2/payments/{id}/approve|complete` using `PI_API_KEY`), bespoke luxury glassmorphism assets, Web Audio API tactile chimes, **Z3 SMT solver** (`verification/verify_pact_z3.py`), **`fast-check`** 200-run property-based fuzzing, and **Vitest** HTTP integration tests.
  - **Challenges:** Handling static preview hosts (GitHub Pages) alongside real Pi Browser sessions without polluting the console with `405` errors, and ensuring duplicate `paymentId` callbacks from `onIncompletePaymentFound` remain strictly idempotent so balances can never be double-credited.
  - **Accomplishments:** All **4/4 Z3 SMT financial safety theorems formally proved (`UNSAT`, 0 counterexamples)**, **7/7 Vitest suites PASS** (including 200 randomized `fast-check` splits + live HTTP server tests), live GitHub Pages deployment with **`0` console errors / `0` page errors**, and a **66.7s narrated 1080p live interactive demo video**.
  - **What's next:** Registering on Pi Developer Web Console with a live `PI_API_KEY`, persistent PostgreSQL ledger backing for multi-device group splits, and Mainnet Pioneer reputation scores built from verified PactPi receipt history.
- **심사자 테스트 지침:**
  1. 라이브 데모 접속: https://dividendforensics.github.io/pactpi-network/ (또는 로컬: `npm install && npm test && npm run dev`, 백엔드: `npm run server`)
  2. 상단 **`Sign in with Pi`** 클릭 → **`Split Bill`** 탭에서 `Pay ... π` 클릭해 `APPROVING → SIGNING → COMPLETING → DONE` 라이프사이클 및 `Δ = 0.000000 π` 정밀 분할 확인.
  3. **`Escrow Pact`** 탭 → **`Fund Escrow via Pi`** → **`Release Milestone`** → **`Freeze Dispute`** 클릭 후 나머지 마일스톤 해제 시 `DISPUTE_LOCKED` 차단 확인 → **`Safe Buyer Refund`**로 미사용 잔액 안전 환불 확인.
  4. **`Verify Receipt`** 탭 → **`Verify Integrity`** (녹색 정상) → **`Simulate Tamper Attack (+10 π)`** (적색 `TAMPER DETECTED` 즉시 탐지) → **`Test Stuck-Payment Recovery`** (`onIncompletePaymentFound` 멱등 복구 확인).
  5. **`Formal Proof`** 탭에서 Z3 SMT 4대 정리 확인 (`python verification/verify_pact_z3.py`로 로컬 재현 가능).
- **기존 자산 재활용 부분 / 대회 기간 신규 부분:**
  - **대회 기간 신규 (100%):** `PactPi` 전체 코드베이스, UI, 아트워크, 오디오, Z3 형식 증명, `fast-check` 퍼징, Node Pi API v2 브리지, 나레이션 라이브 데모 영상 전부 신규 제작 (기존 프로젝트 코드 재활용 **0%**).
- **미완성·목업인 부분 (정직하게):**
  - 데스크톱/GitHub Pages 심사 미리보기에서는 헤더에 **`SIMULATED TESTNET PREVIEW`** 배지를 명시적으로 표시하고 동일한 SDK 콜백 흐름을 로컬 시뮬레이션으로 실행합니다.
  - **실제 Pi Testnet/Mainnet 결제 연동**은 대표님이 **Pi Developer Web Console**에 앱 등록 후 발급받는 `PI_API_KEY`를 `.env`에 넣고 **Pi Browser**에서 열면 코드 수정 없이 즉시 실동작합니다.

---

## 대표님 Pi Developer Web Console 2분 등록 체크리스트 (실제 제출 전 필수)
1. **Pi Developer Portal / Pi Browser** 접속 → 무료 개발자 계정으로 **New App** 생성 (`Name: PactPi`, `Network: Pi Testnet`)
2. App URL에 `https://dividendforensics.github.io/pactpi-network/` 입력 (또는 백엔드 배포 URL)
3. 발급된 **`Server API Key`**를 로컬 `D:\Projects\pactpi-network\.env`의 `PI_API_KEY=...`에 저장 (**절대 GitHub/채팅/영상에 올리지 말 것!**)
4. `pactpi-demo-narrated.mp4`를 YouTube에 **공개(Public)** 업로드 후 아래 제목·설명 사용

---

## YouTube 업로드용 제목·설명 (꺾쇠 0개 검증)

### Title
`PactPi — Exact Bill Splitting, Milestone Escrow and Z3 Formal Proofs for Pi Network (Pi Next)`

### Description
```text
PactPi brings exact integer micro-Pi bill splitting, zero-trust milestone escrow, tamper-evident SHA-256 receipts, and Z3 formally verified financial invariants to Pi Network — built 100 percent new for the Pi Next Hackathon.

Try the live interactive demo:
https://dividendforensics.github.io/pactpi-network/

Open-source code (MIT):
https://github.com/dividendforensics/pactpi-network

Key Features:
- Pi SDK v2 integration: Pi.init, Pi.authenticate with onIncompletePaymentFound recovery, Pi.createPayment, and Node API v2 bridge (approve, complete, incomplete)
- Exact Largest-Remainder integer micro-Pi split engine (1 Pi = 1,000,000 micro-Pi, zero rounding loss)
- Zero-trust milestone escrow with dispute freeze lock and safe buyer refunds
- Canonical Web Crypto SHA-256 receipt certificates with live tamper attack detection
- 4/4 Z3 SMT formal safety proofs (UNSAT, zero counterexamples) and 200-run fast-check property fuzzing

Demo Chapters:
0:00 PactPi overview and Pi Next Hackathon introduction
0:08 Step 1 - Pi sign-in and exact micro-Pi group bill splitting
0:21 Step 2 - Milestone escrow funding, release, and dispute freeze lock
0:35 Step 3 - SHA-256 receipt tamper attack detection and stuck-payment recovery
0:50 Step 4 - Z3 SMT formal proofs, fuzz verification, and open-source architecture

Honest disclosure: Desktop preview runs clearly labeled Simulated Testnet Preview mirroring the exact Pi SDK v2 callbacks. Providing PI_API_KEY inside Pi Browser switches automatically to live Pi Platform API v2 calls.
```
