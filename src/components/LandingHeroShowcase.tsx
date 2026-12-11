"use client";

import Link from "next/link";
import React, { useState } from "react";
import { AlertIcon, ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";

type HeroStep = "qa" | "fraud" | "portal";

export default function LandingHeroShowcase() {
  const [step, setStep] = useState<HeroStep>("qa");

  return (
    <div className="editorial-card mt-10 overflow-hidden bg-white">
      {/* 60-30-10 Segmented Control Header (Slate-100 track + White active tab + Cobalt accent) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-6">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#E2E8F0]/75 p-1"
          role="tablist"
          aria-label="Product tour"
        >
          {(
            [
              { id: "qa", num: "01", label: "Pre-Check Videos" },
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
                className={`press-btn inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${
                  active
                    ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#CBD5E1]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <span
                  className={`font-mono text-[11px] ${
                    active ? "text-[#1D4ED8]" : "text-[#64748B]"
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
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
        >
          <span>Open Full Interactive Demo</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Fixed-Height Content Stage (Zero Layout Jump) */}
      <div className="flex min-h-[430px] items-center p-5 sm:p-8">
        {/* TAB 1 */}
        {step === "qa" && (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative mx-auto aspect-[4/5] max-w-[295px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] shadow-md">
                <img
                  src="/images/creator-clip-sofia.jpg"
                  alt="Creator Sofia filming a morning UGC video"
                  width={768}
                  height={1366}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/15 to-transparent" />
                <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                  <span className="rounded-full bg-[#0F172A]/80 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                    @sofia.macros · CalAI
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0F172A]">
                    0:14 / 0:34
                  </span>
                </div>
                <div className="absolute right-3 bottom-3 left-3 rounded-xl border border-white/15 bg-[#0F172A]/90 p-3 text-white backdrop-blur-md">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FDE68A]">
                      <AlertIcon className="h-3 w-3" />
                      <span>FLAG AT 0:14 · CLAIM</span>
                    </span>
                    <span className="text-slate-300">3/4 pass</span>
                  </div>
                  <p className="mt-1 text-[12px] leading-[1.45] text-slate-100">
                    &ldquo;clinically guaranteed to melt 10 lbs&rdquo; needs a 1-line swap before
                    posting.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <h3 className="text-[26px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#0F172A]">
                Catch brief mistakes in 10 seconds before a video goes live.
              </h3>
              <p className="text-[16px] leading-[1.6] text-[#334155]">
                Every clip dropped in Discord{" "}
                <span className="font-mono text-[14px] font-medium text-[#0F172A]">
                  #submissions
                </span>{" "}
                is saved permanently, checked against your client brief, and ready for a 1-click
                revision reply.
              </p>

              <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <div className="flex items-center justify-between px-4 py-3 text-[14px]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                    <CheckIcon className="h-4 w-4 text-[#15803D]" />
                    <span>Hook lands under 3 seconds</span>
                  </span>
                  <span className="font-mono text-[12px] text-[#475569]">0:01</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-[14px]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                    <CheckIcon className="h-4 w-4 text-[#15803D]" />
                    <span>App screen clearly visible</span>
                  </span>
                  <span className="font-mono text-[12px] text-[#475569]">0:02</span>
                </div>
                <div className="flex items-center justify-between bg-white px-4 py-3 text-[14px]">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                    <AlertIcon className="h-4 w-4 text-[#B45309]" />
                    <span>Risky claim caught · 1-click Discord fix ready</span>
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-[#B45309]">0:14</span>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  href="/app?view=qa"
                  className="press-btn inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <span>Try Live Video QA Screen</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2 */}
        {step === "fraud" && (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3">
                  <span className="text-[13px] font-semibold text-[#0F172A]">
                    Week 49 · Cash Protection Audit
                  </span>
                  <span className="font-mono text-[13px] font-semibold text-[#1D4ED8]">
                    $1,490.00 saved
                  </span>
                </div>

                <div className="divide-y divide-[#E2E8F0] bg-white">
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#0F172A]">
                        Maya Brooks · @maya.wellness
                      </span>
                      <span className="font-mono text-[13px] font-semibold tabular-nums text-[#B91C1C]">
                        -$850.00 held
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#334155]">
                      +138.4k views in 4h with 0.04% engagement. Base pay ($120) stays queued;
                      15-second live analytics video requested.
                    </p>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#0F172A]">
                        Devon Morales · 14 clips
                      </span>
                      <span className="font-mono text-[13px] font-semibold tabular-nums text-[#B45309]">
                        -$640.00 held
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#334155]">
                      Missing W-9 before Payout #1. Self-serve link sent; releases automatically
                      once signed.
                    </p>
                  </div>

                  <div className="flex items-center justify-between bg-[#F8FAFC] px-4 py-3 text-[13px]">
                    <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                      <CheckIcon className="h-4 w-4 text-[#15803D]" />
                      <span>48 verified payees cleared for Friday</span>
                    </span>
                    <span className="font-mono font-semibold text-[#15803D]">$13,330.00</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <h3 className="text-[26px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#0F172A]">
                Stop paying for fake views, duplicates, or missing W-9s.
              </h3>
              <p className="text-[16px] leading-[1.6] text-[#334155]">
                Multiple burner accounts collapse into one payout per person. Suspicious view spikes
                pause only when 2+ signals disagree, and 2026 W-9 / W-8BEN tax rules run before
                money leaves your bank.
              </p>
              <div className="pt-1">
                <Link
                  href="/app?view=payouts"
                  className="press-btn inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <span>Inspect Friday Payout Audit</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3 */}
        {step === "portal" && (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#334155]">
                    <LockIcon className="h-3.5 w-3.5 text-[#15803D]" />
                    <span>creators.youragency.com/u/sofia</span>
                  </span>
                  <span className="text-[12px] font-semibold text-[#15803D]">Arriving Friday</span>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <div className="text-[13px] text-[#475569]">Week 49 Verified Payout</div>
                      <div className="mt-1 font-mono text-[36px] font-bold leading-none tabular-nums text-[#0F172A]">
                        $1,420.00
                      </div>
                    </div>
                    <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1 font-mono text-[12px] text-[#334155]">
                      Dots ···· 4812
                    </span>
                  </div>

                  <div className="mt-4 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[13px]">
                    <div className="flex items-center justify-between px-3.5 py-2">
                      <span className="text-[#0F172A]">CalAI · Macro Scanner #14</span>
                      <span className="font-mono font-semibold text-[#0F172A]">$510.00</span>
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2">
                      <span className="text-[#0F172A]">CalAI · Late Night Snack #11</span>
                      <span className="font-mono font-semibold text-[#0F172A]">$510.00</span>
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2 text-[#475569]">
                      <span>+ 19 other clips across 3 accounts</span>
                      <span className="font-mono font-semibold text-[#0F172A]">$400.00</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[13px] font-medium">
                      <span className="text-[#0F172A]">21-Day Posting Streak</span>
                      <span className="font-mono font-semibold text-[#1D4ED8]">19 / 21 days</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div className="h-full w-[90%] rounded-full bg-[#1D4ED8]" />
                    </div>
                    <div className="mt-1.5 text-[12px] text-[#475569]">
                      2 days left to unlock your $300.00 consistency bonus.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <h3 className="text-[26px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#0F172A]">
                One click pays your roster. Zero &ldquo;where is my pay?&rdquo; DMs.
              </h3>
              <p className="text-[16px] leading-[1.6] text-[#334155]">
                Every creator gets a private zero-password link showing what each clip earned across
                all linked accounts, their live streak bonus, and when Friday&apos;s Dots or Wise
                transfer arrives.
              </p>
              <div className="pt-1">
                <Link
                  href="/portal"
                  className="press-btn inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <span>Preview Live Creator Portal</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
