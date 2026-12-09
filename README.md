# VeridianRx — Clinical Pharmacy, Prescription Fulfillment & Inventory Control Platform

VeridianRx is a full-stack Pharmacy Management, Prescription Fulfillment, Clinical Verification, and Batch/Lot Inventory Control platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, and SQLite.

## Core Capabilities

- **5-Role RBAC & Scoping**: Dedicated workflows and strict server-side authorization for `OWNER` (Chief Pharmacist), `ADMIN` (Compliance & Ops), `MANAGER` (Regional Branch Manager), `PHARMACIST` (Licensed Pharmacist), and `CLIENT` (Patient / Partner Clinic).
- **Prescription Fulfillment Pipeline**: Server-verified stage transitions (`RECEIVED` -> `INSURANCE_CHECK` -> `COMPOUNDING_PACKING` -> `PHARMACIST_VERIFY` -> `READY_FOR_PICKUP` -> `DISPENSED` / `CANCELLED`) with clinical interaction checks and DEA controlled-substance guardrails.
- **Batch/Lot & Expiry Inventory Ledger**: NDC-indexed medication formulary, lot tracking, expiry monitoring, quarantine controls, and low-stock thresholds.
- **Copay & Institutional Quote Builder**: Server-verified pricing calculations (subtotal, insurance coverage, promo/copay rules, tax, and pharmacist commission) with sandbox payment/acceptance states.
- **Security & Compliance**: `scrypt` password hashing, DB-backed HTTP-only JWT sessions with revocation, rate limiting, Zod validation, DEA/HIPAA-style audit logs, and persistent `DEV_OUTBOX` for email verification & password resets.

## Quick Start

```bash
npm install
npm run db:setup
npm run dev
```

## Verification & CI

```bash
npm run typecheck
npm test
npm run build
```
