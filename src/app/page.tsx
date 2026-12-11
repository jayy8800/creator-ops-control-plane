import Link from "next/link";
import { ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";
import { DEMO_CREATOR_ROSTER, ROSTER_SCALE_META } from "@/lib/demo-data";
import { formatCents, runWeeklyPayoutAudit } from "@/lib/payout-engine";

export default function LandingPage() {
  const audit = runWeeklyPayoutAudit({
    periodLabel: "Week 49 · Dec 2 - Dec 8, 2026",
    creators: DEMO_CREATOR_ROSTER,
    rosterScaleMultiplier: ROSTER_SCALE_META,
  });

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111110]">
      {/* Quiet Editorial Header (Mercury / Attio / Linear separation: zero cramped app tabs on /) */}
      <header className="sticky top-0 z-30 border-b border-[#E6E5E0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" translate="no">
            <span className="inline-block h-2.5 w-2.5 bg-[#0055FF]" aria-hidden="true" />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#111110]">
              Cadence&nbsp;Ops
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-[13px] text-[#5A5955] md:flex">
            <a href="#pipeline" className="hover:text-[#111110]">
              How It Plugs In
            </a>
            <Link href="/app" className="hover:text-[#111110]">
              Operator Workspace
            </Link>
            <Link href="/portal" className="hover:text-[#111110]">
              Creator Portal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/portal"
              className="press-btn hidden border border-[#E6E5E0] px-3 py-1.5 text-[13px] font-medium text-[#111110] hover:bg-[#F7F7F4] sm:inline-flex"
            >
              Creator Portal
            </Link>
            <Link
              href="/app"
              className="press-btn inline-flex items-center gap-1.5 bg-[#0055FF] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#0044CC]"
            >
              <span>Open Live Workspace</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20">
        {/* Hero */}
        <section className="max-w-[780px]">
          <h1 className="text-[38px] font-semibold leading-[1.06] tracking-[-0.035em] text-[#111110] sm:text-[54px]">
            Stop losing Fridays to video QA, fake views, and broken payout sheets.
          </h1>
          <p className="mt-5 max-w-[62ch] text-[16px] leading-[1.6] text-[#5A5955]">
            Built for high-volume UGC studios, consumer-app creator teams, and TikTok Shop
            agencies running 25 to 300+ creators. Plugs directly into your existing Discord,
            Airtable, viral.app / Shortimize, and Dots or Wise accounts with zero CRM replacement.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="press-btn inline-flex items-center gap-2 bg-[#0055FF] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#0044CC]"
            >
              <span>Open Live Operator Workspace</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/app?view=connections"
              className="press-btn inline-flex items-center gap-2 border border-[#111110] bg-white px-5 py-2.5 text-[14px] font-medium text-[#111110] hover:bg-[#111110] hover:text-white"
            >
              <span>Inspect Webhooks &amp; Rules</span>
            </Link>
          </div>
        </section>

        {/* Live Workspace Snapshot Preview (clicking any card drops straight into /app) */}
        <section className="mt-14 border border-[#E6E5E0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] bg-[#F7F7F4] px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-[12px] text-[#111110]">
              <LockIcon className="h-3.5 w-3.5 text-[#0D7A4F]" />
              <span>app.cadenceops.io / apex-ugc-studio</span>
            </div>
            <Link
              href="/app"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0055FF] hover:underline"
            >
              <span>Launch interactive demo</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#E6E5E0] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <Link href="/app?view=payouts" className="block p-5 transition-colors hover:bg-[#F7F7F4]/70">
              <div className="text-[12px] font-medium text-[#5A5955]">Week 49 Verified Ready</div>
              <div className="mt-2 font-mono text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-[#0D7A4F]">
                {formatCents(audit.verifiedReadyCents)}
              </div>
              <div className="mt-1 text-[12px] text-[#5A5955]">
                {audit.creatorCount} legal payees · {audit.burnerAccountCount} burner accounts
              </div>
            </Link>

            <Link href="/app?view=payouts" className="block p-5 transition-colors hover:bg-[#F7F7F4]/70">
              <div className="text-[12px] font-medium text-[#5A5955]">Cash Protected This Cycle</div>
              <div className="mt-2 font-mono text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-[#C81E1E]">
                {formatCents(audit.cashProtectedCents)}
              </div>
              <div className="mt-1 text-[12px] text-[#5A5955]">
                2-signal bot hold + missing W-9 gate
              </div>
            </Link>

            <Link href="/app?view=qa" className="block p-5 transition-colors hover:bg-[#F7F7F4]/70">
              <div className="text-[12px] font-medium text-[#5A5955]">Daily QA &amp; Spark Radar</div>
              <div className="mt-2 font-mono text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-[#111110]">
                3 expiring
              </div>
              <div className="mt-1 text-[12px] text-[#5A5955]">
                Active paid Spark codes &lt;= 7 days
              </div>
            </Link>

            <Link href="/app?view=clients" className="block p-5 transition-colors hover:bg-[#F7F7F4]/70">
              <div className="text-[12px] font-medium text-[#5A5955]">Avg Blended Client eCPM</div>
              <div className="mt-2 font-mono text-[26px] font-semibold tabular-nums tracking-[-0.02em] text-[#111110]">
                {formatCents(audit.avgClientEcpmCents)}
              </div>
              <div className="mt-1 text-[12px] text-[#5A5955]">
                {(audit.totalVerifiedViews / 1_000_000).toFixed(2)}M verified organic views
              </div>
            </Link>
          </div>
        </section>

        {/* 4-Hook Production Pipeline */}
        <section id="pipeline" className="mt-16 border-t border-[#E6E5E0] pt-12">
          <div className="max-w-[680px]">
            <h2 className="text-[24px] font-semibold tracking-[-0.025em] text-[#111110]">
              How it plugs into your agency without migrating a single tool
            </h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#5A5955]">
              Your creators stay in Discord. Your briefs stay in Airtable or Notion. Your cash
              stays in Dots or Wise. Cadence Ops sits strictly in the middle as your deterministic
              verification and payout control plane.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 divide-y divide-[#E6E5E0] border-y border-[#E6E5E0] md:grid-cols-4 md:divide-x md:divide-y-0">
            <div className="py-5 md:pr-5">
              <div className="font-mono text-[11px] font-semibold text-[#0055FF]">HOOK 01</div>
              <h3 className="mt-1.5 text-[15px] font-semibold text-[#111110]">
                Discord #submissions to R2
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5A5955]">
                Archives clips to Cloudflare R2 before Discord&apos;s 24-hour links expire and runs
                workspace-wide SHA-256 duplicate checks across burner accounts.
              </p>
            </div>

            <div className="py-5 md:px-5">
              <div className="font-mono text-[11px] font-semibold text-[#0055FF]">HOOK 02</div>
              <h3 className="mt-1.5 text-[15px] font-semibold text-[#111110]">
                Pre-QA &amp; Spark Expiry Radar
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5A5955]">
                Flags FTC/wellness claims and slow hooks with exact timestamps, sends 1-click fixes
                to Discord, and warns 7 days before winning Spark Ads codes expire.
              </p>
            </div>

            <div className="py-5 md:px-5">
              <div className="font-mono text-[11px] font-semibold text-[#0055FF]">HOOK 03</div>
              <h3 className="mt-1.5 text-[15px] font-semibold text-[#111110]">
                Multi-Signal Ledger &amp; 2026 Tax Gate
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5A5955]">
                Collapses burner fleets into one legal payee, enforces 2026 federal $2,000 and
                state $600 W-9/W-8BEN gates, and holds bot spikes pending 15s analytics proof.
              </p>
            </div>

            <div className="py-5 md:pl-5">
              <div className="font-mono text-[11px] font-semibold text-[#0055FF]">HOOK 04</div>
              <h3 className="mt-1.5 text-[15px] font-semibold text-[#111110]">
                Dots / Wise &amp; Creator Portal
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5A5955]">
                Human approves Friday payout in one deterministic click. Every creator gets a
                zero-password magic link showing Friday pay, W-9 status, and streak progress.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom 3-Role Ownership Clarification */}
        <section className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border border-[#E6E5E0] bg-[#F7F7F4] p-5">
            <div className="text-[13px] font-semibold text-[#111110]">
              Agency Ops Lead controls /app
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[13px] text-[#5A5955]">
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Connects Discord, Airtable, viral.app, and Dots/Wise</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Edits tax caps, attribution lock windows, and bonus tiers</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Always confirms Friday money movement by hand</span>
              </li>
            </ul>
          </div>

          <div className="border border-[#E6E5E0] bg-[#F7F7F4] p-5">
            <div className="text-[13px] font-semibold text-[#111110]">
              Creators never touch /app
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[13px] text-[#5A5955]">
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Keep dropping clips in Discord #submissions as usual</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Check Friday payout + streak on their private magic link</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Upload W-9 / W-8BEN once to unlock payout automatically</span>
              </li>
            </ul>
          </div>

          <div className="border border-[#E6E5E0] bg-[#F7F7F4] p-5">
            <div className="text-[13px] font-semibold text-[#111110]">
              14-Day Shadow-Run Deployment
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[13px] text-[#5A5955]">
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Dedicated Postgres workspace with strict RLS isolation</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Shadow-tested against last Friday&apos;s real payout sheet</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A4F]" />
                <span>Zero per-seat SaaS tax as your roster grows past 300</span>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
