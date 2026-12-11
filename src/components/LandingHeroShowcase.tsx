"use client";

import Link from "next/link";
import React, { useState } from "react";
import { AlertIcon, ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";

type HeroStep = "qa" | "fraud" | "portal";

export default function LandingHeroShowcase() {
  const [step, setStep] = useState<HeroStep>("qa");

  return (
    <div className="editorial-card mt-12 overflow-hidden bg-white">
      {/* 60-30-10 Segmented Control Header (Warm Stone 30% track + White active tab + Indigo 10% step index) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E1D6] bg-[#FAF9F5] px-4 py-3 sm:px-6">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#EDE9E0] p-1"
          role="tablist"
          aria-label="Product tour"
        >
          {(
            [
              { id: "qa", num: "01", label: "Check Draft Clips" },
              { id: "fraud", num: "02", label: "Catch Fake Views" },
              { id: "portal", num: "03", label: "Pay Creators" },
            ] as const
          ).map((tab) => {
            const active = step === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(tab.id)}
                className={`press-btn inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold ${
                  active
                    ? "bg-white text-[#18181B] shadow-xs ring-1 ring-[#E6E1D6]"
                    : "text-[#57534E] hover:text-[#18181B]"
                }`}
              >
                <span
                  className={`font-mono text-[10px] ${
                    active ? "text-[#3730A3]" : "text-[#78716C]"
                  }`}
                >
                  {tab.num}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          href="/app"
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#3730A3] hover:underline"
        >
          <span>Open full interactive /app</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Fixed-Height Content Stage (Zero Layout Jump Across All 3 Tabs) */}
      <div className="flex min-h-[452px] items-center p-5 sm:p-8">
        {/* TAB 1: Check Draft Clips */}
        {step === "qa" && (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative mx-auto aspect-[4/5] max-w-[305px] overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#18181B] shadow-md">
                <img
                  src="/images/creator-clip-sofia.jpg"
                  alt="Creator Sofia filming a morning UGC video"
                  width={768}
                  height={1366}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/90 via-[#18181B]/15 to-transparent" />
                <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                  <span className="rounded-full bg-[#18181B]/75 px-2.5 py-1 font-mono text-[10px] text-white backdrop-blur-md">
                    @sofia.macros · CalAI
                  </span>
                  <span className="rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#18181B]">
                    0:14 / 0:34
                  </span>
                </div>
                <div className="absolute right-3 bottom-3 left-3 rounded-xl border border-white/15 bg-[#18181B]/85 p-3 text-white backdrop-blur-md">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FDBA74]">
                      <AlertIcon className="h-3 w-3" />
                      <span>FLAG AT 0:14 · CLAIM</span>
                    </span>
                    <span className="text-white/70">3/4 pass</span>
                  </div>
                  <p className="mt-1 text-[12px] leading-[1.4] text-white/90">
                    &ldquo;clinically guaranteed to melt 10 lbs&rdquo; needs a 1-line swap before
                    posting.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#18181B]">
                Catch brief mistakes in 10 seconds before a video ever goes live.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#57534E]">
                Every draft dropped in Discord{" "}
                <span className="font-mono text-[13px] text-[#18181B]">#submissions</span> is
                archived permanently, checked against your client brief, and ready for a 1-click
                timestamped Discord fix.
              </p>

              {/* Calm 60-30-10 Checklist (Neutral surface + quiet semantic dots) */}
              <div className="divide-y divide-[#ECE8DF] rounded-2xl border border-[#E6E1D6] bg-[#FAF9F5]">
                <div className="flex items-center justify-between px-4 py-2.5 text-[13px]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#18181B]">
                    <CheckIcon className="h-3.5 w-3.5 text-[#15803D]" />
                    <span>Opening hook under 3 seconds</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#57534E]">0:01</span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-[13px]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#18181B]">
                    <CheckIcon className="h-3.5 w-3.5 text-[#15803D]" />
                    <span>App screen clearly visible in frame</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#57534E]">0:02</span>
                </div>
                <div className="flex items-center justify-between bg-white px-4 py-2.5 text-[13px]">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#18181B]">
                    <AlertIcon className="h-3.5 w-3.5 text-[#C2410C]" />
                    <span>Risky wellness claim caught · 1-click Discord fix ready</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#C2410C]">0:14</span>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  href="/app?view=qa"
                  className="press-btn inline-flex items-center gap-2 rounded-full bg-[#3730A3] px-5 py-2.5 text-[13px] font-medium text-white shadow-xs hover:bg-[#312E81]"
                >
                  <span>Try Live Video QA Screen</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Catch Fake Views & Tax Gaps (60-30-10 Calm Fintech Console) */}
        {step === "fraud" && (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#FAF9F5]">
                <div className="flex items-center justify-between border-b border-[#E6E1D6] bg-white px-4 py-3">
                  <span className="text-[12px] font-semibold text-[#18181B]">
                    Week 49 · Cash Protection Audit
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-[#3730A3]">
                    $1,490.00 protected
                  </span>
                </div>

                <div className="divide-y divide-[#ECE8DF] bg-white">
                  {/* Row 1: Bot Anomaly */}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2 w-2 rounded-full bg-[#B91C1C]" />
                        <span className="text-[13px] font-semibold text-[#18181B]">
                          Maya Brooks · @maya.wellness
                        </span>
                      </div>
                      <span className="font-mono text-[13px] font-semibold tabular-nums text-[#B91C1C]">
                        -$850.00 held
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 pl-4.5 font-mono text-[11px] text-[#57534E]">
                      <span className="rounded-md bg-[#F5F3EE] px-2 py-0.5 text-[#18181B]">
                        +138.4k views in 4h
                      </span>
                      <span className="rounded-md bg-[#F5F3EE] px-2 py-0.5 text-[#18181B]">
                        0.04% eng vs 4.2% avg
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between pl-4.5 text-[11px] text-[#57534E]">
                      <span>$120 base pay kept for Friday</span>
                      <span className="font-semibold text-[#3730A3]">15s proof requested ✓</span>
                    </div>
                  </div>

                  {/* Row 2: Missing W-9 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2 w-2 rounded-full bg-[#C2410C]" />
                        <span className="text-[13px] font-semibold text-[#18181B]">
                          Devon Morales · 14 approved clips
                        </span>
                      </div>
                      <span className="font-mono text-[13px] font-semibold tabular-nums text-[#C2410C]">
                        -$640.00 held
                      </span>
                    </div>
                    <p className="mt-1.5 pl-4.5 text-[12px] text-[#57534E]">
                      Payout #1 W-9 gate triggered. Self-serve link sent; releases automatically
                      once signed.
                    </p>
                  </div>

                  {/* Row 3: Verified Clean */}
                  <div className="flex items-center justify-between bg-[#FAF9F5] px-4 py-3 text-[12px]">
                    <span className="inline-flex items-center gap-2 font-medium text-[#18181B]">
                      <CheckIcon className="h-3.5 w-3.5 text-[#15803D]" />
                      <span>48 verified payees cleared for Friday batch</span>
                    </span>
                    <span className="font-mono font-semibold text-[#15803D]">$13,330.00</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#18181B]">
                Stop overpaying for bot views, duplicate uploads, or missing tax forms.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#57534E]">
                Every creator&apos;s burner accounts collapse into one clean Friday payout.
                Suspicious view spikes only pause when 2+ signals disagree, and 2026 W-9 / W-8BEN
                tax rules run automatically before money leaves your bank.
              </p>
              <div className="pt-1">
                <Link
                  href="/app?view=payouts"
                  className="press-btn inline-flex items-center gap-2 rounded-full bg-[#3730A3] px-5 py-2.5 text-[13px] font-medium text-white shadow-xs hover:bg-[#312E81]"
                >
                  <span>Inspect Friday Payout Audit</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Pay & Notify Creators (Rich Balanced 60-30-10 Portal Card) */}
        {step === "portal" && (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white shadow-xs">
                <div className="flex items-center justify-between border-b border-[#E6E1D6] bg-[#FAF9F5] px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#57534E]">
                    <LockIcon className="h-3.5 w-3.5 text-[#15803D]" />
                    <span>creators.youragency.com/u/sofia</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                    <span>Arriving Friday</span>
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <div className="text-[12px] text-[#57534E]">Week 49 Verified Payout</div>
                      <div className="mt-1 font-mono text-[36px] font-semibold leading-none tabular-nums text-[#18181B]">
                        $1,420.00
                      </div>
                    </div>
                    <span className="rounded-md bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11px] text-[#57534E]">
                      Dots ···· 4812
                    </span>
                  </div>

                  {/* Mini Earnings Breakdown (fills card purposefully with real proof) */}
                  <div className="mt-4 divide-y divide-[#ECE8DF] rounded-xl border border-[#E6E1D6] bg-[#FAF9F5] text-[12px]">
                    <div className="flex items-center justify-between px-3.5 py-2">
                      <span className="text-[#18181B]">
                        CalAI · Macro Scanner #14{" "}
                        <span className="font-mono text-[10px] text-[#57534E]">(@sofia.macros)</span>
                      </span>
                      <span className="font-mono font-semibold text-[#18181B]">$510.00</span>
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2">
                      <span className="text-[#18181B]">
                        CalAI · Late Night Snack #11{" "}
                        <span className="font-mono text-[10px] text-[#57534E]">(@sofia.ugc)</span>
                      </span>
                      <span className="font-mono font-semibold text-[#18181B]">$510.00</span>
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2 text-[#57534E]">
                      <span>+ 19 other approved clips across 3 accounts</span>
                      <span className="font-mono font-semibold text-[#18181B]">$400.00</span>
                    </div>
                  </div>

                  {/* 10% Brand Accent Streak Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[12px] font-medium">
                      <span className="text-[#18181B]">21-Day Posting Streak</span>
                      <span className="font-mono font-semibold text-[#3730A3]">19 / 21 days</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EDE9E0]">
                      <div className="h-full w-[90%] rounded-full bg-[#3730A3]" />
                    </div>
                    <div className="mt-1.5 text-[11px] text-[#57534E]">
                      2 days left to unlock your $300.00 consistency bonus.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#18181B]">
                One click pays your roster. Zero &ldquo;where is my money?&rdquo; DMs.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#57534E]">
                Every creator gets a private zero-password link showing exactly what each video
                earned across all linked accounts, their live streak bonus, and when Friday&apos;s
                transfer arrives via Dots or Wise.
              </p>
              <div className="pt-1">
                <Link
                  href="/portal"
                  className="press-btn inline-flex items-center gap-2 rounded-full bg-[#3730A3] px-5 py-2.5 text-[13px] font-medium text-white shadow-xs hover:bg-[#312E81]"
                >
                  <span>Preview Live Creator Portal</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
