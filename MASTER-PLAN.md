# Master Plan: Creator Ops Ledger & QA Control Plane

*Locked: 2026-12-10 — Built strictly from cross-industry 2026 market validation (9.10/10 #1 vertical), X operator signals, and anti-AI editorial UI principles.*

---

## 1. Market & Commercial Strategy
- **Target Vertical (#1 — 9.10/10):** High-Volume UGC & Consumer App Creator Studios + TikTok Shop Affiliate Partner (TAP) agencies doing **$50k to $500k/month** (managing 25 to 300+ creators and 200 to 2,400+ videos/month).
- **Existing Paid Stack (Zero Replacement Required):** Discord (`#submissions` creator community), Slack (internal/clients), Airtable or Notion (briefs & rosters), Google Drive / Frame.io (raw footage), Shortimize or `viral.app` (public URL view tracking), and Wise / Dots / PayPal / QuickBooks Online (payouts & accounting).
- **The Missing Operational Layer:**
  1. **Pre-Publish Video QA Control Plane:** Multimodal brief compliance checks (3-second hook, app screen visibility, FTC/wellness claim flags) returning timestamped JSON notes with 1-click **Request Fix -> Discord** (never auto-rejects, never computes money).
  2. **Deterministic Payout, Streak & Bot-Fraud Ledger:** Pure TypeScript + Postgres integer-cent math (base rate + daily posting streaks + view milestones + `<1,000` view exclusions), automatic **Bot-View Anomaly Audit (`HOLD_FOR_AUDIT` when view spikes pair with `<0.5%` engagement)**, automatic **`MISSING_W9` tax-form hold**, and append-only `ledger_entries` with SHA-256 idempotency keys.
  3. **Branded Dual-Surface Portals (`ops.agency.com` + `creators.agency.com` + `clients.agency.com`):** Eliminates per-seat Airtable bloat ($20-$45/external user) and ends public `"Where is my payout?"` Discord revolts by giving every creator magic-link transparency into streak progress, video-by-video earnings, and payout arrival dates.
- **Pricing Model:** Productized drop-in deployment — **$5,000 to $12,000 setup** ($7,500 target) + **$1,250 to $2,500/month retainer** (design partner pilots at $1,500-$2,500 upfront or conversion-committed pilot).
- **Plan B (Reserve — 8.18/10):** B2B Contract Recruiting & Staffing Firms (Bullhorn/Loxo to QuickBooks Pay/Bill & Timesheet Audit).

---

## 2. Production Architecture & Stack (Permissive Licenses Only)
- **App & Auth:** Next.js 15 (App Router, TypeScript, Tailwind CSS) + Supabase Postgres with strict Row-Level Security (`org_id` isolation).
- **Durable Background Execution:** Trigger.dev (Apache-2.0) or Vercel Workflow (Apache-2.0) + Supabase `pgmq` / `pg_cron` for view-history polling, multimodal pre-QA jobs, and weekly payout sweeps.
- **Avoided / Rejected Tools:** No n8n (Sustainable Use License), no hosted Nango resale (Elastic 2.0), no Inngest server (SSPL), no Composio hosted token vault (May 2026 security incident). Use direct official REST APIs (Discord Bot/Webhooks, Shortimize/`viral.app`, Airtable, Wise/Dots, QuickBooks Online with atomic refresh-token locking).
- **Core Database Tables (Postgres + RLS):**
  1. `organizations` (`id`, `name`, `slug`, `custom_ops_domain`, `custom_creator_domain`)
  2. `creators` (`id`, `org_id`, `handle`, `discord_user_id`, `email`, `w9_status`, `payout_rail`, `streak_days`, `streak_target`)
  3. `campaigns` (`id`, `org_id`, `client_name`, `brief_rules_json`, `base_rate_cents`, `streak_bonus_cents`, `cpm_rate_cents`, `min_views_threshold`, `monthly_retainer_cents`)
  4. `video_submissions` (`id`, `org_id`, `campaign_id`, `creator_id`, `discord_message_id`, `video_url`, `live_post_url`, `qa_status`, `qa_flags_json`, `views`, `likes`, `comments`, `shares`, `engagement_rate`, `fraud_status`)
  5. `payout_batches` (`id`, `org_id`, `period_label`, `status`, `total_cents`, `held_cents`, `approved_at`, `approved_by`)
  6. `ledger_entries` (append-only: `id`, `org_id`, `batch_id`, `creator_id`, `submission_id`, `entry_type`, `amount_cents`, `status`, `hold_reason`, `idempotency_key UNIQUE`)

---

## 3. Anti-AI Editorial Design System (Amie + Attio + Paco + Rauno Principles)
- **Explicitly Banned Tropes:** Near-black `#050608` backgrounds, neon/acid green glows, 3 macOS traffic-light chrome dots, generic soft-shadow bento grids, middle-dot label clutter, raw LLM model badges (`Gemini Flash + Gate`), fade-up-everything animations.
- **Palette & Surfaces:**
  - Primary Canvas: `#FFFFFF` (pure gallery white)
  - Secondary Surface: `#F7F7F4` (warm architectural paper)
  - Borders: `1px solid #E6E5E0` (crisp hairline dividers, zero heavy shadows)
  - Ink: `#111110` primary, `#5C5B57` secondary, `#8E8D87` muted
  - Accent: Flat `#0055FF` Cobalt ONLY on primary interactive controls (Amie/Rauno restraint)
  - Semantic Operational Signals ONLY inside live data: `#0D7A4F` Verified, `#C81E1E` Fraud/Tax Hold, `#B45309` Timestamp QA Flag
- **Typography:** Tight-tracked `Geist` (`Medium` / `SemiBold`) for editorial UI + `JetBrains Mono` strictly for integer-cent amounts, timestamps (`0:02`, `0:14`), and engagement percentages (`0.04%`).

---

## 4. Build & Delivery Sequence
1. **Step 1 — Figma Anti-AI Design Lock (3 Complete `1440x980` Screens):**
   - Screen 1: Homepage + Tab 1 (`01 Video Pre-QA` with 9:16 clip timeline, timestamped brief checklist, and 1-click Discord revision composer).
   - Screen 2: Tab 2 (`02 Weekly Payout & Fraud Audit` showing `$14,820` batch, `HOLD_FOR_AUDIT` `$850` bot-view block, `MISSING_W9` hold, and verified payout ledger).
   - Screen 3: Tab 3 (`03 Branded Creator Portal` at `creators.youragency.com` with live streak meter, video-by-video earnings math, and payout arrival status).
2. **Step 2 — Clean Production App (`Business/Products/creator-ops-control-plane/`):**
   - Full Next.js 15 + Supabase Postgres RLS migration (`001_creator_ops_schema.sql`), pure deterministic Payout + Streak + Bot-View Fraud engine (`src/lib/payout-engine.ts`), Multimodal Pre-QA parser (`src/lib/video-qa.ts`), Discord & Shortimize/`viral.app` adapters, full Vitest test suite, and the live 10-second 3-tab interactive demo + real workspace.
3. **Step 3 — Visual Verification, Deploy & Outbound Sprint:**
   - Verify every screen via live headless Chrome screenshots, deploy to Vercel, then use Finley (trained on non-technical `$50k-$500k/mo` UGC & TikTok Shop agency founders) to compile Batch 1 outreach targets.
