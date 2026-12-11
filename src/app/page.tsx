import Link from "next/link";
import { AlertIcon, ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";
import { DEMO_CREATOR_ROSTER, ROSTER_SCALE_META } from "@/lib/demo-data";
import { formatCents, runWeeklyPayoutAudit } from "@/lib/payout-engine";

export default function LandingPage() {
  const audit = runWeeklyPayoutAudit({
    periodLabel: "Week 49 · Dec 2 - Dec 8, 2026",
    creators: DEMO_CREATOR_ROSTER,
    rosterScaleMultiplier: ROSTER_SCALE_META,
  });

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#18181B]">
      {/* Warm Floating Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E1D6]/90 bg-[#F5F3EE]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" translate="no">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3730A3] font-serif text-[16px] italic text-white shadow-sm"
              aria-hidden="true"
            >
              C
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#18181B]">
              Cadence&nbsp;Ops
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[13px] font-medium text-[#57534E] md:flex">
            <a href="#pipeline" className="transition-colors hover:text-[#18181B]">
              How It Plugs In
            </a>
            <a href="#ownership" className="transition-colors hover:text-[#18181B]">
              Who Controls What
            </a>
            <Link href="/app" className="transition-colors hover:text-[#18181B]">
              Operator Workspace
            </Link>
            <Link href="/portal" className="transition-colors hover:text-[#18181B]">
              Creator Portal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/portal"
              className="press-btn hidden rounded-full border border-[#D8D1C4] bg-white/85 px-4 py-2 text-[13px] font-medium text-[#18181B] hover:border-[#B9B0A0] hover:bg-white sm:inline-flex"
            >
              Creator Portal
            </Link>
            <Link
              href="/app"
              className="press-btn inline-flex items-center gap-1.5 rounded-full bg-[#3730A3] px-4 py-2 text-[13px] font-medium text-white shadow-sm hover:bg-[#312E81]"
            >
              <span>Open Live Workspace</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Sunlit Warm Editorial Hero Stage */}
        <section className="relative overflow-hidden border-b border-[#E6E1D6]">
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/images/hero-editorial-stage.jpg"
              alt=""
              width={1600}
              height={900}
              fetchPriority="high"
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#F5F3EE]/35 via-transparent to-[#F5F3EE]" />
          </div>

          <div className="relative mx-auto max-w-[1220px] px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20">
            {/* Editorial Headline & CTA */}
            <div className="mx-auto max-w-[820px] text-center">
              <h1 className="text-[42px] font-semibold leading-[1.04] tracking-[-0.035em] text-[#18181B] sm:text-[62px]">
                Stop losing Fridays to video QA,{" "}
                <span className="font-serif font-normal italic text-[#3730A3]">fake views,</span>{" "}
                and broken payout sheets.
              </h1>
              <p className="mx-auto mt-5 max-w-[58ch] text-[16px] leading-[1.6] text-[#57534E] sm:text-[17px]">
                Built for high-volume UGC studios, app-growth teams, and TikTok Shop agencies
                running 25 to 300+ creators. Plugs directly into your existing Discord, Airtable,
                viral.app, and Dots or Wise accounts with zero migration.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/app"
                  className="press-btn inline-flex items-center gap-2 rounded-full bg-[#3730A3] px-6 py-3 text-[14px] font-medium text-white shadow-md shadow-[#3730A3]/20 hover:bg-[#312E81]"
                >
                  <span>Open Live Operator Workspace</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/app?view=connections"
                  className="press-btn inline-flex items-center gap-2 rounded-full border border-[#D8D1C4] bg-white/90 px-6 py-3 text-[14px] font-medium text-[#18181B] shadow-xs hover:border-[#B9B0A0] hover:bg-white"
                >
                  <span>Inspect Webhooks &amp; Rules</span>
                </Link>
              </div>
            </div>

            {/* Tactile Floating Product Showcase Card */}
            <div className="editorial-card mt-12 overflow-hidden bg-white/95 backdrop-blur-sm">
              {/* Quiet Studio Window Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE8DF] bg-[#FAF9F5] px-5 py-3">
                <div className="flex items-center gap-2.5 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-2.5 py-0.5 font-medium text-[#15803D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                    <span>Live Control Plane</span>
                  </span>
                  <span className="font-mono text-[#57534E]">
                    Apex UGC Studio · {audit.creatorCount} payees · {audit.burnerAccountCount} accounts
                  </span>
                </div>
                <Link
                  href="/app"
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#3730A3] hover:underline"
                >
                  <span>Click inside full /app workspace</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12">
                {/* Left: Real 9:16 UGC Creator Frame with Live QA Flag */}
                <Link
                  href="/app?view=qa"
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#18181B] lg:col-span-4"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <img
                      src="/images/creator-clip-sofia.jpg"
                      alt="Creator Sofia recording a morning UGC draft clip"
                      width={768}
                      height={1366}
                      fetchPriority="high"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/90 via-[#18181B]/20 to-transparent" />

                    {/* Top R2 Badge */}
                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                      <span className="rounded-full bg-[#18181B]/70 px-2.5 py-1 font-mono text-[10px] font-medium text-white backdrop-blur-md">
                        @sofia.macros · CalAI
                      </span>
                      <span className="rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#18181B]">
                        0:14 / 0:34
                      </span>
                    </div>

                    {/* Bottom Live Timestamped Flag Overlay */}
                    <div className="absolute right-3 bottom-3 left-3 space-y-2.5">
                      <div className="rounded-xl border border-[#FDBA74]/60 bg-[#FFF4ED]/95 p-3 backdrop-blur-md">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#C2410C]">
                            <AlertIcon className="h-3 w-3" />
                            <span>FLAG AT 0:14 · FTC CLAIM</span>
                          </span>
                          <span className="font-mono text-[10px] font-medium text-[#7C2D12]">
                            3/4 pass
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] leading-[1.4] text-[#431407]">
                          &ldquo;clinically guaranteed to melt 10 lbs&rdquo; needs 1-line re-record
                          before posting.
                        </p>
                      </div>

                      {/* Tactile Timeline Scrubber Bar */}
                      <div className="flex items-center gap-2 rounded-full bg-[#18181B]/75 px-3 py-1.5 backdrop-blur-md">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
                          <div className="h-full w-[42%] rounded-full bg-[#FDBA74]" />
                        </div>
                        <span className="font-mono text-[10px] text-white/90">
                          [R] Send fix to Discord
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Right: Warm Fintech Friday Payout Pre-Flight Preview */}
                <div className="flex flex-col justify-between lg:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#18181B]">
                          Friday Payout Pre-Flight
                        </h2>
                        <p className="text-[13px] text-[#57534E]">
                          {audit.periodLabel} · Burner accounts collapsed into legal payees
                        </p>
                      </div>
                      <span className="rounded-full bg-[#EEF2FF] px-3 py-1 font-mono text-[11px] font-semibold text-[#3730A3]">
                        2026 Federal 1099: $2,000
                      </span>
                    </div>

                    {/* Warm Color-Coded Semantic Metric Trio */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Link
                        href="/app?view=payouts"
                        className="rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] p-4 transition-colors hover:bg-[#DCFCE7]"
                      >
                        <div className="text-[12px] font-medium text-[#166534]">
                          Verified Ready (Dots)
                        </div>
                        <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums tracking-[-0.02em] text-[#14532D]">
                          {formatCents(audit.verifiedReadyCents)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#166534]/85">
                          48 legal payees cleared
                        </div>
                      </Link>

                      <Link
                        href="/app?view=payouts"
                        className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 transition-colors hover:bg-[#FEE2E2]"
                      >
                        <div className="text-[12px] font-medium text-[#991B1B]">
                          Bot Fraud Held
                        </div>
                        <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums tracking-[-0.02em] text-[#7F1D1D]">
                          {formatCents(audit.fraudHeldCents)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#991B1B]/85">
                          2+ signals · 15s analytics proof
                        </div>
                      </Link>

                      <Link
                        href="/app?view=payouts"
                        className="rounded-xl border border-[#FED7AA] bg-[#FFF4ED] p-4 transition-colors hover:bg-[#FFEDD5]"
                      >
                        <div className="text-[12px] font-medium text-[#9A3412]">
                          Missing W-9 / W-8BEN
                        </div>
                        <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums tracking-[-0.02em] text-[#7C2D12]">
                          {formatCents(audit.taxHeldCents)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#9A3412]/85">
                          Auto-held until signed in portal
                        </div>
                      </Link>
                    </div>

                    {/* Real Legal-Payee Rollup Rows with Warm Avatars */}
                    <div className="mt-4 divide-y divide-[#ECE8DF] overflow-hidden rounded-xl border border-[#E6E1D6] bg-[#FAF9F5]">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2FF] font-mono text-[11px] font-semibold text-[#3730A3]">
                            SA
                          </span>
                          <div>
                            <div className="text-[13px] font-semibold text-[#18181B]">
                              Sofia Alvarez LLC
                            </div>
                            <div className="font-mono text-[11px] text-[#57534E]">
                              3 burner accounts rolled up · W-9 verified · Dots ···· 4812
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[14px] font-semibold tabular-nums text-[#18181B]">
                            $1,420.00
                          </span>
                          <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                            Ready
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FEF2F2] font-mono text-[11px] font-semibold text-[#B91C1C]">
                            MB
                          </span>
                          <div>
                            <div className="text-[13px] font-semibold text-[#18181B]">
                              Maya Brooks (@maya.wellness)
                            </div>
                            <div className="font-mono text-[11px] text-[#991B1B]">
                              +138k views in 4h · 0 shares · $120 base kept, $850 bonus paused
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[14px] font-semibold tabular-nums text-[#B91C1C]">
                            -$850.00
                          </span>
                          <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#B91C1C]">
                            Audit Hold
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF3] font-mono text-[11px] font-semibold text-[#15803D]">
                            KT
                          </span>
                          <div>
                            <div className="text-[13px] font-semibold text-[#18181B]">
                              Kai Takahashi (W-8BEN · JP)
                            </div>
                            <div className="font-mono text-[11px] text-[#57534E]">
                              4 burner accounts · 21/21 streak unlocked (+$300) · Dots ···· 6409
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[14px] font-semibold tabular-nums text-[#18181B]">
                            $2,040.00
                          </span>
                          <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                            Ready
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Bar */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5F3EE] px-4 py-3">
                    <div className="flex items-center gap-2 text-[12px] text-[#57534E]">
                      <LockIcon className="h-3.5 w-3.5 text-[#3730A3]" />
                      <span>
                        <strong className="font-semibold text-[#18181B]">
                          {formatCents(audit.cashProtectedCents)}
                        </strong>{" "}
                        protected this week ·{" "}
                        <strong className="font-mono text-[#18181B]">
                          {formatCents(audit.avgClientEcpmCents)}
                        </strong>{" "}
                        blended client eCPM
                      </span>
                    </div>
                    <Link
                      href="/app?view=payouts"
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#3730A3] hover:underline"
                    >
                      <span>Open Friday Payout Close</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Deep Royal Indigo Editorial Feature Band (Signature Color Anchor) */}
        <section id="pipeline" className="mx-auto max-w-[1220px] px-4 py-16 sm:px-6">
          <div className="rounded-3xl bg-[#1E1B4B] px-6 py-12 text-[#F5F3EE] shadow-xl shadow-[#1E1B4B]/15 sm:px-10 sm:py-14">
            <div className="max-w-[660px]">
              <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-[36px]">
                Plugs straight into your existing tools{" "}
                <span className="font-serif font-normal italic text-[#C7D2FE]">
                  without moving a single creator.
                </span>
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#C7D2FE]/85">
                Creators stay in Discord. Briefs stay in Airtable or Notion. Cash stays in Dots or
                Wise. Four deterministic hooks connect everything cleanly behind the scenes.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                <span className="inline-block rounded-full bg-[#FDBA74]/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FDBA74]">
                  Hook 01
                </span>
                <h3 className="mt-3 text-[16px] font-semibold text-white">
                  Discord #submissions to R2
                </h3>
                <p className="mt-2 text-[13px] leading-[1.55] text-[#E0E7FF]/80">
                  Archives clips permanently to Cloudflare R2 before Discord&apos;s 24-hour links
                  expire and runs SHA-256 duplicate checks across burner farms.
                </p>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                <span className="inline-block rounded-full bg-[#86EFAC]/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#86EFAC]">
                  Hook 02
                </span>
                <h3 className="mt-3 text-[16px] font-semibold text-white">
                  Pre-QA &amp; Spark Expiry Radar
                </h3>
                <p className="mt-2 text-[13px] leading-[1.55] text-[#E0E7FF]/80">
                  Catches risky wellness claims and slow intros with exact timestamps, replies in
                  Discord in 1 click, and flags expiring Spark Ads codes 7 days early.
                </p>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                <span className="inline-block rounded-full bg-[#C7D2FE]/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C7D2FE]">
                  Hook 03
                </span>
                <h3 className="mt-3 text-[16px] font-semibold text-white">
                  Burner Rollup &amp; 2026 Tax Gate
                </h3>
                <p className="mt-2 text-[13px] leading-[1.55] text-[#E0E7FF]/80">
                  Groups 3 to 10 burner handles into one legal payee, enforces 2026 federal $2,000
                  and state $600 W-9/W-8BEN gates, and holds 2-signal bot spikes.
                </p>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                <span className="inline-block rounded-full bg-[#FDE68A]/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FDE68A]">
                  Hook 04
                </span>
                <h3 className="mt-3 text-[16px] font-semibold text-white">
                  Dots / Wise &amp; Magic Portal
                </h3>
                <p className="mt-2 text-[13px] leading-[1.55] text-[#E0E7FF]/80">
                  Human confirms Friday payout in one deterministic modal. Creators check Friday
                  earnings, streaks, and W-9 uploads on a zero-password link.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Who Controls What (Warm Rounded Editorial Cards) */}
        <section id="ownership" className="mx-auto max-w-[1220px] px-4 pb-20 sm:px-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="editorial-panel p-6">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] font-mono text-[12px] font-semibold text-[#3730A3]">
                01
              </div>
              <h3 className="mt-3 text-[16px] font-semibold text-[#18181B]">
                Your Ops Lead controls /app
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-[#57534E]">
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Connects Discord, Airtable, viral.app, and Dots or Wise</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Edits tax thresholds, Day-14 locks, and streak bonuses live</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Confirms every Friday money transfer manually</span>
                </li>
              </ul>
            </div>

            <div className="editorial-panel p-6">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF3] font-mono text-[12px] font-semibold text-[#15803D]">
                02
              </div>
              <h3 className="mt-3 text-[16px] font-semibold text-[#18181B]">
                Creators never log into /app
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-[#57534E]">
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Keep posting drafts in Discord #submissions with zero training</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>See approved clips and streaks on creators.youragency.com</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Upload W-9 / W-8BEN or 15s analytics proof in one tap</span>
                </li>
              </ul>
            </div>

            <div className="editorial-panel p-6">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF4ED] font-mono text-[12px] font-semibold text-[#C2410C]">
                03
              </div>
              <h3 className="mt-3 text-[16px] font-semibold text-[#18181B]">
                14-Day Shadow-Run Rollout
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-[#57534E]">
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Dedicated Postgres workspace you own (strict RLS isolation)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Tested side-by-side against last Friday&apos;s real payout sheet</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>Zero per-seat SaaS tax as your roster grows past 300</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
