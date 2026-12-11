"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { AlertIcon, ArrowRightIcon, CheckIcon, LockIcon } from "@/components/Icons";
import type { CreatorAuditResult, WeeklyAuditSummary } from "@/lib/payout-engine";

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export default function CreatorPortalView({
  initialAudit,
}: {
  initialAudit: WeeklyAuditSummary;
}) {
  const [audit, setAudit] = useState<WeeklyAuditSummary>(initialAudit);
  const [creatorId, setCreatorId] = useState<string>("cr-sofia");
  const [submittingW9, setSubmittingW9] = useState(false);
  const [proofSent, setProofSent] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("creator");
    if (id && audit.creators.some((c) => c.creatorId === id)) {
      setCreatorId(id);
    }
  }, [audit.creators]);

  const creator: CreatorAuditResult = useMemo(
    () => audit.creators.find((c) => c.creatorId === creatorId) ?? audit.creators[0],
    [audit.creators, creatorId]
  );

  async function handleSignW9() {
    setSubmittingW9(true);
    try {
      const res = await fetch("/api/payouts/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ devonW9Submitted: true }),
      });
      const data = await res.json();
      if (res.ok && data.summary) {
        setAudit(data.summary);
      }
    } finally {
      setSubmittingW9(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#111110]">
      {/* Standalone Magic-Link Browser Top Bar */}
      <header className="border-b border-[#E6E5E0] bg-white">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 font-mono text-[12px] text-[#111110]">
            <LockIcon className="h-3.5 w-3.5 text-[#0D7A4F]" />
            <span translate="no">
              creators.apexstudio.com/u/{creator.handle.replace("@", "")}
            </span>
            <span className="hidden border border-[#E6E5E0] bg-[#F7F7F4] px-2 py-0.5 font-sans text-[11px] text-[#5A5955] sm:inline">
              Magic-link · zero password
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0055FF] hover:underline"
            >
              <span>Back to Operator /app</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6">
        {/* Demo Creator Switcher */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[#5A5955]">
            Preview creator magic-link view as:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {audit.creators.slice(0, 5).map((c) => (
              <button
                key={c.creatorId}
                type="button"
                onClick={() => {
                  setCreatorId(c.creatorId);
                  setProofSent(false);
                }}
                aria-pressed={creator.creatorId === c.creatorId}
                className={`press-btn border px-2.5 py-1 font-mono text-[11px] ${
                  creator.creatorId === c.creatorId
                    ? "border-[#111110] bg-[#111110] text-white"
                    : "border-[#E6E5E0] bg-white text-[#5A5955] hover:text-[#111110]"
                }`}
              >
                {c.handle}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-[#E6E5E0] bg-white p-5 sm:p-8">
          {/* Payout Hero */}
          <div className="grid grid-cols-1 gap-6 border-b border-[#E6E5E0] pb-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-medium text-[#5A5955]">
                  {audit.periodLabel}
                </span>
                {creator.bucket === "COMPLIANCE_BLOCKED" ? (
                  <span className="inline-flex items-center gap-1 border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                    <AlertIcon className="h-3 w-3" />
                    <span>Paused · W-9 / W-8BEN Required</span>
                  </span>
                ) : creator.bucket === "HOLD_FOR_AUDIT" ? (
                  <span className="inline-flex items-center gap-1 border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#C81E1E]">
                    <AlertIcon className="h-3 w-3" />
                    <span>Base Ready · Bonus Pending 15s Analytics Check</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#0D7A4F]">
                    <CheckIcon className="h-3 w-3" />
                    <span>Verified · Arriving Friday via {creator.payoutRail.toUpperCase()}</span>
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-[44px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-[#111110]">
                  {formatMoney(creator.readyToPayCents)}
                </span>
                <span className="text-[13px] text-[#5A5955]">
                  to {creator.legalEntityName} ({creator.payoutRail.toUpperCase()} ····{" "}
                  {creator.payoutLast4})
                </span>
              </div>

              {/* Linked Burner Accounts Strip */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] text-[#5A5955]">Linked accounts rolled up:</span>
                {creator.socialAccounts.map((acc) => (
                  <span
                    key={acc.handle}
                    className="border border-[#E6E5E0] bg-[#F7F7F4] px-2 py-0.5 font-mono text-[11px] text-[#111110]"
                    translate="no"
                  >
                    {acc.handle}
                  </span>
                ))}
              </div>
            </div>

            {/* Posting Streak Tracker */}
            <div className="border border-[#E6E5E0] bg-[#F7F7F4] p-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#111110]">
                  21-Day Posting Streak
                </span>
                <span className="font-mono text-[12px] font-semibold tabular-nums text-[#0055FF]">
                  {creator.streakDays} / {creator.streakTarget} Days
                </span>
              </div>

              <div
                className="mt-3 grid grid-cols-21 gap-1"
                role="progressbar"
                aria-valuenow={creator.streakDays}
                aria-valuemin={0}
                aria-valuemax={creator.streakTarget}
                aria-label="Posting streak progress"
              >
                {Array.from({ length: creator.streakTarget }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3 ${
                      i < creator.streakDays
                        ? creator.streakUnlocked
                          ? "bg-[#0D7A4F]"
                          : "bg-[#0055FF]"
                        : "bg-[#E6E5E0]"
                    }`}
                  />
                ))}
              </div>

              <div className="mt-2.5 text-[12px]">
                {creator.streakUnlocked ? (
                  <span className="font-medium text-[#0D7A4F]">
                    Unlocked: +$300.00 consistency bonus included in Friday payout.
                  </span>
                ) : (
                  <span className="text-[#5A5955]">
                    <strong className="text-[#111110]">
                      {creator.streakTarget - creator.streakDays} days left
                    </strong>{" "}
                    to unlock your <strong className="font-mono text-[#111110]">$300.00</strong>{" "}
                    bonus.
                  </span>
                )}
              </div>

              <div className="mt-3 border-t border-[#E6E5E0] pt-2.5 text-[11px] text-[#5A5955]">
                Tax Profile:{" "}
                <strong className="font-mono uppercase text-[#111110]">
                  {creator.taxFormType === "none" ? "Missing W-9" : creator.taxFormType}
                </strong>
                {creator.taxFormExpiresAt && ` (valid through ${creator.taxFormExpiresAt})`}
              </div>
            </div>
          </div>

          {/* Contextual Self-Serve Action Banners */}
          {creator.bucket === "COMPLIANCE_BLOCKED" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#FDE68A] bg-[#FFFBEB] p-4">
              <div>
                <div className="text-[12px] font-semibold text-[#B45309]">
                  Action Required · Unlock {formatMoney(creator.taxHeldCents)}
                </div>
                <p className="mt-1 max-w-[65ch] text-[13px] text-[#78350F]">
                  Complete your digital W-9 (US) or W-8BEN (International) once before Payout #1.
                  Your {formatMoney(creator.taxHeldCents)} releases automatically into Friday&apos;s
                  Dots batch as soon as verified.
                </p>
              </div>
              <button
                type="button"
                disabled={submittingW9}
                onClick={handleSignW9}
                className="press-btn bg-[#111110] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0055FF]"
              >
                {submittingW9 ? "Verifying…" : "Sign & Verify W-9 Now"}
              </button>
            </div>
          )}

          {creator.bucket === "HOLD_FOR_AUDIT" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#FECACA] bg-[#FEF2F2] p-4">
              <div>
                <div className="text-[12px] font-semibold text-[#C81E1E]">
                  Routine Milestone Check · {formatMoney(creator.fraudHeldCents)} Bonus Paused
                </div>
                <p className="mt-1 max-w-[68ch] text-[13px] text-[#7F1D1D]">
                  Your {formatMoney(creator.readyToPayCents)} base pay is still arriving Friday. To
                  release the {formatMoney(creator.fraudHeldCents)} bonus, drop a 15-second live
                  screen recording scrolling your TikTok Analytics (watch time + audience country).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofSent(true)}
                className="press-btn border border-[#C81E1E] bg-white px-4 py-2 text-[13px] font-medium text-[#C81E1E] hover:bg-[#C81E1E] hover:text-white"
              >
                {proofSent ? "15s Recording Submitted ✓" : "Upload 15s Analytics Recording"}
              </button>
            </div>
          )}

          {/* Video-by-Video Earnings Ledger */}
          <div className="mt-6">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[#111110]">
                Video-by-Video Earnings Breakdown
              </h2>
              <span className="text-[12px] text-[#5A5955]">
                Synced from viral.app + Discord QA (Day-14 lock snapshots)
              </span>
            </div>

            <div className="divide-y divide-[#E6E5E0] border border-[#E6E5E0]">
              {creator.videos.map((v) => (
                <div
                  key={v.videoId}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-medium text-[#111110]">{v.clipTitle}</span>
                      <span className="border border-[#E6E5E0] bg-[#F7F7F4] px-1.5 py-0.5 font-mono text-[10px] text-[#5A5955]">
                        {v.socialHandle}
                      </span>
                      {v.qaStatus !== "approved" && (
                        <span className="border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                          Fix Requested
                        </span>
                      )}
                      {v.fraudStatus === "hold_for_audit" && (
                        <span className="border border-[#FECACA] bg-[#FEF2F2] px-1.5 py-0.5 text-[11px] font-semibold text-[#C81E1E]">
                          15s Analytics Check
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#5A5955]">
                      {v.clientName} ·{" "}
                      <span className="font-mono tabular-nums">
                        {v.views.toLocaleString("en-US")}
                      </span>{" "}
                      views · {v.milestoneReason}
                    </div>
                  </div>

                  <div className="text-right font-mono tabular-nums">
                    <div className="text-[15px] font-semibold text-[#111110]">
                      {formatMoney(v.totalPayableCents)}
                    </div>
                    <div className="text-[11px] text-[#5A5955]">
                      {v.baseCents > 0
                        ? `${formatMoney(v.baseCents)} base + ${formatMoney(
                            v.milestoneCents - v.heldCents
                          )} bonus`
                        : "Pending QA approval"}
                    </div>
                  </div>
                </div>
              ))}

              {creator.streakUnlocked && (
                <div className="flex items-center justify-between bg-[#ECFDF5]/60 px-4 py-3">
                  <div>
                    <div className="text-[14px] font-medium text-[#0D7A4F]">
                      21-Day Posting Streak Bonus
                    </div>
                    <div className="text-[12px] text-[#0D7A4F]">
                      Completed {creator.streakDays} / {creator.streakTarget} consecutive days
                    </div>
                  </div>
                  <div className="font-mono text-[15px] font-semibold tabular-nums text-[#0D7A4F]">
                    +{formatMoney(creator.streakBonusCents)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
