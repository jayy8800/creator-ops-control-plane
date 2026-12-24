# Cadence Ops YouTube-to-Trial Tracking Plan ($0/mo Native Extension)

Prepared by Relay on December 23, 2026 (America/Toronto).
Status: **DRAFT SPEC ONLY (ZERO LIVE EXTERNAL CHANGES, ZERO PAID TOOLS, ZERO LIVE ROUTINES UNTIL JAY'S GO)**.
Extends:
- `/workspace/cadence-master-audit/NATIVE_LEAD_TRACKER_SPEC.md` (Tabs `Leads`, `Trials`, `Scorecard`, universal `domain_key`)
- Relay's `automation-blueprint-and-tool-audit` and `crm-and-lead-follow-up-delivery` skills

---

## Executive Summary & Honest Cost Comparison

We do NOT pay for Bitly Pro, HubSpot, Mixpanel, PostHog paid tiers, Make, or Zapier to track YouTube Episode 1 viewers. Instead, we use **standard UTM links + a 30-day first-party browser cookie in Next.js + read-only Supabase (`orrxjjzihcbwzubhccvc`) trial metadata + 1 new tab (`YouTube_Funnel`) in our existing Google Sheet**.

| Option | Monthly Cost | Pros | Trade-offs | Verdict |
| --- | --- | --- | --- | --- |
| **A. Native UTM + First-Party Cookie + Existing Supabase + Google Sheets + Free YouTube Studio** | **$0/mo incremental** | Zero new SaaS bill; exact video-to-trial and video-to-payout-CSV attribution; zero ad-blocker drop-off on signup capture; joins cleanly into `Trials` tab | Requires 1 small Codex snippet (~30 lines) to persist UTM params through `/signup`; YouTube view counts pasted weekly from YouTube Studio | **RECOMMENDED NOW (0 to 10+ paying retainers)** |
| **B. Free Vercel Analytics / PostHog Free Tier + Sheets** | **$0/mo** (until free cap) | Adds automatic pageview and click charts without custom click counters | Still needs first-party UTM persistence into Supabase to connect clicks to actual trial workspaces | **OPTIONAL ADD-ON** for click counts only |
| **C. Paid Attribution / CRM (HubSpot, Bitly Pro, Zapier, Make)** | **$20-$100+/mo** | Pre-built dashboards and branded short links | Unnecessary pre-revenue burn; duplicates what Next.js + Supabase + Sheets already hold | **DO NOT BUY** before Founding 10 retainers cover spend |

### Live-Route Honesty Check (Verified Against Repo)
- **Live today (`HTTP 200`):** `/` (landing page) and `/signup` on `https://creator-ops-control-plane.vercel.app`.
- **Planned / NOT live yet:** `/tools/payout-calculator` and `/pricing` do not exist in `src/app/` yet.
- **Rule:** Never publish a YouTube description or pinned-comment link pointing to `/tools/payout-calculator` until Finley verifies it live (`HTTP 200`) on production. Until then, Episode 1 links point only to `/` and `/signup`.

---

## Part 1: Measurable Goal, Done Check & Usage Budget

- **Primary Goal:** Attribute every inbound viewer from YouTube Episode 1 ("I Studied 50+ UGC & TikTok Shop Agencies. Here Is What Actually Breaks.") and future episodes all the way from **video click -> landing page or future calculator -> `/signup` -> 14-day trial activation (`exported_payout_csv`)** at **$0/mo incremental cost**.
- **Done Check (Setup & Verification Phase):**
  1. Every YouTube link uses the strict lowercase `snake_case` UTM schema below (0 typos, 0 spaces, 0 dead 404 routes).
  2. Clicking a UTM link on `/` and navigating to `/signup` preserves `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `first_landing_path` across pages and writes them to the new workspace/signup record in Supabase (`orrxjjzihcbwzubhccvc`).
  3. Read-only sync pulls those attribution fields into the `Trials` tab of the Master Google Sheet (`Cadence Ops Lead & Trial Tracker`), and `YouTube_Funnel` formulas automatically count signups and activated trials per episode and link placement.
  4. Test traffic (`utm_content=internal_test`) is excluded from real funnel totals.
- **Usage & Token Budget:**
  - **0 hourly schedules and 0 paid webhook relays.**
  - Reuses the single post-launch daily read-only `Trials` sync from `NATIVE_LEAD_TRACKER_SPEC.md` (no extra routine needed).

---

## Part 2: Human-Judgment Decision Table, Attribution Rules & Anti-Jobs

### Source-of-Truth Hierarchy
1. **Live Cadence Ops Supabase DB (`orrxjjzihcbwzubhccvc`, read-only for Relay):** Official source for trial signups, persisted UTM fields, and product activation (`clips_uploaded_count`, `qa_reviews_completed`, `payout_csv_exported`).
2. **YouTube Studio (free native analytics):** Official source for video impressions, CTR, views, and watch time.
3. **Master Google Sheet (`Cadence Ops Lead & Trial Tracker`):** Joins outbound `Leads`, inbound `Trials`, and `YouTube_Funnel` in one place for Jay.

### Attribution & Dedupe Decision Table

| Scenario | How It Is Classified | Join Behavior | Human Review Needed |
| --- | --- | --- | --- |
| Viewer clicks YouTube UTM link -> lands on `/` -> signs up on `/signup` same day or within 30 days | `acq_source = youtube`, `acq_campaign = ep01_...`, `acq_content = desc_top_home` | First-touch cookie (`cadence_attrib_v1`, 30-day TTL) survives navigation; never overwritten by direct return visits | None (automatic) |
| Viewer clicks YouTube link -> signs up with agency work email (`alex@brighterclick.com`) that already exists in `Leads` | `acq_source = youtube` (plus `Leads.pipeline_stage` updates to `trial_active`) | Joins on `domain_key = brighterclick.com` so Jay sees both Scout's research row and YouTube attribution | None (automatic) |
| Viewer clicks YouTube link -> signs up with personal email (`gmail.com`, `outlook.com`, `icloud.com`, `yahoo.com`) | `acq_source = youtube`, `domain_key = PERSONAL_EMAIL` | NEVER merged with other Gmail users; flagged `needs_agency_domain` in `Trials` for Jay to tag if they share their agency name | Optional (Jay tags if high-intent) |
| Viewer uses future `/tools/payout-calculator` without signing up | Anonymous tool use only (`calc_exports` counter if enabled) | No PII stored; if they click "Save in Cadence Ops" -> `/signup`, existing cookie carries `first_landing_path = /tools/payout-calculator` | None |
| Jay or a teammate tests a link using `utm_content=internal_test` or internal test email | Excluded from `YouTube_Funnel` and `Scorecard` formulas | Filtered out via formula condition `acq_content <> "internal_test"` | None |

### Explicit Anti-Jobs (Relay Must Never Do)
- **Never** alter production Supabase tables or run migrations directly; any 6-field attribution persistence on `/signup` is implemented by Finley/Codex via PR and approved by Jay.
- **Never** touch legacy Supabase project `wcifuownrcfvxpnrjvwa`.
- **Never** add third-party ad pixels, heavy tracking scripts, or paid link shorteners.
- **Never** send automated follow-up emails to YouTube trial signups without Jay's explicit approval (draft-and-wait rule from `NATIVE_LEAD_TRACKER_SPEC.md` still applies 100%).

---

## Part 3: Strict UTM Naming Standard, Next.js Capture & Google Sheets Extension

### 1. Strict UTM Naming Convention (Lowercase `snake_case` Only)

| Parameter | Fixed Pattern | Allowed Values / Examples |
| --- | --- | --- |
| `utm_source` | Platform | `youtube` (future: `linkedin`, `x`, `reddit`) |
| `utm_medium` | Channel type | `organic_video` (always fixed for YouTube uploads so channel rollups stay clean) |
| `utm_campaign` | `ep{NN}_{short_topic}` | `ep01_50_agencies_study`, `ep02_payout_mistakes` |
| `utm_content` | `{placement}_{target}` | `desc_top_home`, `desc_mid_calc`, `pinned_signup`, `bio_home`, `internal_test` |

### 2. Ready-to-Use Episode 1 Link Map

Use ONLY the **Live Now** rows until `/tools/payout-calculator` is built and verified `HTTP 200`:

| Placement | Status | Exact Destination URL |
| --- | --- | --- |
| Top of Video Description (Line 1-2) | **LIVE NOW** | `https://creator-ops-control-plane.vercel.app/?utm_source=youtube&utm_medium=organic_video&utm_campaign=ep01_50_agencies_study&utm_content=desc_top_home` |
| Pinned Comment (Direct Trial CTA) | **LIVE NOW** | `https://creator-ops-control-plane.vercel.app/signup?utm_source=youtube&utm_medium=organic_video&utm_campaign=ep01_50_agencies_study&utm_content=pinned_signup` |
| Description Calculator Link | **HOLD UNTIL LIVE (`HTTP 200`)** | `https://creator-ops-control-plane.vercel.app/tools/payout-calculator?utm_source=youtube&utm_medium=organic_video&utm_campaign=ep01_50_agencies_study&utm_content=desc_mid_calc` |
| Pre-Launch QA Test Link | **TEST ONLY** | `https://creator-ops-control-plane.vercel.app/?utm_source=youtube&utm_medium=organic_video&utm_campaign=ep01_50_agencies_study&utm_content=internal_test` |

### 3. Minimal Next.js + Supabase Capture Spec (Handoff Note for Finley / Codex)

Zero paid tools, zero external scripts (~30 lines of client code + 1 JSONB or 6 nullable text columns):
1. **Capture on any public entry route (`/`, `/signup`, future `/tools/payout-calculator`):**
   - Read `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` from `window.location.search`.
   - If `utm_source` is present AND cookie/localStorage key `cadence_attrib_v1` is not already set (first-touch lock), save JSON with a 30-day expiry:
     `{ utm_source, utm_medium, utm_campaign, utm_content, first_landing_path, first_seen_at }`.
2. **Persist on `/signup` submit:**
   - Send `cadence_attrib_v1` alongside signup payload and store it on the workspace or user signup metadata in live Supabase (`orrxjjzihcbwzubhccvc`).
   - If `cadence_attrib_v1` is empty, store `utm_source = "direct"`.
3. **Optional zero-cost click count:**
   - Use free **Vercel Web Analytics** (built into the existing Vercel project) to see exact query-string visits by `utm_campaign` and `utm_content` with zero database writes.

### 4. Google Sheets Extension (`Cadence Ops Lead & Trial Tracker`)

#### A. Add 4 Columns to Existing Tab 2 (`Trials`)
Append columns 12 through 15 to Tab 2 from `NATIVE_LEAD_TRACKER_SPEC.md`:
- `acq_source` (`youtube`, `outbound_csv`, `linkedin`, `direct`)
- `acq_campaign` (e.g., `ep01_50_agencies_study` or `none`)
- `acq_content` (e.g., `desc_top_home`, `pinned_signup`, `desc_mid_calc`)
- `first_landing_path` (`/`, `/signup`, `/tools/payout-calculator`)

#### B. Add Tab 4: `YouTube_Funnel` (1 Row per Episode + Placement)

| # | Column Name | Source | Type / Formula |
| --- | --- | --- | --- |
| 1 | `episode_id` | Manual | `ep01`, `ep02` |
| 2 | `publish_date` | Manual | `YYYY-MM-DD` |
| 3 | `video_url` | Manual | YouTube URL |
| 4 | `utm_campaign` | Manual | Exact `utm_campaign` key (join key) |
| 5 | `utm_content` | Manual | Exact `utm_content` key (`desc_top_home`, `pinned_signup`, `desc_mid_calc`) |
| 6 | `target_url` | Manual | Full UTM URL placed in YouTube |
| 7 | `yt_views` | Manual weekly paste | Integer from YouTube Studio |
| 8 | `landing_clicks` | Manual weekly paste | Integer from free Vercel Analytics (filtered by `utm_campaign` + `utm_content`) |
| 9 | `calc_exports` | Future optional | Integer (future `/tools/payout-calculator` CSV exports) |
| 10 | `trial_signups` | Sheet formula | `COUNTIFS(Trials!acq_source,"youtube", Trials!acq_campaign, D2, Trials!acq_content, E2, Trials!acq_content, "<>internal_test")` |
| 11 | `activated_trials` | Sheet formula | `COUNTIFS(Trials!acq_source,"youtube", Trials!acq_campaign, D2, Trials!acq_content, E2, Trials!payout_csv_exported, TRUE)` |
| 12 | `paid_conversions` | Sheet formula | `COUNTIFS(Trials!acq_source,"youtube", Trials!acq_campaign, D2, Trials!acq_content, E2, Trials!activation_status, "converted")` |
| 13 | `view_to_trial_pct` | Sheet formula | `IFERROR(J2/G2, 0)` |

#### C. Add 2 Summary Rows to Existing Tab 3 (`Scorecard`)
- `Inbound YouTube Trials (All Time / This Week)` (formula from `Trials` where `acq_source = "youtube"` and `acq_content <> "internal_test"`)
- `YouTube vs Outbound Activation Rate (%)` (compares `% reaching exported_payout_csv` between `youtube` and `outbound_csv` so Jay sees which channel brings agencies that actually run payouts)

---

## Part 4: Feedback Signal, Golden-Case Test & Staged Rollout

### Weekly Health & Hygiene Checks
- **Dead-link check:** Confirm every `target_url` in `YouTube_Funnel` returns `HTTP 200` before Episode 1 publishes.
- **Orphan-UTM check:** Flag any `Trials` row where `acq_source = "youtube"` has an `acq_campaign` not listed in `YouTube_Funnel` (catches link typos immediately).
- **Test-pollution check:** Confirm `internal_test` rows are excluded from `YouTube_Funnel` and `Scorecard`.

### Staged Rollout (Zero Extra Routines Required)
1. **Stage 0 (Now - Draft):** Spec verified on disk; zero live DB or Sheet changes.
2. **Stage 1 (After Codex Wires 30-Line UTM Persistence):** Run 1 incognito golden-case test with `utm_content=internal_test`: open `/` with UTM -> click through to `/signup` -> confirm UTM fields land in Supabase (`orrxjjzihcbwzubhccvc`) -> confirm `Trials` + `YouTube_Funnel` formulas work and filter out `internal_test`.
3. **Stage 2 (Episode 1 Publish):** Paste only verified `HTTP 200` UTM links into Episode 1 description and pinned comment; log 1 row per placement in `YouTube_Funnel`.
4. **Stage 3 (Once `/tools/payout-calculator` Ships):** Add the `desc_mid_calc` link to Episode 1 description (and Episode 2+) and track calculator-to-signup conversion in the exact same sheet.
