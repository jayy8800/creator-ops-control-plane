# Cadence Ops Pricing Page Blueprint, Founding 10 Offer & 5 Comparison Pages Plan

Prepared by Vega on December 23, 2026 (America/Toronto).
Status: **DRAFT FOR JAY'S APPROVAL (HOLD PUBLISHING until Jay confirms 100% launch-ready)**.
Sources verified live on Dec 23, 2026: `/workspace/cadence-master-audit/PRICING_AND_GTM_RESEARCH.md` (Scout) and live app screenshots in `/workspace/morning-visual-dec23/`.

---

## 1. 4-Part Goal Spec
- **Goal:** Convert $50k-$500k/mo UGC, creator-army, and TikTok Shop agencies into 50 monthly retainers ($11k-$15k+ MRR), starting with the Founding 10 cohort.
- **Judgment / 1-for-1 Honesty Rule:** Charge by active creators, never per client (unlike SideShift and Viralytics). Do NOT promise live automated view syncing on the pricing page until ScrapeCreators/YouTube keys are live and tested; frame view tracking honestly as "Posts & Views log (live view sync ready when enabled)" until turned on. Note honestly that Cadence Ops stores tax form type and enforces payout holds today (automated W-9 PDF file collection is not built yet).
- **Handoff:** Once Jay approves, Finley builds `/pricing` and the 5 `/compare/*` pages using this exact copy and our light-mode 60-30-10 design tokens.
- **Feedback Signal:** Fresh `1440x900` desktop + `390x844` mobile screenshots passing Visual QA Sign-Off Gate, zero console errors, zero overflow, zero em dashes.

---

## 2. Pricing Page Copy & Tier Structure

### Page Hero
- **H1:** `Simple pricing that never taxes you for winning new clients.`
- **Subhead:** `Every plan includes unlimited brand workspaces, daily clip QA, duplicate upload flags, W-9 payout holds, and Friday Wise or Dots CSV exports.`
- **Billing Toggle:** `Monthly` | `Annual (Save 20%)` (default to Monthly or show both transparently; no hidden annual-only tricks).
- **Trial Trust Strip:** `14-day free trial. No credit card required. Cancel anytime.`

### Tiers (3 Clean Cards)

1. **Studio**
   - **Price:** `$199/mo` (or `$159/mo` billed annually at `$1,908/yr`)
   - **Best for:** `Growing UGC agencies around $50k/mo.`
   - **Limits:** `Up to 50 active creators`, `Unlimited clients`, `3 team seats`
   - **CTA (secondary outline or solid indigo):** `Start 14-day free trial`

2. **Agency** *(Highlighted Recommended Plan - solid indigo `#4F46E5` CTA)*
   - **Price:** `$399/mo` (or `$319/mo` billed annually at `$3,828/yr`)
   - **Best for:** `Creator-army agencies running $100k to $300k/mo.`
   - **Limits:** `Up to 250 active creators`, `Unlimited clients`, `10 team seats`
   - **CTA (solid indigo):** `Start 14-day free trial`

3. **Scale**
   - **Price:** `$699/mo` (or `$559/mo` billed annually at `$6,708/yr`)
   - **Best for:** `High-volume agencies up to $500k/mo+.`
   - **Limits:** `Unlimited active creators`, `Unlimited clients`, `Unlimited team seats`, `Priority setup and support`
   - **CTA:** `Start 14-day free trial`

### Included on Every Plan (1-for-1 Honest Feature List)
- Private creator upload links and agency roster
- Fast Daily QA review queue with keyboard shortcuts
- SHA-256 exact-duplicate file flagging at intake
- W-9, W-8BEN, and W-8BEN-E payout hold tracking and chase queue
- Proof-backed Friday Payout Close with Wise and Dots CSV export
- Creator portal and signed client links
- Posts & Views table (ready for daily view sync once connected)

### Clear Definitions (Right Below Cards)
- **What counts as an active creator?** Any creator who submits at least one clip or has an active tracked post in that billing month. Inactive roster profiles cost $0.
- **Why unlimited clients?** Per-client pricing punishes agency growth. Add as many brand workspaces as you win without raising your bill.

### Founding 10 Agency Offer Banner (Below Tiers)
- **Headline:** `Founding 10 Agency Cohort`
- **Body:** `The first 10 agencies lock the annual rate ($159 / $319 / $559 per month) for 12 months on monthly billing, get hands-on roster and Wise/Dots setup directly with the founder, and shape the next roadmap sprints.`
- **CTA:** `Apply for a Founding 10 spot` *(keep gated/draft until Jay says launch-ready)*

### Objection FAQ (5 Buyer-Driven Questions)
1. **Do I pay extra when I sign a new client?**
   `No. Every plan includes unlimited client workspaces. You only upgrade as your active monthly creator roster grows.`
2. **Does Cadence Ops send money automatically?**
   `No. Cadence Ops locks your approved clips, holds missing tax forms, and exports one clean CSV for Wise or Dots so you stay in full control of every transfer.`
3. **Do you charge a percentage fee on creator payouts?**
   `Zero payout fees. Keep 100% of your agency margin.`
4. **How does duplicate detection work?**
   `Every uploaded video gets a SHA-256 file fingerprint. If the same raw file is submitted again, Cadence Ops flags it at intake before anyone reviews or pays it twice.`
5. **Can we try it before migrating our whole roster?**
   `Yes. Every plan starts with a 14-day free trial with no credit card required and a sample agency workspace you can test in two minutes.`

---

## 3. Plan for the 5 Comparison Pages (`/compare/*`)

Every comparison page uses the same honest, non-attacking structure: (1) 1-sentence positioning split ("Choose X if..., Choose Cadence Ops if..."), (2) verified live feature & pricing table with check dates, (3) 3 concrete workflow gaps (Friday Payout Close, W-9 holds, zero per-client tax), and (4) CTA to the free Friday Payout Calculator or 14-day trial.

1. **`/compare/cadence-ops-vs-trackr`**
   - **Angle:** Trackr (`$150-$275/mo`) is great for post-publication view tracking; Cadence Ops owns pre-posting Daily QA, SHA-256 duplicate flags, W-9 holds, and Friday Wise/Dots payout CSVs.
2. **`/compare/cadence-ops-vs-viral-app`**
   - **Angle:** viral.app (`$199-$599/mo`) caps Pro at 15 active creators and takes a 3% payout fee; Cadence Ops gives 50 active creators on Studio, unlimited clients, and 0% payout fees.
3. **`/compare/cadence-ops-vs-sideshift`**
   - **Angle:** SideShift charges agencies `$150/mo + $149-$849/mo per client` as a marketplace; Cadence Ops gives multi-client agencies unlimited brand workspaces under one flat back-office bill.
4. **`/compare/cadence-ops-vs-agencybase`**
   - **Angle:** AgencyBase (`$99-$599/mo`) is a general content production Kanban and CRM; Cadence Ops is built specifically for high-volume creator clip QA, duplicate flags, W-9 holds, and Friday creator payroll.
5. **`/compare/cadence-ops-vs-spreadsheets`**
   - **Angle:** Replaces the 4-tool Google Sheets + Drive + Slack + manual Wise CSV Friday nightmare with one clean workspace, paired directly with our free Friday Creator Payout Calculator.
