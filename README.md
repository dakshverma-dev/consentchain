# ConsentChain

**Immutable consent logging on the Algorand blockchain — DPDP Act 2023 compliant.**

Built for the **AlgoBharat Hack Series 3.0** (DoraBharat × Algorand Foundation) — Track: Real-World Asset & Compliance Applications.

---

## What is ConsentChain?

India's Digital Personal Data Protection (DPDP) Act, 2023 requires organisations to obtain verifiable, demonstrable, and revocable consent before processing personal data. Penalties for non-compliance reach **₹250 crore per incident**.

Most organisations today store consent records in centralised databases — which are mutable, opaque, and impossible to independently audit. ConsentChain replaces that database with the Algorand blockchain. Every consent grant and every revocation becomes a cryptographically immutable, publicly verifiable transaction.

---

## The Problem

| Pain Point | Current Reality |
|---|---|
| Centralised & Mutable | Consent records can be silently altered or deleted |
| Impossible to Prove | Regulators demand proof; a DB row proves nothing |
| Revocations Untracked | Withdrawal of consent is rarely auditable |
| Audits Are Expensive | Compliance audits require manual evidence collection |

---

## Our Solution

ConsentChain records every consent event as a **zero-value Algorand transaction** whose `note` field contains a structured consent record. Because Algorand transactions are immutable and publicly indexed:

1. **Tamper-proof storage** — no database admin can alter or delete a consent record
2. **Public verifiability** — any regulator, auditor, or user can verify a transaction on-chain via explorer
3. **On-chain revocation** — withdrawals are recorded as separate transactions referencing the original `txId`, creating a full audit trail
4. **Instant audit** — compliance reports reduce to querying a public blockchain

### Transaction Note Format

```
Consent:  CONSENT_GIVEN | <name> | <org> | <purpose> | <ISO-8601 timestamp>
Revoke:   CONSENT_REVOKED | REF:<originalTxId> | <ISO-8601 timestamp>
```

---

## DPDP Act 2023 Compliance

| Section | Requirement | How ConsentChain Addresses It |
|---|---|---|
| § 6 | Consent must be free, specific, informed, unconditional | Each transaction captures name, org, specific purpose, and precise timestamp |
| § 8(7) | Data fiduciaries must demonstrate consent was obtained | Algorand blockchain provides cryptographic tamper-proof proof of record |
| § 13 | Data principals have the right to withdraw consent | Revocations are stored as on-chain transactions; original record is never mutated |

---

## Use Cases

- **Healthcare** — Patient consent for sharing medical records with insurers or researchers
- **Fintech & Banking** — Credit bureau consent, KYC data sharing permissions
- **E-commerce** — Marketing preferences, personalisation consent under DPDP rules
- **EdTech** — Parental consent for minor data, placement data sharing
- **Government & Public Sector** — Citizen data usage authorisations
- **SaaS & Enterprise** — Employee data processing, third-party data sharing agreements

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript (strict mode) |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (`@theme` tokens, custom design system) |
| Blockchain | Algorand Testnet via `algosdk` v3.5.2 |
| Routing | React Router DOM v7 |
| Icons | Lucide React |
| Fonts | Instrument Serif · Instrument Sans · JetBrains Mono |
| Persistence | `localStorage` (history survives page refresh) |

---

## Project Structure

```
src/
├── lib/
│   └── algorand.ts          # All Algorand SDK logic (v3 API, DPDP comments)
├── hooks/
│   └── useConsentHistory.ts # localStorage-persisted consent history hook
├── pages/
│   ├── Landing.tsx          # Marketing landing page
│   └── Dashboard.tsx        # Consent logging dashboard
├── polyfills.ts             # Buffer / process polyfills for browser
├── main.tsx
├── App.tsx                  # React Router setup (/ → Landing, /app → Dashboard)
└── index.css                # Tailwind v4 design tokens & custom utilities
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- An Algorand Testnet account with some test ALGO (get free ALGO from the [Testnet Dispenser](https://dispenser.testnet.aws.algodev.network/))

### Install & Run

```bash
git clone https://github.com/dakshverma-dev/consentchain.git
cd consentchain
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Build for Production

```bash
npm run build
npm run preview
```

---

## How It Works

1. **Wallet initialises** — app recovers an Algorand account from a hardcoded testnet mnemonic (demo only; production would use Pera Wallet / WalletConnect)
2. **User fills consent form** — name, organisation, and purpose of data processing
3. **Transaction submitted** — a zero-value self-payment transaction is sent to Algorand Testnet with the consent record encoded in the `note` field
4. **Record stored** — transaction ID returned; record saved to `localStorage` for instant history display
5. **User can revoke** — a second transaction is submitted noting the original `txId`; the local record is marked `revoked`
6. **Verification** — any transaction can be independently verified on [Pera Explorer](https://testnet.explorer.perawallet.app)

---

## Important Notes

- **TESTNET ONLY** — This demo runs on Algorand Testnet. No real ALGO is used.
- **DEMO MNEMONIC** — The wallet mnemonic is hardcoded for demonstration purposes. A production system must use a wallet connector and never expose mnemonics in source code.
- **localStorage** — Consent history persists across page refreshes within the same browser. It is not synced to a backend.

---

## Hackathon Details

| | |
|---|---|
| Event | AlgoBharat Hack Series 3.0 |
| Organiser | DoraBharat × Algorand Foundation |
| Track | Real-World Asset & Compliance Applications |
| Theme | DPDP Act 2023 — Consent Management Infrastructure |
| Network | Algorand Testnet |
| Submission | [DoraHacks BUIDL](https://dorahacks.io/hackathon/algobharat3/) |

---

## License

MIT
