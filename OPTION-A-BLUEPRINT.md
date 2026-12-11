# Cadence Ops: Option A Architecture & UI Blueprint (2026-12-11)

Synthesized from overnight Gemini Deep Research (late-2026 production edge cases & API audit) + Finley (Grok) B2B operator UI patterns (Mercury, Linear, Stripe, Resend, Vercel, Attio).

## 1. Six Real Production Fixes Upgrading v1 -> Option A
1. **2026 Tax Law Correction (OBBBA P.L. 119-21):** Federal 1099-NEC threshold is **$2,000** in 2026 (not $600), while non-conforming US states still enforce **$600**. Gate Payout #1 on W-9 / W-8BEN (with 3-year W-8BEN expiry tracking) and make Federal ($2,000) vs State ($600) thresholds explicitly configurable.
2. **Burner Account Farms (`legal_payees` -> `creator_profiles` -> `social_accounts` -> `live_posts`):** One creator running 3 to 10 warmed TikTok/IG accounts collapses into **one legal payee** on Friday Payout Close, with immutable post-to-payee binding at publish time and cross-account SHA-256 duplicate video detection.
3. **Multi-Signal Bot Fraud (Zero False Holds on Legit Viral Clips):** Flag `HOLD_FOR_AUDIT` only when **2+ independent signals disagree** (creator rolling 10-video baseline drift + 4h velocity spike with flat shares/comments + duplicate hash). Pair with a non-accusatory **1-click "Request 15s Live Analytics Recording"** Discord button instead of accusing creators.
4. **Discord 24h CDN -> Cloudflare R2 + Spark Ads Expiry Radar:** Never store expiring Discord CDN URLs; archive to Cloudflare R2 ($0 egress) with SHA-256 hash. Track `#...` Spark Ads codes and surface a **Spark Code Expiry Radar (`<= 7 days`)** inside Daily QA so winning ads never stop silently.
5. **Attribution Lock-In Windows (7d / 14d / 30d) + Dots/Wise Rails:** Append-only `post_metric_snapshots` with hard-cutoff Day-14 lock-in or high-water-mark milestone deltas. Default payout rail **Dots** (native W-9/W-8/1099) + **Wise Business Draft Batch** mode (human funds in Wise UI to avoid EU/UK SCA headaches).
6. **Clean Deployment Topology (Resale-Safe, Zero Cloud Key Exposure):** Next.js (Vercel) -> Supabase Postgres (`pgmq` transactional outbox + RLS) -> single always-on TypeScript worker container hosting the Discord Gateway WebSocket bot, 5-day Airtable webhook refresher, R2 ingestion, and Day-14 lock-in jobs.

## 2. Two Separate Surfaces (Zero "Brochure Inside App" Feel)
### Surface A: `/` (Quiet Editorial Landing Page - Persuade Mode)
- Crisp headline + 1-sentence value prop + 2 buttons: **`Open Live Workspace`** (`/app`) and **`Book 14-Day Pilot`**.
- Clean visual 4-hook pipeline (`Discord -> R2 & Pre-QA -> Postgres Ledger -> Dots/Wise + Portal`) + real product preview.
- Zero cramped tables or form chrome on `/`.

### Surface B: `/app` (Full-Screen Real Operator Workspace - Operate Mode)
Linear/Mercury-inspired dimmed `#F7F7F4` left sidebar (`220px`) + pure white `#FFFFFF` work canvas. Zero marketing copy anywhere inside `/app`.
1. **`/app` -> Daily QA & Radar (9:00 AM Ritual):**
   - Keyboard-first (`[A]` Approve, `[R]` Revision, `[X]` Duplicate) split-screen R2 clip scrubber + timestamped brief compliance + 1-click Discord thread reply.
   - Sub-tabs: **Submission Queue** | **Spark Code Expiry Radar (`<= 7d`)** | **Streak & Sample Watchlist (7/14/21d)**.
2. **`/app` -> Friday Payout Close (1:00 PM Ritual):**
   - 3 clean mutually exclusive buckets rolled up by `legal_payee` (collapsing burner fleets): **Ready to Pay**, **Hold for Audit** (`Cash Protected This Cycle` + 1-click `Request 15s Analytics Recording`), and **Compliance Blocked** (`2026 $2,000 Federal / $600 State` W-9/W-8BEN gate).
   - Expandable rows showing per-burner-account video breakdown, Day-14 lock snapshot, and SHA-256 idempotency key.
   - Deterministic confirmation modal before any money movement (Mercury pattern).
3. **`/app` -> Client Margin & Fleet (Monday Review):**
   - Per-client live P&L table (Monthly Retainer vs Committed Base + Variable Milestones -> Gross Margin % & True eCPM, with toggle to exclude `<1,000` view clips).
   - Burner Fleet Health strip (`Active`, `Warming`, `Shadowbanned`, `Banned`).
4. **`/app` -> Connections & Hooks (Stripe / Linear / Attio / Mercury Pattern):**
   - Real connection cards: **Discord Gateway Bot + R2 Archive**, **Airtable (5-day auto-refresh webhook)**, **viral.app / Shortimize Metrics Adapter**, **Dots / Wise Business Payout Rail**.
   - Each card shows status, permission scope (read-only vs write), last event time, and deliberate disconnect warning.
   - **Event Delivery Log** (HTTP status, timestamp, `Replay` button) + **Simulate Live Discord / Shortimize Webhook** trigger.
   - **Live Editable Agency Rules Panel** (Federal `$2,000` / State `$600` tax gate, Payout #1 W-9 gate, Attribution Window `14d`, Bot-Signal sensitivity, Streak bonus `$300`) that recalculates Friday Payout Close in real time.
5. **`/portal` (or Sidebar "Creator Portal Preview"):**
   - Standalone zero-password magic-link view (`creators.youragency.com/u/sofia`) so founders can inspect what their creators see (including burner accounts grouped under one balance + W-9 upload + streak bar).

## 3. Explicitly Cut from v1 (Anti-Bloat)
- Creator discovery marketplace, in-app chat replacement, AI script/avatar generator, Meta/TikTok ad launcher, QuickBooks full GL clone, drag-and-drop BI builder.
