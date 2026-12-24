# Cadence Ops: From-Scratch Landing Page Rebuild Spec (v2 - LOCKED FOR CODEX ASTRA 6.3)
**Status:** LOCKED (Cross-checked across Grok Bot Team, Vega Design Director GO, and external repo audit)
**Repo:** `jayy8800/creator-ops-control-plane` (branch from `main` at `fb88542`)
**Live App:** `https://creator-ops-control-plane.vercel.app`
**Builder:** Codex Astra 6.3 (11:00 PM EST run) | **QA Gate:** Finley + Vega (Playwright desktop 1440/1280 + mobile 390)

---

## 1. Hard Repo Honesty Rules (Zero Drift, Zero 404s)
1. **No dead routes:** `/pricing` and `/tools/payout-calculator` do NOT exist yet in `src/app/`. Do NOT link to them on `/` until they are built in a separate ticket. Use `/signup` (`Create agency workspace`) and `#hero-desk` (`Try live payout desk`) as CTAs.
2. **Real shortcuts only:** Verified in `qa-queue.ts`: live app shortcuts are `J` / `K` (next/prev clip), `F` (note), `/` (search), `Space` (play/pause), and `Left` / `Right` (1s seek). Do NOT claim `A` or `R` shortcuts on `/` unless also wired in `/app`.
3. **Batch 4 front and center:** Include **multi-handle Roster**, **Posts & Views**, **Daily QA (duplicate file flagging)**, **W-9 / W-8BEN tax holds**, and **Wise / Dots CSV Payout Close**. Drop "Friday" and "SHA-256" jargon from the hero headline/subhead.
4. **Posts & Views honesty watchpoint:** Frame live post-view tracking cleanly as part of the workspace workflow without promising turnkey auto-sync before provider keys are wired in production.

---

## 2. Locked Art Direction: Obsidian Dark (Cinema Control Room)
Matches the signed-in dark workspace (`#0F0F12`), frames 9:16 vertical creator video (`/demo/sample.mp4`) like a Frame.io grading monitor, and stands apart from 7 light-mode competitors. Zero purple/violet glows, zero gradient headlines, zero decorative grid lines, zero glass blur.

### Verified 60-30-10 WCAG AA Tokens
- **60% Dominant Base:** `#090A0D` flat obsidian canvas.
- **30% Structural Hardware & Typography:**
  - App shell `#111318`, recessed video/row well `#181B22`.
  - Top hardware bevel: `inset 0 1px 0 rgba(255,255,255,0.06)`.
  - Structural dividers: `rgba(255, 255, 255, 0.08)` (layout separators only).
  - Interactive control borders (buttons, inputs, tabs): `#636B7A` (3.46:1 on `#111318`, 3.69:1 on `#090A0D`, passes >= 3:1).
  - Primary ink `#F4F5F7` (18.15:1 on canvas, 17.03:1 on shell).
  - Secondary body `#A1A8B3` (8.26:1 on canvas, 7.76:1 on shell).
  - Muted metadata `#868E9B` (5.99:1 on canvas, 5.22:1 on well).
- **10% Accent + Semantic Financial Data:**
  - Primary CTA button: solid `#F4F5F7` fill with `#090A0D` ink (18.15:1, hover `#FFFFFF`, >= 44px height).
  - Money / cleared accent: **Cleared Emerald** `#34D399` (9.67:1 on `#111318`; Ready pill `#6EE7B7` on `#0B261E` = 10.52:1).
  - Semantic data only: Tax Hold Amber `#FBBF24` (`#FDE68A` on `#291D0B` = 13.23:1), Duplicate Flag Coral `#F87171` (`#FCA5A5` on `#2B1215` = 9.22:1).
- **Fonts (already loaded in `src/app/layout.tsx`):** `Geist` (`500`/`600` display at `-0.04em` tracking and `1.04` line-height; `400` body) + `JetBrains Mono` (`tabular-nums` for dollars, view counts, batch IDs, short file fingerprints `fp:8f3c...a91e`).

---

## 3. Locked Tool Stack & Motion Architecture
- **Stack:** Next.js 15 + React 19 + `motion` v15 (`^15.0.2`, already installed) + CSS `position: sticky` + existing compressed MP4 clips (`/demo/sample.mp4` 131 KB, `/demo/clips/packing.mp4` 99 KB).
- **Explicitly Skipped:** No Framer, no GSAP/ScrollTrigger/Lenis, no Blender/Three.js/Spline/WebGL, no Rive/Remotion on `/`.
- **Motion Rules:**
  - Wrap page in `<MotionConfig reducedMotion="user">`.
  - Keep ONE persistent obsidian hardware frame for the scroll stage.
  - Use `layoutId` ONLY for the active step indicator pill and moving row highlight (never cross-topology panel morphs).
  - Drive scroll progress with `useScroll` + `useTransform` (`scaleY` on GPU).
  - Swap panel bodies via `AnimatePresence mode="popLayout"` (`opacity` + `translateY(8px)`, `220ms`, `cubic-bezier(0.23, 1, 0.32, 1)`).
  - Animate Hero payout total with `useSpring`.

---

## 4. Hero & 4-Beat Scroll Choreography
### Above-the-Fold 3-Second Hero (`1440x900`, visible without scrolling)
- **H1:** `Stop chasing clips, views, and payout spreadsheets.`
- **Subhead:** `One control room for UGC and TikTok Shop agencies to flag duplicate uploads, review vertical drafts, lock live post views, and export clean Wise or Dots payout files.`
- **CTAs:** Solid `#F4F5F7` button `Create agency workspace` (`/signup`) + quiet link `Try live payout desk` (`#hero-desk`).
- **Interactive QA & Payout Desk (`#hero-desk`):**
  - Left monitor: Real muted looping 9:16 clip (`/demo/sample.mp4`, `sample.jpg` poster) inside `#181B22` matte with `Space` play/pause and clickable queue items (`@devon.ugc · 48.2K views · $150 base + $100 milestone`, `@kyle.clips · Duplicate file flag · $150 excluded`).
  - Right ledger: `JetBrains Mono` `tabular-nums` totals (`Ready for CSV $1,240.00`, `Tax Hold $220.00`, `Duplicate Flagged 1`).
  - One-click proof loop: Clicking `Approve clip` (or stepping rows with real `J`/`K`) moves `@devon.ugc` into Ready (`220ms`), triggers an 8-second Undo toast with linear countdown bar (Undo reverses cleanly), springs Ready total `$1,240.00 -> $1,490.00` (`+$250.00` emerald delta), and keeps `@maya.creates` locked on `Tax Hold ($220.00)`.

### 4-Beat Sticky Scroll Stage (One Persistent Obsidian Frame)
1. **Intake & Multi-Handle Roster:** Creator submits clip + linked TikTok/IG/YouTube handles; duplicate file hash flags automatically.
2. **Vertical Daily QA:** Operator reviews 9:16 clip with `J`/`K`/`Space`, approves or leaves timestamped note (`F`), 8-second undo safety net.
3. **Posts & Views + Milestone Math:** Live post views tie directly into base + view-milestone payout rules.
4. **Tax Holds & Payout Close:** Missing W-9/W-8BEN rows lock amber automatically; compliant rows export to a proof-backed Wise or Dots CSV (`0% payout fees`).

---

## 5. Verification Gate Before Merge
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass with zero errors.
- Local Playwright captures at `1440x900`, `1280x800`, and `390x844` (plus `prefers-reduced-motion`) with zero console errors, zero CSP violations, zero horizontal overflow, and verified interactive Hero Approve -> Undo + CSV export states.
- Zero DB migrations, zero auth/RLS/payout-math changes.

---

## 6. Verified Competitor Copy Guardrails (From Scout's `COMPETITOR_SWITCHING_TRIGGERS.md`)
- Never claim competitors universally lack pre-post review or W-9/W-8 (Trackr includes them on Full UGC at $220/mo yearly).
- Never claim cross-platform video-frame duplicate matching (viral.app groups cross-posted copies by frame comparison). Say **exact duplicate file flagging** before payout.
- Safe, 100% verified positioning angles:
  1. "Tracking tells you what happened. Payout close is where agencies lose hours."
  2. "Review and payouts should not be locked behind higher tiers or 3% payout fees" (viral.app Pro caps at 15 creators + 3% payout fee; Shortimize uses Contra 2% + $5/batch; Cadence Ops exports clean Wise/Dots CSV at 0% payout fee).
  3. "Flag exact duplicate files before they get paid twice."
