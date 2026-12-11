import Link from "next/link";
import { AlertIcon, ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";
import LandingHeroShowcase from "@/components/LandingHeroShowcase";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#18181B]">
      {/* Warm Floating Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E1D6]/90 bg-[#F5F3EE]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" translate="no">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3730A3] font-serif text-[16px] italic text-white shadow-xs"
              aria-hidden="true"
            >
              C
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#18181B]">
              Cadence&nbsp;Ops
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[13px] font-medium text-[#57534E] md:flex">
            <a href="#before-after" className="transition-colors hover:text-[#18181B]">
              Why It Exists
            </a>
            <a href="#chapters" className="transition-colors hover:text-[#18181B]">
              How It Works
            </a>
            <a href="#stack" className="transition-colors hover:text-[#18181B]">
              Integrations
            </a>
            <Link href="/portal" className="transition-colors hover:text-[#18181B]">
              Creator Portal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/app"
              className="press-btn inline-flex items-center gap-1.5 rounded-full bg-[#3730A3] px-4 py-2 text-[13px] font-medium text-white shadow-xs hover:bg-[#312E81]"
            >
              <span>Open Live Workspace</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ============================================================ */}
        {/* BAND 1: SUNLIT HERO + INTERACTIVE 3-STEP TOUR                */}
        {/* ============================================================ */}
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

          <div className="relative mx-auto max-w-[1160px] px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20">
            <div className="mx-auto max-w-[820px] text-center">
              <h1 className="text-[40px] font-semibold leading-[1.06] tracking-[-0.035em] text-[#18181B] sm:text-[60px]">
                Creator video QA &amp; Friday payouts,{" "}
                <span className="font-serif font-normal italic text-[#3730A3]">
                  without the spreadsheet chaos.
                </span>
              </h1>
              <p className="mx-auto mt-5 max-w-[56ch] text-[16px] leading-[1.6] text-[#57534E] sm:text-[18px]">
                Built for UGC studios and TikTok Shop agencies managing 25 to 300+ creators. Plugs
                straight into your existing Discord, Airtable, and Dots or Wise accounts.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/app"
                  className="press-btn inline-flex items-center gap-2 rounded-full bg-[#3730A3] px-6 py-3 text-[14px] font-medium text-white shadow-md shadow-[#3730A3]/20 hover:bg-[#312E81]"
                >
                  <span>Open Live Workspace</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href="#before-after"
                  className="press-btn inline-flex items-center gap-2 rounded-full border border-[#D8D1C4] bg-white/90 px-6 py-3 text-[14px] font-medium text-[#18181B] hover:border-[#B9B0A0] hover:bg-white"
                >
                  <span>See How It Works</span>
                </a>
              </div>
            </div>

            {/* Interactive 3-Step Visual Product Tour */}
            <LandingHeroShowcase />
          </div>
        </section>

        {/* ============================================================ */}
        {/* BAND 2: BEFORE vs AFTER VISUAL BREAK (INSTANT CLARITY)       */}
        {/* ============================================================ */}
        <section id="before-after" className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-[660px] text-center">
            <h2 className="text-[30px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#18181B] sm:text-[40px]">
              Why agencies outgrow{" "}
              <span className="font-serif font-normal italic text-[#C2410C]">
                Discord + Google Sheets
              </span>{" "}
              past 25 creators.
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#57534E]">
              Every Friday turns into a manual scramble of dead links, view math, and angry DMs.
              Here is what changes the week you plug Cadence Ops in.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* BEFORE CARD */}
            <div className="rounded-3xl border border-[#E7DDD0] bg-[#EFEAE1] p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#FFF4ED] px-3 py-1 text-[12px] font-semibold text-[#C2410C]">
                  Before · Your Friday Today
                </span>
                <span className="font-mono text-[12px] text-[#78716C]">4 to 8 hours wasted</span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3 rounded-2xl border border-[#E2D9CB] bg-white/80 p-4">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                    <AlertIcon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-[#18181B]">
                      47 unread clips buried in Discord #submissions
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#57534E]">
                      Discord video links expire in 24 hours and risky brand claims slip through.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#E2D9CB] bg-white/80 p-4">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                    <AlertIcon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-[#18181B]">
                      Copy-pasting view counts into broken spreadsheets
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#57534E]">
                      One creator running 5 burner accounts gets paid twice, or fake views slip
                      into Friday&apos;s batch.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#E2D9CB] bg-white/80 p-4">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                    <AlertIcon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-[#18181B]">
                      Endless &ldquo;when am I getting paid?&rdquo; DMs
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#57534E]">
                      Creators have no visibility into approved clips, streak bonuses, or missing
                      W-9s.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* AFTER CARD */}
            <div className="editorial-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#ECFDF3] px-3 py-1 text-[12px] font-semibold text-[#15803D]">
                  After · With Cadence Ops
                </span>
                <span className="font-mono text-[12px] font-semibold text-[#15803D]">
                  15-minute Friday close
                </span>
              </div>

              <div className="relative mt-6 space-y-3">
                {/* Vertical connector line linking 01 -> 02 -> 03 */}
                <div
                  className="pointer-events-none absolute top-9 bottom-9 left-[29px] w-px border-l border-dashed border-[#C7D2FE]"
                  aria-hidden="true"
                />
                <div className="relative flex items-start gap-3 rounded-2xl border border-[#BBF7D0]/80 bg-[#ECFDF3]/55 p-4">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#15803D] font-mono text-[11px] font-semibold text-white">
                    01
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-[#18181B]">
                      Every clip archived &amp; pre-checked before posting
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#166534]">
                      Permanent cloud storage, duplicate detection, and 1-click timestamped Discord
                      fixes.
                    </p>
                  </div>
                </div>

                <div className="relative flex items-start gap-3 rounded-2xl border border-[#C7D2FE]/80 bg-[#EEF2FF]/65 p-4">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3730A3] font-mono text-[11px] font-semibold text-white">
                    02
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-[#18181B]">
                      Fake views &amp; missing W-9s paused automatically
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#312E81]">
                      Multiple burner accounts roll up into one real person with zero double-pays.
                    </p>
                  </div>
                </div>

                <div className="relative flex items-start gap-3 rounded-2xl border border-[#E6E1D6] bg-[#FAF9F5] p-4">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#18181B] font-mono text-[11px] font-semibold text-white">
                    03
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-[#18181B]">
                      1-click Friday payout + self-serve creator link
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#57534E]">
                      You confirm one clean Dots or Wise batch; every creator sees their own Friday
                      earnings card.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* BAND 3: 3 ALTERNATING VISUAL CHAPTERS + WORKFLOW CONNECTORS  */}
        {/* ============================================================ */}
        <section id="chapters" className="border-t border-[#E6E1D6] bg-white py-20">
          <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
            {/* Chapter 1: Text Left, Visual Right */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF4ED] px-3 py-1 text-[12px] font-semibold text-[#C2410C]">
                  <span className="font-mono text-[10px]">01</span>
                  <span>Daily Morning QA</span>
                </span>
                <h2 className="mt-3 text-[30px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#18181B]">
                  Review 40 draft clips in minutes, not hours.
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#57534E]">
                  Spot missing hooks, banned wellness claims, and duplicate uploads across burner
                  accounts instantly. Plus a built-in radar warns you 7 days before winning TikTok
                  Spark Ad codes expire.
                </p>
                <div className="mt-5 flex items-center gap-2 text-[13px] font-medium text-[#18181B]">
                  <span className="rounded-md border border-[#E6E1D6] bg-[#F5F3EE] px-2 py-0.5 font-mono text-[11px]">
                    A
                  </span>
                  <span>Approve</span>
                  <span className="ml-2 rounded-md border border-[#E6E1D6] bg-[#F5F3EE] px-2 py-0.5 font-mono text-[11px]">
                    R
                  </span>
                  <span>Send Fix</span>
                  <span className="ml-2 rounded-md border border-[#E6E1D6] bg-[#F5F3EE] px-2 py-0.5 font-mono text-[11px]">
                    X
                  </span>
                  <span>Reject Duplicate</span>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-3xl border border-[#E6E1D6] bg-[#F5F3EE] p-5 sm:p-7">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[12px] font-semibold text-[#18181B]">
                          @sofia.macros
                        </span>
                        <span className="rounded-full bg-[#FFF4ED] px-2 py-0.5 text-[10px] font-semibold text-[#C2410C]">
                          0:14 Flag
                        </span>
                      </div>
                      <p className="mt-2 text-[12px] leading-[1.5] text-[#57534E]">
                        &ldquo;Hey @sofia.ugc: hook looks great! Quick swap at 0:14 on the weight
                        claim and you&apos;re locked for Friday.&rdquo;
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#3730A3] px-3 py-1 text-[11px] font-medium text-white">
                        <span>Sent to #submissions</span>
                        <CheckIcon className="h-3 w-3" />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-[#991B1B]">
                          Spark Code Expiring
                        </span>
                        <span className="rounded-full bg-[#B91C1C] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                          2 days left
                        </span>
                      </div>
                      <div className="mt-2 text-[13px] font-semibold text-[#18181B]">
                        CalAI · Macro Scanner #14
                      </div>
                      <p className="mt-1 text-[12px] text-[#7F1D1D]">
                        $1,450/day active ad spend. 1-click renewal reminder keeps your winning ad
                        from stopping silently.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Curved Workflow Arrow Connector: Chapter 1 -> Chapter 2 */}
            <div className="my-6 flex flex-col items-center justify-center" aria-hidden="true">
              <svg viewBox="0 0 640 74" className="hidden h-[74px] w-[640px] lg:block" fill="none">
                <path
                  d="M470 4 C470 42, 170 32, 170 66"
                  stroke="#D6CFC2"
                  strokeWidth="1.75"
                />
                <path
                  d="M470 4 C470 42, 170 32, 170 66"
                  stroke="#3730A3"
                  strokeWidth="1.75"
                  className="flow-line"
                />
                <path
                  d="M164 59 L170 68 L176 59"
                  stroke="#3730A3"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="204" y="23" width="232" height="24" rx="12" fill="#F5F3EE" stroke="#E6E1D6" />
                <text
                  x="320"
                  y="39"
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  Approved clips sync to ledger
                </text>
              </svg>
              <div className="flex items-center gap-2 rounded-full border border-[#E6E1D6] bg-[#F5F3EE] px-3 py-1 font-mono text-[11px] text-[#57534E] lg:hidden">
                <span>↓ Approved clips sync to Friday ledger</span>
              </div>
            </div>

            {/* Chapter 2: Visual Left, Text Right */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <div className="rounded-3xl border border-[#E6E1D6] bg-[#F5F3EE] p-5 sm:p-7">
                  <div className="rounded-2xl border border-[#E6E1D6] bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE8DF] pb-3.5">
                      <div>
                        <div className="text-[12px] text-[#57534E]">Friday Batch · Week 49</div>
                        <div className="font-mono text-[24px] font-semibold text-[#18181B]">
                          $13,330.00 ready
                        </div>
                      </div>
                      <span className="rounded-full bg-[#ECFDF3] px-3 py-1 font-mono text-[12px] font-semibold text-[#15803D]">
                        $1,490.00 protected
                      </span>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <div className="flex items-center justify-between rounded-xl bg-[#FAF9F5] px-3.5 py-2.5 text-[13px]">
                        <span className="font-medium text-[#18181B]">
                          Sofia Alvarez LLC{" "}
                          <span className="text-[12px] text-[#57534E]">(3 TikTok accounts)</span>
                        </span>
                        <span className="font-mono font-semibold text-[#15803D]">$1,420.00</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-[13px]">
                        <span className="font-medium text-[#991B1B]">
                          Maya Brooks{" "}
                          <span className="text-[12px]">(+138k spike · 15s proof asked)</span>
                        </span>
                        <span className="font-mono font-semibold text-[#B91C1C]">-$850.00 held</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-[#FFF4ED] px-3.5 py-2.5 text-[13px]">
                        <span className="font-medium text-[#9A3412]">
                          Devon Morales <span className="text-[12px]">(W-9 link sent)</span>
                        </span>
                        <span className="font-mono font-semibold text-[#C2410C]">-$640.00 held</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF3] px-3 py-1 text-[12px] font-semibold text-[#15803D]">
                  <span className="font-mono text-[10px]">02</span>
                  <span>Friday Payout Close</span>
                </span>
                <h2 className="mt-3 text-[30px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#18181B]">
                  Every dollar verified before it leaves your bank.
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#57534E]">
                  Multiple burner accounts automatically collapse into one real payout per person.
                  Fake view spikes get paused politely with a 15-second analytics video check, and
                  2026 W-9 / W-8BEN tax rules run automatically.
                </p>
                <div className="mt-5">
                  <Link
                    href="/app?view=payouts"
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#3730A3] hover:underline"
                  >
                    <span>Explore Friday Payout Close</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Curved Workflow Arrow Connector: Chapter 2 -> Chapter 3 */}
            <div className="my-6 flex flex-col items-center justify-center" aria-hidden="true">
              <svg viewBox="0 0 640 74" className="hidden h-[74px] w-[640px] lg:block" fill="none">
                <path
                  d="M170 4 C170 42, 470 32, 470 66"
                  stroke="#D6CFC2"
                  strokeWidth="1.75"
                />
                <path
                  d="M170 4 C170 42, 470 32, 470 66"
                  stroke="#15803D"
                  strokeWidth="1.75"
                  className="flow-line"
                />
                <path
                  d="M464 59 L470 68 L476 59"
                  stroke="#15803D"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="196" y="23" width="248" height="24" rx="12" fill="#F5F3EE" stroke="#E6E1D6" />
                <text
                  x="320"
                  y="39"
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  Verified payouts update margins
                </text>
              </svg>
              <div className="flex items-center gap-2 rounded-full border border-[#E6E1D6] bg-[#F5F3EE] px-3 py-1 font-mono text-[11px] text-[#57534E] lg:hidden">
                <span>↓ Verified payouts update client margins</span>
              </div>
            </div>

            {/* Chapter 3: Text Left, Visual Right */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-[12px] font-semibold text-[#3730A3]">
                  <span className="font-mono text-[10px]">03</span>
                  <span>Monday Client Margin</span>
                </span>
                <h2 className="mt-3 text-[30px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#18181B]">
                  Know which clients make money and which accounts are shadowbanned.
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#57534E]">
                  See live gross margin per client retainer, true organic eCPM, and exactly how
                  many burner accounts are active, warming up, or shadowbanned before monthly
                  targets slip.
                </p>
                <div className="mt-5">
                  <Link
                    href="/app?view=clients"
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#3730A3] hover:underline"
                  >
                    <span>Inspect Client Margin &amp; Fleet</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-3xl border border-[#E6E1D6] bg-[#F5F3EE] p-5 sm:p-7">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] p-4">
                      <div className="text-[11px] font-medium text-[#166534]">Active Fleet</div>
                      <div className="mt-1 font-mono text-[26px] font-semibold text-[#14532D]">
                        92
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-4">
                      <div className="text-[11px] font-medium text-[#3730A3]">Warming</div>
                      <div className="mt-1 font-mono text-[26px] font-semibold text-[#1E1B4B]">
                        20
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
                      <div className="text-[11px] font-medium text-[#991B1B]">Shadowbanned</div>
                      <div className="mt-1 font-mono text-[26px] font-semibold text-[#7F1D1D]">
                        6
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#E6E1D6] bg-white px-4 py-3.5 text-[13px] shadow-xs">
                    <div>
                      <span className="font-semibold text-[#18181B]">CalAI Retainer</span>
                      <span className="ml-2 text-[#57534E]">$36,000/mo · 7.59M views</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="font-semibold text-[#15803D]">28.2% margin</span>
                      <span className="text-[#57534E]">$1.19 eCPM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* BAND 4: CONNECTED WORKFLOW ARCHITECTURE (CURVED SVG ARROWS)  */}
        {/* ============================================================ */}
        <section id="stack" className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6">
          <div className="rounded-3xl bg-[#1E1B4B] px-6 py-12 text-[#F5F3EE] shadow-xl shadow-[#1E1B4B]/15 sm:px-10 sm:py-14">
            <div className="mx-auto max-w-[640px] text-center">
              <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-[38px]">
                Keep the tools your team{" "}
                <span className="font-serif font-normal italic text-[#C7D2FE]">
                  already lives in.
                </span>
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#C7D2FE]/85">
                Zero migration. Zero retraining for your 50+ creators. Four live hooks flow into
                Cadence Ops and power both your team&apos;s workspace and every creator&apos;s payout link.
              </p>
            </div>

            {/* Connected Workflow Diagram with Real Curved SVG Arrows */}
            <div className="mt-10 grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_84px_210px_84px_minmax(0,1fr)] lg:gap-0">
              {/* Left Inputs (4 Existing Tools) */}
              <div className="space-y-3">
                {[
                  { name: "Discord #submissions", sub: "Draft clips & 1-click fixes" },
                  { name: "Airtable or Notion", sub: "Briefs & creator roster" },
                  { name: "viral.app / Shortimize", sub: "Live view & engagement sync" },
                  { name: "Dots or Wise Business", sub: "Friday payouts & W-9 / W-8BEN" },
                ].map((tool) => (
                  <div
                    key={tool.name}
                    className="flex h-[68px] items-center justify-between rounded-xl border border-white/14 bg-white/[0.06] px-4"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-white">{tool.name}</div>
                      <div className="text-[11px] text-[#C7D2FE]/75">{tool.sub}</div>
                    </div>
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#86EFAC] ring-4 ring-[#86EFAC]/20" />
                  </div>
                ))}
              </div>

              {/* Left Curved SVG Connector Arrows (4 Tools -> Center Hub) */}
              <div className="hidden h-[308px] items-center justify-center lg:flex" aria-hidden="true">
                <svg viewBox="0 0 84 308" className="h-[308px] w-[84px]" fill="none">
                  {/* Static subtle guide curves */}
                  <path d="M0 34 C42 34, 42 142, 78 142" stroke="rgba(199,210,254,0.28)" strokeWidth="1.75" />
                  <path d="M0 114 C42 114, 42 150, 78 150" stroke="rgba(199,210,254,0.28)" strokeWidth="1.75" />
                  <path d="M0 194 C42 194, 42 158, 78 158" stroke="rgba(199,210,254,0.28)" strokeWidth="1.75" />
                  <path d="M0 274 C42 274, 42 166, 78 166" stroke="rgba(199,210,254,0.28)" strokeWidth="1.75" />

                  {/* Animated signal flow */}
                  <path d="M0 34 C42 34, 42 142, 78 142" stroke="#86EFAC" strokeWidth="1.75" className="flow-line" />
                  <path d="M0 114 C42 114, 42 150, 78 150" stroke="#C7D2FE" strokeWidth="1.75" className="flow-line" />
                  <path d="M0 194 C42 194, 42 158, 78 158" stroke="#FDBA74" strokeWidth="1.75" className="flow-line" />
                  <path d="M0 274 C42 274, 42 166, 78 166" stroke="#86EFAC" strokeWidth="1.75" className="flow-line" />

                  {/* Clean arrowheads pointing into Cadence Ops */}
                  <path d="M72 137 L79 142 L72 147" stroke="#C7D2FE" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M72 161 L79 166 L72 171" stroke="#86EFAC" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Center Hub */}
              <div className="flex flex-col items-center justify-center">
                <div className="w-full rounded-2xl border border-[#818CF8]/50 bg-[#312E81] p-5 text-center shadow-lg shadow-black/25">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white font-serif text-[22px] italic text-[#1E1B4B] shadow-xs">
                    C
                  </div>
                  <div className="mt-3 text-[15px] font-semibold text-white">Cadence Ops</div>
                  <div className="mt-1 text-[12px] leading-[1.45] text-[#C7D2FE]">
                    QA gate, fraud audit &amp; idempotent ledger
                  </div>
                </div>
              </div>

              {/* Right Curved SVG Connector Arrows (Center Hub -> 2 Outputs) */}
              <div className="hidden h-[240px] items-center justify-center lg:flex" aria-hidden="true">
                <svg viewBox="0 0 84 240" className="h-[240px] w-[84px]" fill="none">
                  <path d="M4 112 C42 112, 42 54, 78 54" stroke="rgba(199,210,254,0.32)" strokeWidth="1.75" />
                  <path d="M4 128 C42 128, 42 186, 78 186" stroke="rgba(134,239,172,0.32)" strokeWidth="1.75" />

                  <path d="M4 112 C42 112, 42 54, 78 54" stroke="#C7D2FE" strokeWidth="2" className="flow-line" />
                  <path d="M4 128 C42 128, 42 186, 78 186" stroke="#86EFAC" strokeWidth="2" className="flow-line" />

                  <path d="M72 49 L79 54 L72 59" stroke="#C7D2FE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M72 181 L79 186 L72 191" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Right Outputs */}
              <div className="space-y-4">
                <Link
                  href="/app"
                  className="block rounded-2xl border border-white/15 bg-white p-4 text-[#18181B] shadow-md transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3730A3]">
                      For Your Ops Team
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-[#3730A3]" />
                  </div>
                  <div className="mt-2 text-[15px] font-semibold">Operator Workspace (/app)</div>
                  <p className="mt-1 text-[12px] text-[#57534E]">
                    Daily QA, Spark Radar, Friday Payout Close, Client Margins, and Connections.
                  </p>
                </Link>

                <Link
                  href="/portal"
                  className="block rounded-2xl border border-white/15 bg-[#FAF9F5] p-4 text-[#18181B] shadow-md transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                      For Your Creators
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-[#15803D]" />
                  </div>
                  <div className="mt-2 text-[15px] font-semibold">Magic-Link Portal (/portal)</div>
                  <p className="mt-1 text-[12px] text-[#57534E]">
                    Zero-password Friday payout status, 21-day streak tracker, and 1-tap W-9 upload.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* BAND 5: CLEAN TERMINAL CTA                                   */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-[1160px] px-4 pb-20 sm:px-6">
          <div className="editorial-card flex flex-col items-center justify-between gap-6 p-8 text-center sm:flex-row sm:p-10 sm:text-left">
            <div>
              <h2 className="text-[24px] font-semibold tracking-[-0.025em] text-[#18181B] sm:text-[28px]">
                Click through the live 50-creator demo workspace.
              </h2>
              <p className="mt-1.5 text-[14px] text-[#57534E]">
                Test keyboard QA, simulate a webhook, edit tax rules, and release a verified Friday
                payout batch.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/portal"
                className="press-btn rounded-full border border-[#D8D1C4] bg-white px-5 py-2.5 text-[13px] font-medium text-[#18181B] hover:bg-[#FAF9F5]"
              >
                Preview Creator Portal
              </Link>
              <Link
                href="/app"
                className="press-btn inline-flex items-center gap-2 rounded-full bg-[#3730A3] px-5 py-2.5 text-[13px] font-medium text-white shadow-sm hover:bg-[#312E81]"
              >
                <span>Open Live Workspace</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
