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

function getInitials(name: string): string {
  return name
    .replace(/[^a-zA-Z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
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
    <div className="min-h-screen bg-[#F5F3EE] text-[#18181B]">
      {/* Warm Floating Magic-Link Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E1D6] bg-[#F5F3EE]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3730A3] font-serif text-[15px] italic text-white">
              C
            </span>
            <div className="flex items-center gap-2 rounded-full border border-[#E6E1D6] bg-white px-3 py-1 font-mono text-[12px] text-[#18181B]">
              <LockIcon className="h-3.5 w-3.5 text-[#15803D]" />
              <span translate="no">
                creators.apexstudio.com/u/{creator.handle.replace("@", "")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-[12px] font-medium text-[#57534E] hover:text-[#18181B]"
            >
              Overview
            </Link>
            <Link
              href="/app"
              className="press-btn inline-flex items-center gap-1.5 rounded-full bg-[#3730A3] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#312E81]"
            >
              <span>Operator /app</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-7 sm:px-6">
        {/* Segmented Creator Switcher */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12px] font-medium text-[#57534E]">
            Preview creator magic-link view as:
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#EDE9E0] p-1">
            {audit.creators.slice(0, 5).map((c) => {
              const active = creator.creatorId === c.creatorId;
              return (
                <button
                  key={c.creatorId}
                  type="button"
                  onClick={() => {
                    setCreatorId(c.creatorId);
                    setProofSent(false);
                  }}
                  aria-pressed={active}
                  className={`press-btn rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold ${
                    active
                      ? "bg-white text-[#18181B] shadow-xs ring-1 ring-[#E6E1D6]"
                      : "text-[#57534E] hover:text-[#18181B]"
                  }`}
                >
                  {c.handle}
                </button>
              );
            })}
          </div>
        </div>

        <div className="editorial-card overflow-hidden bg-white p-6 sm:p-8">
          {/* Payout Status Hero */}
          <div className="grid grid-cols-1 gap-6 border-b border-[#ECE8DF] pb-7 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF2FF] font-mono text-[12px] font-semibold text-[#3730A3]">
                  {getInitials(creator.displayName)}
                </span>
                <div>
                  <div className="text-[14px] font-semibold text-[#18181B]">
                    {creator.legalEntityName}
                  </div>
                  <div className="text-[12px] text-[#57534E]">{audit.periodLabel}</div>
                </div>
                {creator.bucket === "COMPLIANCE_BLOCKED" ? (
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#FED7AA] bg-[#FFF4ED] px-3 py-1 text-[11px] font-semibold text-[#C2410C]">
                    <AlertIcon className="h-3 w-3" />
                    <span>W-9 / W-8BEN Required</span>
                  </span>
                ) : creator.bucket === "HOLD_FOR_AUDIT" ? (
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-[11px] font-semibold text-[#B91C1C]">
                    <AlertIcon className="h-3 w-3" />
                    <span>Bonus Pending 15s Check</span>
                  </span>
                ) : (
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#ECFDF3] px-3 py-1 text-[11px] font-semibold text-[#15803D]">
                    <CheckIcon className="h-3 w-3" />
                    <span>Arriving Friday · {creator.payoutRail.toUpperCase()}</span>
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-[46px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-[#18181B]">
                  {formatMoney(creator.readyToPayCents)}
                </span>
                <span className="rounded-md bg-[#F5F3EE] px-2.5 py-1 font-mono text-[12px] text-[#57534E]">
                  {creator.payoutRail.toUpperCase()} ···· {creator.payoutLast4}
                </span>
              </div>

              {/* Linked Burner Accounts */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] text-[#57534E]">Accounts rolled up:</span>
                {creator.socialAccounts.map((acc) => (
                  <span
                    key={acc.handle}
                    className="rounded-md border border-[#E6E1D6] bg-[#FAF9F5] px-2 py-0.5 font-mono text-[11px] text-[#18181B]"
                    translate="no"
                  >
                    {acc.handle}
                  </span>
                ))}
              </div>
            </div>

            {/* 60-30-10 Posting Streak Card */}
            <div className="rounded-2xl border border-[#E6E1D6] bg-[#FAF9F5] p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#18181B]">
                  21-Day Posting Streak
                </span>
                <span className="font-mono text-[12px] font-semibold tabular-nums text-[#3730A3]">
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
                    className={`h-3 rounded-[3px] ${
                      i < creator.streakDays
                        ? creator.streakUnlocked
                          ? "bg-[#15803D]"
                          : "bg-[#3730A3]"
                        : "bg-[#E6E1D6]"
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 text-[12px]">
                {creator.streakUnlocked ? (
                  <span className="font-medium text-[#15803D]">
                    Unlocked: +$300.00 consistency bonus included in Friday payout.
                  </span>
                ) : (
                  <span className="text-[#57534E]">
                    <strong className="text-[#18181B]">
                      {creator.streakTarget - creator.streakDays} days left
                    </strong>{" "}
                    to unlock your <strong className="font-mono text-[#18181B]">$300.00</strong>{" "}
                    bonus.
                  </span>
                )}
              </div>

              <div className="mt-3.5 border-t border-[#E6E1D6] pt-2.5 text-[11px] text-[#57534E]">
                Tax Profile:{" "}
                <strong className="font-mono uppercase text-[#18181B]">
                  {creator.taxFormType === "none" ? "Missing W-9" : creator.taxFormType}
                </strong>
                {creator.taxFormExpiresAt && ` (valid through ${creator.taxFormExpiresAt})`}
              </div>
            </div>
          </div>

          {/* Contextual Self-Serve Action Banners */}
          {creator.bucket === "COMPLIANCE_BLOCKED" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FED7AA] bg-[#FFF4ED] p-4">
              <div>
                <div className="text-[12px] font-semibold text-[#C2410C]">
                  Action Required · Unlock {formatMoney(creator.taxHeldCents)}
                </div>
                <p className="mt-1 max-w-[65ch] text-[13px] text-[#7C2D12]">
                  Complete your digital W-9 (US) or W-8BEN (International) once before Payout #1.
                  Your {formatMoney(creator.taxHeldCents)} releases automatically into Friday&apos;s
                  Dots batch once verified.
                </p>
              </div>
              <button
                type="button"
                disabled={submittingW9}
                onClick={handleSignW9}
                className="press-btn rounded-full bg-[#3730A3] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#312E81]"
              >
                {submittingW9 ? "Verifying…" : "Sign & Verify W-9 Now"}
              </button>
            </div>
          )}

          {creator.bucket === "HOLD_FOR_AUDIT" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
              <div>
                <div className="text-[12px] font-semibold text-[#B91C1C]">
                  Routine Milestone Check · {formatMoney(creator.fraudHeldCents)} Bonus Paused
                </div>
                <p className="mt-1 max-w-[68ch] text-[13px] text-[#7F1D1D]">
                  Your {formatMoney(creator.readyToPayCents)} base pay is still arriving Friday. To
                  release the {formatMoney(creator.fraudHeldCents)} bonus, drop a 15-second live
                  screen recording scrolling your TikTok Analytics (watch time + viewer country).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofSent(true)}
                className="press-btn rounded-full bg-[#18181B] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3]"
              >
                {proofSent ? "15s Recording Submitted ✓" : "Upload 15s Analytics Recording"}
              </button>
            </div>
          )}

          {/* Video-by-Video Earnings Ledger */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[#18181B]">
                Video-by-Video Earnings Breakdown
              </h2>
              <span className="text-[12px] text-[#57534E]">
                Synced from viral.app + Discord QA (Day-14 lock snapshots)
              </span>
            </div>

            <div className="divide-y divide-[#ECE8DF] overflow-hidden rounded-2xl border border-[#E6E1D6]">
              {creator.videos.map((v) => (
                <div
                  key={v.videoId}
                  className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3.5 transition-colors hover:bg-[#FAF9F5]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-medium text-[#18181B]">{v.clipTitle}</span>
                      <span className="rounded-md bg-[#F5F3EE] px-1.5 py-0.5 font-mono text-[10px] text-[#57534E]">
                        {v.socialHandle}
                      </span>
                      {v.qaStatus !== "approved" && (
                        <span className="rounded-full bg-[#FFF4ED] px-2 py-0.5 text-[10px] font-semibold text-[#C2410C]">
                          Fix Requested
                        </span>
                      )}
                      {v.fraudStatus === "hold_for_audit" && (
                        <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C]">
                          15s Analytics Check
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#57534E]">
                      {v.clientName} ·{" "}
                      <span className="font-mono tabular-nums">
                        {v.views.toLocaleString("en-US")}
                      </span>{" "}
                      views · {v.milestoneReason}
                    </div>
                  </div>

                  <div className="text-right font-mono tabular-nums">
                    <div className="text-[15px] font-semibold text-[#18181B]">
                      {formatMoney(v.totalPayableCents)}
                    </div>
                    <div className="text-[11px] text-[#57534E]">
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
                <div className="flex items-center justify-between bg-[#ECFDF3]/70 px-4 py-3.5">
                  <div>
                    <div className="text-[14px] font-semibold text-[#15803D]">
                      21-Day Posting Streak Bonus
                    </div>
                    <div className="text-[12px] text-[#166534]">
                      Completed {creator.streakDays} / {creator.streakTarget} consecutive days
                    </div>
                  </div>
                  <div className="font-mono text-[15px] font-semibold tabular-nums text-[#15803D]">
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
