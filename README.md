# Cadence Ops: Creator Ops Ledger & QA Control Plane

A production Next.js + Supabase Postgres control plane built for high-volume UGC studios, consumer app creator growth teams, and TikTok Shop Affiliate Partner (TAP) agencies managing 25 to 300+ active creators.

Plugs directly into your existing **Discord**, **Airtable / Notion**, **Shortimize / viral.app**, and **Wise / Dots** workflows with zero CRM replacement.

## Architecture

```mermaid
flowchart LR
    A[Discord #submissions + Airtable Briefs] --> B[Pre-Publish Video QA Gate]
    B -->|Flagged at exact timestamp| C[1-Click Human Discord Reply]
    B -->|Approved clip| D[Deterministic Integer-Cent Payout Engine]
    E[Shortimize / viral.app View Metrics] --> D
    D --> F[(Supabase Postgres RLS + Append-Only Ledger)]
    F -->|Eng < 0.50% @ 25k+ views| G[HOLD_FOR_AUDIT Quarantine]
    F -->|Missing W-9 >= $600| H[MISSING_W9 Tax Hold]
    F -->|Verified Ready Batch| I[Wise Business / Dots Disbursement]
    F --> J[Branded Creator Magic-Link Portal]
```

## Core Guardrails

| Risk | Implemented Control |
|---|---|
| **Bot-farmed view payouts** | Deterministic engagement floor (`>= 25,000 views` with `< 0.50%` engagement ratio) automatically quarantines milestone bonuses as `HOLD_FOR_AUDIT` while preserving clean base pay. |
| **US 1099 / W-9 compliance exposure** | Any creator crossing the `$600.00` payout threshold without a `verified` W-9 / W-8BEN is blocked as `MISSING_W9` and excluded from `buildVerifiedDisbursementBatch`. |
| **Double-paying on webhook retries** | Append-only `ledger_entries` with `unique (org_id, idempotency_key)` using deterministic SHA-256 keys (`src/lib/payout-engine.ts`). |
| **Multi-agency data leakage** | Postgres Row-Level Security (`TO authenticated`) using cached `(select auth.uid()) = owner_user_id` with `anon` role revoked (`supabase/migrations/001_creator_ops_schema.sql`). |
| **FTC / wellness claim blowups** | Timestamped pre-publish brief compliance checks flag prohibited medical/guaranteed-outcome claims and sub-3-second hook misses before posting, generating a human-editable Discord reply (zero auto-reject). |

## Local Development

```bash
npm install
npm test
npm run build
npm run dev
```

Copy `.env.example` to `.env.local` to wire live Supabase, Discord `#submissions` webhook, or Wise Business API tokens (falls back cleanly to deterministic sandbox mode when unset).
