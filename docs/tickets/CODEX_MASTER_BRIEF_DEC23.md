# Cadence Ops: Master Codex Astra 6.3 Build Brief (Dec 23, 2026 - 11:00 PM EST Reset)
**Owner:** Jay Singh | **Orchestrator:** Finley | **Team Inputs:** Scout (Market Research), Vega (Design & Copy), Relay (Systems & Tracking)
**Repo:** `jayy8800/creator-ops-control-plane` (base: `main` at `fb88542`)
**Live App:** `https://creator-ops-control-plane.vercel.app`

## Context: What Our Team Researched & Locked Tonight
We operate as a multi-agent team for **Cadence Ops** (an agency back office for $50k-$500k/mo UGC, creator-army, and TikTok Shop agencies). Tonight our team completed:
- **Market & Competitor Proof (Scout):** 50 verified live agencies (`/workspace/cadence-master-audit/AGENCY_LEADS.csv`), top 20 founders' social map (`TOP20_FOUNDERS_SOCIAL.csv`), 8-competitor teardown (`PRICING_AND_GTM_RESEARCH.md`), 6 verified founder YouTube ops documentaries, and live competitor switching triggers (`COMPETITOR_SWITCHING_TRIGGERS.md`).
- **Design & Copy Sign-Off (Vega):** Rejected PR #16's flat light/indigo template and locked **Obsidian Dark (Cinema Control Room)** + `motion` v15 (`docs/tickets/CODEX_SPEC_LANDING_FROM_SCRATCH_V2.md`). Also drafted our 100% faceless Episode 1 documentary script + 17 Remotion card specs (`EPISODE_1_SUPERWALL_SCRIPT.md`).
- **Zero-Cost Attribution & Tracking (Relay):** Designed a $0/mo YouTube-to-Trial attribution plan (`YOUTUBE_TO_TRIAL_TRACKING_PLAN.md`, 30-day first-party UTM cookie `cadence_attrib_v1` + Google Sheets + read-only Supabase).

## Exact Build Order (One Clean PR Per Priority, Proof Before Done)

### Priority 1 (START HERE): From-Scratch Obsidian Dark Landing Page (`/`)
- **Read full spec:** `docs/tickets/CODEX_SPEC_LANDING_FROM_SCRATCH_V2.md`
- **Branch:** `feat/landing-obsidian-v2` from `main` (`fb88542`).
- **Core deliverables:**
  - True **Obsidian Dark (Cinema Control Room)** palette (`#090A0D` / `#111318` / `#181B22`, `#636B7A` >= 3:1 control borders, solid `#F4F5F7` CTA with `#090A0D` ink, Cleared Emerald `#34D399` accent, zero purple glows, zero gradient headlines, zero grid lines).
  - Above-the-fold live clickable **QA & Payout Desk** using real `/demo/sample.mp4` 9:16 video, real `J`/`K`/`Space` shortcuts (never fake `A`/`R`), one-click `Approve clip` -> 8s Undo toast -> `useSpring` ledger total (`$1,240.00 -> $1,490.00`).
  - One persistent obsidian 4-beat sticky scroll stage (`motion` v15 + `AnimatePresence mode="popLayout"` + `useScroll`/`useTransform`) covering multi-handle Roster + duplicate file flagging, vertical Daily QA, Posts & Views + milestone math, and W-9/W-8BEN holds + Wise/Dots CSV close.
  - Zero links to non-existent routes (`/pricing` or `/tools/payout-calculator`) until Priority 2 ships.
- **Verification required:** `npm run typecheck && npm run lint && npm test && npm run build` + Playwright screenshots at `1440x900`, `1280x800`, and `390x844` (plus `prefers-reduced-motion`) with zero console errors, zero overflow.

### Priority 2 (AFTER PR #1 IS GREEN): Pricing, Free Payout Calculator & UTM Attribution
- **Read full specs:**
  - `docs/tickets/CODEX_SPEC_PRICING_AND_FREE_CALCULATOR.md`
  - `docs/tickets/team-inputs/YOUTUBE_TO_TRIAL_TRACKING_PLAN.md`
- **Branch:** `feat/pricing-calculator-utm` from updated `main`.
- **Core deliverables:**
  - `/pricing` (Studio $199 / Agency $399 / Scale $699, unlimited clients, 14-day no-card trial; hold public nav link if Jay wants pricing gated until launch-ready).
  - `/tools/payout-calculator` (free interactive creator payout + W-9/W-8BEN hold toggle + Wise/Dots CSV export).
  - View-sync cap bump (`500 -> 2,500` paid calls/agency/day in config, zero DB migrations).
  - ~30-line first-touch UTM cookie (`cadence_attrib_v1`, 30-day) saved cleanly for signup attribution.

### Priority 3 (SEPARATE FOLDER, NEVER BLOATING `/`): Faceless Episode 1 Remotion Kit
- **Read full spec:** `docs/tickets/team-inputs/EPISODE_1_SUPERWALL_SCRIPT.md`
- **Scope:** Standalone `/workspace/cadence-video-kit` Remotion project scaffolding the 17 programmatic Superwall-style proof cards (zero impact on Next.js app bundle).

## Non-Negotiable Guardrails
1. **Zero production DB migrations** and never touch Supabase `wcifuownrcfvxpnrjvwa` (live project is `orrxjjzihcbwzubhccvc`).
2. **Zero auth, RLS, or payout-math regressions.**
3. **If usage limit hits mid-run:** commit cleanly to the feature branch, write exact resume notes in the PR/handoff, stop, and wait for reset.
4. **Never claim done without passing tests + real desktop and mobile screenshots.**
