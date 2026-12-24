# Codex Astra 6.3 Spec: Pricing Page (`/pricing`), Free Payout Calculator (`/tools/payout-calculator`), & View-Sync Cap Bump

**Target repo:** `jayy8800/creator-ops-control-plane`
**Base branch:** `main` (wait until PR #16 and PR #17 merge, or branch from `main` after merge)
**New branch name:** `feat/pricing-and-free-payout-calculator`
**Risk level:** Safe UI + public tool + config constant (ZERO DB migrations, ZERO auth/RLS changes, ZERO existing payout-math changes)

---

## 1. Goal & Scope
Build the first two GTM conversion surfaces for Cadence Ops in one clean, test-verified PR, plus raise the default paid view-sync agency cap from `500` to `2500`:
1. **`/pricing` (Public Pricing Page):** Implement Vega's 1-for-1 honest pricing blueprint (`Studio $199/mo`, `Agency $399/mo`, `Scale $699/mo`, Monthly vs Annual 20% toggle, unlimited clients on every tier, Founding 10 cohort banner, 5 objection FAQs).
2. **`/tools/payout-calculator` (Free SEO Wedge #1: Creator Payout Calculator + Wise/Dots CSV Builder):** Public, no-login interactive tool where agencies add creators (handle, clips approved, rate per clip, bonus, tax form status: `W-9`, `W-8BEN`, or `Missing`), see instant Ready-to-Pay vs Held totals, and download a real Wise or Dots payout CSV matching Cadence Ops's exact CSV format.
3. **View-Sync Daily Cap Bump:** Raise the default paid view-sync daily cap per agency from `500` to `2500` (with env override preserved) so 1,000-creator agencies (~800 paid calls/day on daily sync) are not artificially throttled once ScrapeCreators/YouTube keys are added.

---

## 2. Design & Copy Guardrails (Strict)
- **Palette:** Match PR #16's crisp light-mode 60-30-10 tokens (`#FFFFFF` / `#F8FAFC` base, `#0F172A` ink, `#4F46E5` solid indigo primary CTAs, semantic green/amber/red status pills). Zero ghost primary buttons.
- **Typography & Punctuation:** Plain, simple English. **Zero em dashes (`—`) or en dashes (`–`) anywhere** in copy or UI labels.
- **1-for-1 Honesty Rules:**
  - Say "flag duplicate uploads" (exact SHA-256 match), never "block duplicates".
  - Frame view tracking honestly as "Posts & Views table (ready for daily view sync once connected)" until live keys are activated.
  - Note honestly that Cadence Ops tracks W-9 / W-8BEN / W-8BEN-E status and holds payouts (do not claim automated W-9 PDF upload yet).
  - Do not link `/pricing` or `/tools/payout-calculator` to any fake Stripe checkout; wire trial CTAs to the existing onboarding/signup route (or `/onboard`).

---

## 3. Exact Requirements

### A. `/pricing`
- **Hero:**
  - H1: `Simple pricing that never taxes you for winning new clients.`
  - Subhead: `Every plan includes unlimited brand workspaces, daily clip QA, duplicate upload flags, W-9 payout holds, and Friday Wise or Dots CSV exports.`
  - Interactive Monthly / Annual (Save 20%) toggle.
  - Trust strip: `14-day free trial. No credit card required. Cancel anytime.`
- **3 Pricing Cards:**
  1. **Studio:** `$199/mo` (`$159/mo` billed annually at `$1,908/yr`) | Up to 50 active creators | Unlimited clients | 3 team seats.
  2. **Agency** *(Recommended badge + solid indigo `#4F46E5` CTA)*: `$399/mo` (`$319/mo` billed annually at `$3,828/yr`) | Up to 250 active creators | Unlimited clients | 10 team seats.
  3. **Scale:** `$699/mo` (`$559/mo` billed annually at `$6,708/yr`) | Unlimited active creators | Unlimited clients | Unlimited team seats | Priority setup and support.
- **Included on Every Plan:** 7-item honest checklist from `/workspace/cadence-master-audit/VEGA_PRICING_PAGE_BLUEPRINT.md`.
- **Definitions strip:** "What counts as an active creator?" + "Why unlimited clients?"
- **Founding 10 Agency Cohort banner:** First 10 agencies lock annual pricing (`$159 / $319 / $559 per month`) for 12 months on monthly billing + hands-on roster and Wise/Dots setup.
- **5 Objection FAQs:** Exact 5 buyer Q&As from `VEGA_PRICING_PAGE_BLUEPRINT.md`.
- Add clean nav/footer links to `/pricing` and `/tools/payout-calculator` without cluttering the hero nav.

### B. `/tools/payout-calculator`
- **No login required**, 100% client-side, instant sample rows preloaded (3 realistic creators: 2 Ready with W-9/W-8BEN, 1 Held with Missing W-9) so visitors see value in 2 seconds.
- **Controls:**
  - Add / edit / remove creator rows (`Name`, `Handle`, `Email`, `Approved Clips`, `Rate ($)`, `Bonus ($)`, `Tax Form`: `W-9 Verified` | `W-8BEN Verified` | `Missing W-9`).
  - Live summary cards: `Total Ready to Pay ($)`, `Held for Missing Tax Form ($)`, `Creators Ready vs Held`.
  - **Export Wise CSV** and **Export Dots CSV** buttons: export ONLY ready rows (excluding held rows, with a clear label explaining why held creators are excluded) using the same column headers as Cadence Ops's existing payout CSV exporter.
  - Bottom conversion banner: `Tired of rebuilding this every week? Cadence Ops ties every payout row to approved clips and W-9 holds automatically.` -> solid indigo CTA to 14-day free trial.

### C. View-Sync Daily Cap Bump
- Locate the default `500` paid calls/agency/day cap in the view-sync module (keep env override intact), raise default to `2500`, and update/add unit test coverage for the default cap.

---

## 4. Proof-Before-Done Verification Checklist (Required Before Opening PR)
1. `npm run typecheck` passes with 0 errors.
2. `npm test` passes (all existing tests + new unit tests for payout calculator CSV/hold logic and updated view-sync cap).
3. `npm run build` passes cleanly.
4. Capture and visually inspect desktop (`1440x900`) and mobile (`390x844`) screenshots of `/pricing` and `/tools/payout-calculator` (0 console errors, 0 horizontal overflow, zero em dashes).
5. Open a **draft PR** against `jayy8800/creator-ops-control-plane` so Finley and Vega can run Visual QA Sign-Off before merging.
