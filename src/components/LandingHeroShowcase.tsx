"use client";

import Link from "next/link";
import React, { useState } from "react";
import { AlertIcon, ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";

type HeroStep = "qa" | "fraud" | "portal";

export default function LandingHeroShowcase() {
  const [step, setStep] = useState<HeroStep>("qa");

  return (
    <div className="editorial-card mt-12 overflow-hidden bg-white/95 backdrop-blur-sm">
      {/* Interactive 3-Step Story Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE8DF] bg-[#FAF9F5] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Product tour">
          {(
            [
              { id: "qa", num: "1", label: "Check Draft Clips" },
              { id: "fraud", num: "2", label: "Block Fake Views & Tax Gaps" },
              { id: "portal", num: "3", label: "Pay & Notify Creators" },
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
                className={`press-btn inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                  active
                    ? "bg-[#3730A3] text-white shadow-xs"
                    : "bg-white text-[#57534E] ring-1 ring-[#E6E1D6] hover:text-[#18181B]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full font-mono text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-[#F5F3EE] text-[#57534E]"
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

      {/* Step 1: Check Draft Clips */}
      {step === "qa" && (
        <div className="grid grid-cols-1 items-center gap-7 p-5 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] max-w-[330px] overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#18181B] shadow-md">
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
              <div className="absolute right-3 bottom-3 left-3 rounded-xl border border-[#FDBA74]/70 bg-[#FFF4ED]/95 p-3 backdrop-blur-md">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#C2410C]">
                  <AlertIcon className="h-3 w-3" />
                  <span>FLAGGED AT 0:14 · RISKY CLAIM</span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.4] text-[#431407]">
                  &ldquo;clinically guaranteed to melt 10 lbs&rdquo; needs a 1-line swap before
                  posting.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <span className="inline-block rounded-full bg-[#EEF2FF] px-3 py-1 text-[12px] font-semibold text-[#3730A3]">
              Step 1 · Automated Pre-QA
            </span>
            <h2 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#18181B]">
              Catch brief mistakes in 10 seconds before a video ever goes live.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#57534E]">
              When a creator drops a draft in Discord <span className="font-mono text-[13px] text-[#18181B]">#submissions</span>,
              Cadence Ops saves a permanent copy, checks the hook and compliance rules, and drafts
              a timestamped fix you send back in one click.
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] px-3.5 py-2.5 text-[13px] font-medium text-[#14532D]">
                <CheckIcon className="h-4 w-4 shrink-0 text-[#15803D]" />
                <span>0:01 · Fast hook under 3 seconds</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] px-3.5 py-2.5 text-[13px] font-medium text-[#14532D]">
                <CheckIcon className="h-4 w-4 shrink-0 text-[#15803D]" />
                <span>0:02 · Product clearly visible</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#FED7AA] bg-[#FFF4ED] px-3.5 py-2.5 text-[13px] font-medium text-[#9A3412] sm:col-span-2">
                <AlertIcon className="h-4 w-4 shrink-0 text-[#C2410C]" />
                <span>0:14 · Risky claim caught · 1-click fix message ready for Discord</span>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/app?view=qa"
                className="press-btn inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#3730A3]"
              >
                <span>Try Live Video QA Screen</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Block Fake Views & Tax Gaps */}
      {step === "fraud" && (
        <div className="grid grid-cols-1 items-center gap-7 p-5 sm:p-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#B91C1C] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Fake-View Spike Paused
                </span>
                <span className="font-mono text-[16px] font-semibold text-[#991B1B]">
                  $850.00 saved
                </span>
              </div>
              <div className="mt-2 text-[14px] font-semibold text-[#18181B]">
                Maya Brooks · +138,400 views in 4 hours, 0 shares
              </div>
              <p className="mt-1 text-[13px] text-[#7F1D1D]">
                Base pay ($120) stays queued for Friday. Bonus pauses politely until she sends a
                15-second live TikTok Analytics recording.
              </p>
            </div>

            <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF4ED] p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#C2410C] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Missing W-9 Paused
                </span>
                <span className="font-mono text-[16px] font-semibold text-[#9A3412]">
                  $640.00 held
                </span>
              </div>
              <div className="mt-2 text-[14px] font-semibold text-[#18181B]">
                Devon Morales · 14 approved clips
              </div>
              <p className="mt-1 text-[13px] text-[#7C2D12]">
                Upload link sent automatically. Payout releases the moment his W-9 is signed.
              </p>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <span className="inline-block rounded-full bg-[#FEF2F2] px-3 py-1 text-[12px] font-semibold text-[#B91C1C]">
              Step 2 · Automatic Cash Protection
            </span>
            <h2 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#18181B]">
              Stop overpaying for bot views, duplicate uploads, or missing tax forms.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#57534E]">
              Every creator&apos;s burner accounts roll up into one clean Friday payout. Suspicious
              view spikes pause automatically without accusing good creators, and tax forms get
              collected before money leaves your account.
            </p>
            <Link
              href="/app?view=payouts"
              className="press-btn inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#3730A3]"
            >
              <span>Inspect Friday Payout Audit</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Step 3: Pay & Notify Creators */}
      {step === "portal" && (
        <div className="grid grid-cols-1 items-center gap-7 p-5 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E6E1D6] bg-[#FAF9F5] p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#E6E1D6] pb-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#57534E]">
                  <LockIcon className="h-3.5 w-3.5 text-[#15803D]" />
                  <span>creators.youragency.com/u/sofia</span>
                </span>
                <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                  Arriving Friday
                </span>
              </div>

              <div className="mt-4">
                <div className="text-[12px] text-[#57534E]">Week 49 Verified Payout</div>
                <div className="mt-1 font-mono text-[38px] font-semibold leading-none tabular-nums text-[#18181B]">
                  $1,420.00
                </div>
                <div className="mt-1.5 text-[12px] text-[#57534E]">
                  3 linked TikTok accounts rolled up · Dots ···· 4812
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#E6E1D6] bg-white p-3.5">
                <div className="flex items-center justify-between text-[12px] font-medium">
                  <span className="text-[#18181B]">21-Day Posting Streak</span>
                  <span className="font-mono font-semibold text-[#3730A3]">19 / 21 days</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EDE9E0]">
                  <div className="h-full w-[90%] rounded-full bg-[#3730A3]" />
                </div>
                <div className="mt-1.5 text-[11px] text-[#57534E]">
                  2 days left to unlock your $300.00 consistency bonus.
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <span className="inline-block rounded-full bg-[#ECFDF3] px-3 py-1 text-[12px] font-semibold text-[#15803D]">
              Step 3 · Self-Serve Creator Portal
            </span>
            <h2 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#18181B]">
              One click pays your roster. Zero &ldquo;where is my money?&rdquo; DMs.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#57534E]">
              Every creator gets a private zero-password link showing exactly what each video
              earned, their live streak bonus, and when Friday&apos;s transfer arrives via Dots or
              Wise.
            </p>
            <Link
              href="/portal"
              className="press-btn inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#3730A3]"
            >
              <span>Preview Live Creator Portal</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
