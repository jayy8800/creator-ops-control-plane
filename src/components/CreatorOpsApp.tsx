"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { DemoSubmissionClip } from "@/lib/demo-data";
import type { CreatorAuditResult, WeeklyAuditSummary } from "@/lib/payout-engine";

type ActiveTab = "qa" | "payouts" | "portal";

interface DisbursementReceipt {
  totalRosterVerifiedCents: number;
  totalDisbursementCents: number;
  skippedHeldCreators: string[];
  rail: string;
  mode: "live" | "sandbox";
  auditedAt: string;
  disbursements: Array<{
    creatorId: string;
    handle: string;
    rail: string;
    amountCents: number;
    idempotencyKey: string;
  }>;
}

interface CreatorOpsAppProps {
  initialClips: DemoSubmissionClip[];
  initialAudit: WeeklyAuditSummary;
}

/* Authored 1.5px-stroke SVG icons (consistent weight; zero Unicode glyph stand-ins) */
function CheckIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}

function AlertIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 2.5 14 13H2L8 2.5Z" />
      <path d="M8 6.25v3" />
      <circle cx="8" cy="11.25" r="0.5" fill="currentColor" />
    </svg>
  );
}

function ArrowRightIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3.5 8h9" />
      <path d="M8.75 4.25 12.5 8l-3.75 3.75" />
    </svg>
  );
}

function ChevronDownIcon({
  className = "h-3.5 w-3.5",
  rotated = false,
}: {
  className?: string;
  rotated?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${className} transition-transform duration-150 ${rotated ? "rotate-180" : ""}`}
    >
      <path d="M4 6.25 8 10.25 12 6.25" />
    </svg>
  );
}

function LockIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3.5" y="7.25" width="9" height="6.25" rx="1" />
      <path d="M5.5 7.25V5.25a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

function formatCompactViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(2)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}k`;
  return String(views);
}

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function CreatorOpsApp({
  initialClips,
  initialAudit,
}: CreatorOpsAppProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("qa");
  const [clips, setClips] = useState<DemoSubmissionClip[]>(initialClips);
  const [selectedClipId, setSelectedClipId] = useState<string>(initialClips[0]?.id ?? "");
  const [qaFilter, setQaFilter] = useState<"all" | "flagged" | "approved">("all");
  const [playheadSec, setPlayheadSec] = useState<number>(initialClips[0]?.flaggedSeconds ?? 14);
  const [discordDrafts, setDiscordDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of initialClips) {
      map[c.id] = c.qaResult.suggestedDiscordReply;
    }
    return map;
  });
  const [discordLog, setDiscordLog] = useState<
    Record<string, { mode: string; deliveredAt: string; action: string }>
  >({});
  const [dispatchingQa, setDispatchingQa] = useState(false);

  const [audit, setAudit] = useState<WeeklyAuditSummary>(initialAudit);
  const [sofiaDraftApproved, setSofiaDraftApproved] = useState(false);
  const [devonW9Submitted, setDevonW9Submitted] = useState(false);
  const [auditingBatch, setAuditingBatch] = useState(false);
  const [disbursement, setDisbursement] = useState<DisbursementReceipt | null>(null);
  const [expandedCreatorId, setExpandedCreatorId] = useState<string | null>("cr-sofia");

  const [portalCreatorId, setPortalCreatorId] = useState<string>("cr-sofia");
  const [showPilotModal, setShowPilotModal] = useState(false);

  const switchTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab === "qa" || tab === "payouts" || tab === "portal") {
      setActiveTab(tab);
    }
  }, []);

  useEffect(() => {
    if (!showPilotModal) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setShowPilotModal(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showPilotModal]);

  const selectedClip = useMemo(
    () => clips.find((c) => c.id === selectedClipId) ?? clips[0],
    [clips, selectedClipId]
  );

  const filteredClips = useMemo(() => {
    if (qaFilter === "flagged") {
      return clips.filter((c) => c.qaResult.hasBlockingFlag && c.qaStatus !== "approved");
    }
    if (qaFilter === "approved") {
      return clips.filter((c) => c.qaStatus === "approved");
    }
    return clips;
  }, [clips, qaFilter]);

  const flaggedClipCount = useMemo(
    () => clips.filter((c) => c.qaResult.hasBlockingFlag && c.qaStatus !== "approved").length,
    [clips]
  );

  const portalCreator: CreatorAuditResult = useMemo(
    () => audit.creators.find((c) => c.creatorId === portalCreatorId) ?? audit.creators[0],
    [audit.creators, portalCreatorId]
  );

  function selectClip(clip: DemoSubmissionClip) {
    setSelectedClipId(clip.id);
    setPlayheadSec(clip.flaggedSeconds);
  }

  async function refreshAudit(opts: {
    approveSofiaDraft?: boolean;
    devonW9Submitted?: boolean;
    approveBatchForWise?: boolean;
  }) {
    setAuditingBatch(true);
    try {
      const nextSofia = opts.approveSofiaDraft ?? sofiaDraftApproved;
      const nextDevon = opts.devonW9Submitted ?? devonW9Submitted;
      const res = await fetch("/api/payouts/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          periodLabel: audit.periodLabel,
          approveSofiaDraft: nextSofia,
          devonW9Submitted: nextDevon,
          approveBatchForWise: Boolean(opts.approveBatchForWise),
        }),
      });
      const data = await res.json();
      if (res.ok && data.summary) {
        setAudit(data.summary);
        setSofiaDraftApproved(nextSofia);
        setDevonW9Submitted(nextDevon);
        if (data.disbursement) {
          setDisbursement({
            ...data.disbursement,
            auditedAt: data.auditedAt,
          });
        }
      }
    } finally {
      setAuditingBatch(false);
    }
  }

  async function handleQaAction(action: "request_fix" | "approve") {
    if (!selectedClip) return;
    setDispatchingQa(true);
    try {
      const msg =
        action === "approve"
          ? `Hey ${selectedClip.creatorHandle}: approved ${selectedClip.clipTitle} for ${selectedClip.clientName}. Locked into Week 49 Friday payout batch.`
          : discordDrafts[selectedClip.id] ?? selectedClip.qaResult.suggestedDiscordReply;

      const res = await fetch("/api/qa/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clipId: selectedClip.id,
          creatorHandle: selectedClip.creatorHandle,
          clipTitle: selectedClip.clipTitle,
          action,
          message: msg,
          channelName: "#submissions",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setClips((prev) =>
          prev.map((c) =>
            c.id === selectedClip.id
              ? {
                  ...c,
                  qaStatus: action === "approve" ? "approved" : "revision_requested",
                }
              : c
          )
        );
        setDiscordLog((prev) => ({
          ...prev,
          [selectedClip.id]: {
            mode: data.mode,
            deliveredAt: data.deliveredAt,
            action,
          },
        }));

        if (action === "approve" && selectedClip.id === "clip-sofia-hook-b") {
          await refreshAudit({ approveSofiaDraft: true });
        }
      }
    } finally {
      setDispatchingQa(false);
    }
  }

  function jumpToPortal(creatorId: string) {
    setPortalCreatorId(creatorId);
    switchTab("portal");
  }

  const activeCheckNearPlayhead = useMemo(() => {
    if (!selectedClip) return null;
    return (
      selectedClip.qaResult.checks.find((chk) => Math.abs(chk.seconds - playheadSec) <= 2) ??
      null
    );
  }, [selectedClip, playheadSec]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111110]">
      <a
        href="#control-plane"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#111110] focus:px-3 focus:py-1.5 focus:text-[13px] focus:text-white"
      >
        Skip to control plane
      </a>

      {/* Top Architectural Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E5E0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5" translate="no">
            <span className="inline-block h-2.5 w-2.5 bg-[#0055FF]" aria-hidden="true" />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#111110]">
              Cadence&nbsp;Ops
            </span>
            <span className="hidden border-l border-[#E6E5E0] pl-2.5 text-[12px] text-[#5A5955] md:inline">
              Creator Ops Ledger
            </span>
          </div>

          <nav className="flex items-center gap-1" aria-label="Control Plane Views">
            <button
              type="button"
              onClick={() => switchTab("qa")}
              aria-current={activeTab === "qa" ? "page" : undefined}
              className={`press-btn flex items-center gap-2 border px-3 py-1.5 text-[13px] font-medium ${
                activeTab === "qa"
                  ? "border-[#111110] bg-[#111110] text-white"
                  : "border-transparent text-[#5A5955] hover:border-[#E6E5E0] hover:text-[#111110]"
              }`}
            >
              <span>Video Pre-QA</span>
              {flaggedClipCount > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 ${
                    activeTab === "qa"
                      ? "bg-[#C81E1E] text-white"
                      : "bg-[#FEF2F2] text-[#C81E1E]"
                  }`}
                >
                  {flaggedClipCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchTab("payouts")}
              aria-current={activeTab === "payouts" ? "page" : undefined}
              className={`press-btn flex items-center gap-2 border px-3 py-1.5 text-[13px] font-medium ${
                activeTab === "payouts"
                  ? "border-[#111110] bg-[#111110] text-white"
                  : "border-transparent text-[#5A5955] hover:border-[#E6E5E0] hover:text-[#111110]"
              }`}
            >
              <span>Payout &amp; Fraud Audit</span>
              {audit.exceptions.length > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 ${
                    activeTab === "payouts"
                      ? "bg-[#B45309] text-white"
                      : "bg-[#FFFBEB] text-[#B45309]"
                  }`}
                >
                  {audit.exceptions.length} held
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchTab("portal")}
              aria-current={activeTab === "portal" ? "page" : undefined}
              className={`press-btn flex items-center gap-2 border px-3 py-1.5 text-[13px] font-medium ${
                activeTab === "portal"
                  ? "border-[#111110] bg-[#111110] text-white"
                  : "border-transparent text-[#5A5955] hover:border-[#E6E5E0] hover:text-[#111110]"
              }`}
            >
              <span>Creator Portal</span>
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] text-[#5A5955] lg:inline">
              Discord · Airtable · Wise
            </span>
            <button
              type="button"
              onClick={() => setShowPilotModal(true)}
              className="press-btn bg-[#0055FF] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#0044CC]"
            >
              Book Pilot Setup
            </button>
          </div>
        </div>
      </header>

      <main id="control-plane" className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6">
        {/* Clean Editorial Header: zero eyebrow kicker, balanced heading, tight measure */}
        <section className="mb-6 grid grid-cols-1 gap-5 border-b border-[#E6E5E0] pb-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#111110] sm:text-[38px]">
              Stop losing Fridays to video QA, fake views, and broken payout sheets.
            </h1>
            <p className="mt-3 max-w-[66ch] text-[14px] leading-[1.55] text-[#5A5955]">
              Built for high-volume UGC and TikTok Shop agencies. Plugs straight into your
              existing Discord, Airtable, Shortimize, and Wise accounts with zero CRM replacement.
            </p>
          </div>

          <div className="grid grid-cols-3 border border-[#E6E5E0] bg-[#F7F7F4] lg:col-span-4">
            <div className="border-r border-[#E6E5E0] p-3">
              <div className="text-[11px] font-medium text-[#5A5955]">Active Roster</div>
              <div className="mt-1 font-mono text-[16px] font-semibold tabular-nums text-[#111110]">
                {audit.creatorCount}
              </div>
              <div className="mt-0.5 text-[11px] text-[#5A5955]">
                {audit.approvedVideoCount} approved clips
              </div>
            </div>
            <div className="border-r border-[#E6E5E0] p-3">
              <div className="text-[11px] font-medium text-[#5A5955]">Bot View Floor</div>
              <div className="mt-1 font-mono text-[16px] font-semibold tabular-nums text-[#111110]">
                0.50%
              </div>
              <div className="mt-0.5 text-[11px] text-[#5A5955]">25k+ view audit</div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-medium text-[#5A5955]">US 1099 Gate</div>
              <div className="mt-1 font-mono text-[16px] font-semibold tabular-nums text-[#111110]">
                $600
              </div>
              <div className="mt-0.5 text-[11px] text-[#5A5955]">Auto W-9 block</div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* TAB 1: VIDEO PRE-QA                                          */}
        {/* ============================================================ */}
        {activeTab === "qa" && selectedClip && (
          <section aria-label="Video Pre-QA Control Plane">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] text-[#5A5955]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#0D7A4F]" aria-hidden="true" />
                <span className="font-medium text-[#111110]">Discord #submissions</span>
                <span>· Click any timestamp check to scrub the clip and send a fix.</span>
              </div>

              <div className="flex items-center gap-1" role="group" aria-label="Filter submissions">
                {(
                  [
                    { id: "all", label: "All Clips" },
                    { id: "flagged", label: "Flagged" },
                    { id: "approved", label: "Approved" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setQaFilter(f.id)}
                    aria-pressed={qaFilter === f.id}
                    className={`press-btn border px-2.5 py-1 text-[12px] font-medium ${
                      qaFilter === f.id
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E6E5E0] bg-white text-[#5A5955] hover:text-[#111110]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 border border-[#E6E5E0] bg-white lg:grid-cols-12">
              {/* Column 1: Discord #submissions Queue */}
              <div className="border-b border-[#E6E5E0] bg-[#F7F7F4] lg:col-span-3 lg:border-r lg:border-b-0">
                <div className="flex items-center justify-between border-b border-[#E6E5E0] px-4 py-3">
                  <span className="text-[12px] font-semibold text-[#111110]">
                    Submission Queue ({filteredClips.length})
                  </span>
                  <span className="font-mono text-[11px] text-[#5A5955]">Week 49</span>
                </div>

                {filteredClips.length === 0 ? (
                  <div className="p-5 text-[13px] text-[#5A5955]">
                    No clips match this filter. Switch to All Clips to review the queue.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E6E5E0]">
                    {filteredClips.map((clip) => {
                      const isSelected = clip.id === selectedClip.id;
                      const statusBadge =
                        clip.qaStatus === "approved"
                          ? { label: "Approved", cls: "bg-[#ECFDF5] text-[#0D7A4F] border-[#A7F3D0]" }
                          : clip.qaStatus === "revision_requested"
                          ? { label: "Fix Sent", cls: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]" }
                          : clip.qaResult.hasBlockingFlag
                          ? { label: "1 Flag", cls: "bg-[#FEF2F2] text-[#C81E1E] border-[#FECACA]" }
                          : { label: "4/4 Pass", cls: "bg-[#ECFDF5] text-[#0D7A4F] border-[#A7F3D0]" };

                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => selectClip(clip)}
                          aria-pressed={isSelected}
                          className={`block w-full px-4 py-3.5 text-left transition-colors ${
                            isSelected ? "bg-white" : "hover:bg-white/65"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 font-mono text-[12px] font-semibold text-[#111110]">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-[#0055FF]" : "bg-transparent"
                                }`}
                                aria-hidden="true"
                              />
                              <span translate="no">{clip.creatorHandle}</span>
                            </span>
                            <span
                              className={`border px-1.5 py-0.5 text-[11px] font-medium ${statusBadge.cls}`}
                            >
                              {statusBadge.label}
                            </span>
                          </div>
                          <div className="mt-1 truncate pl-3.5 text-[13px] font-medium text-[#111110]">
                            {clip.clipTitle}
                          </div>
                          <div className="mt-1 flex items-center justify-between pl-3.5 font-mono text-[11px] text-[#5A5955]">
                            <span className="truncate">{clip.briefRef}</span>
                            <span className="tabular-nums">{clip.durationLabel}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Column 2: 9:16 Vertical Clip Scrubber */}
              <div className="flex flex-col justify-between border-b border-[#E6E5E0] bg-white p-5 lg:col-span-4 lg:border-r lg:border-b-0">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#111110]">
                      9:16 Draft Preview
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#5A5955]">
                      {formatSeconds(playheadSec)} / {selectedClip.durationLabel}
                    </span>
                  </div>

                  {/* Minimalist 9:16 Vertical Video Viewport */}
                  <div className="relative mx-auto flex aspect-[9/13] max-w-[295px] flex-col justify-between border border-[#111110] bg-[#161614] p-4 text-white">
                    <div className="flex items-center justify-between">
                      <span className="bg-white/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.04em] text-white">
                        {selectedClip.clientName.toUpperCase()} · DRAFT
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-white/80">
                        {formatSeconds(playheadSec)}
                      </span>
                    </div>

                    <div className="my-auto space-y-3 py-4">
                      <div className="border border-white/15 bg-white/5 p-3">
                        <div className="font-mono text-[10px] text-white/65" translate="no">
                          {selectedClip.creatorHandle} · Frame {formatSeconds(playheadSec)}
                        </div>
                        <div className="mt-1.5 text-[14px] font-medium leading-[1.35] text-white">
                          {activeCheckNearPlayhead
                            ? activeCheckNearPlayhead.title
                            : "Creator talking-head + product overlay"}
                        </div>
                        <div className="mt-1 text-[12px] leading-[1.45] text-white/80">
                          {activeCheckNearPlayhead
                            ? activeCheckNearPlayhead.detail
                            : "Scrub the timeline or click any check on the right to jump to an exact frame."}
                        </div>
                      </div>

                      <div
                        className={`border p-3 text-[12px] leading-[1.45] ${
                          activeCheckNearPlayhead?.status === "flag"
                            ? "border-[#C81E1E] bg-[#C81E1E]/25 text-white"
                            : "border-white/15 bg-black/50 text-white/90"
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
                          <span className="text-white/75">Spoken Caption</span>
                          {activeCheckNearPlayhead?.status === "flag" && (
                            <span className="bg-[#C81E1E] px-1.5 py-0.5 font-mono text-[10px] text-white">
                              Flagged {activeCheckNearPlayhead.timestamp}
                            </span>
                          )}
                        </div>
                        <p>&ldquo;{selectedClip.transcriptSnippet}&rdquo;</p>
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-white/70">
                        <span>0:00</span>
                        <span className="text-white tabular-nums">
                          {formatSeconds(playheadSec)}
                        </span>
                        <span>{selectedClip.durationLabel}</span>
                      </div>

                      <input
                        type="range"
                        min={0}
                        max={selectedClip.durationSeconds}
                        value={playheadSec}
                        onChange={(e) => setPlayheadSec(Number(e.target.value))}
                        aria-label="Scrub video timeline"
                        className="h-1.5 w-full cursor-pointer accent-[#0055FF]"
                      />

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {selectedClip.qaResult.checks.map((chk) => (
                          <button
                            key={`${chk.timestamp}-${chk.title}`}
                            type="button"
                            onClick={() => setPlayheadSec(chk.seconds)}
                            className={`press-btn inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                              chk.status === "flag"
                                ? "border-[#C81E1E] bg-[#C81E1E] text-white"
                                : Math.abs(playheadSec - chk.seconds) <= 1
                                ? "border-[#0055FF] bg-[#0055FF] text-white"
                                : "border-white/25 bg-white/10 text-white/90 hover:bg-white/20"
                            }`}
                          >
                            <span>{chk.timestamp}</span>
                            {chk.status === "flag" ? (
                              <AlertIcon className="h-2.5 w-2.5" />
                            ) : (
                              <CheckIcon className="h-2.5 w-2.5" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Flat Creator Payout Impact Summary (zero nested box bloat) */}
                <div className="mt-4 border-t border-[#E6E5E0] pt-3">
                  <div className="text-[11px] font-semibold text-[#111110]">
                    Creator Payout Impact
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-y-1 text-[12px]">
                    <div className="text-[#5A5955]">
                      Base Pay:{" "}
                      <span className="font-mono font-semibold tabular-nums text-[#111110]">
                        {formatMoney(selectedClip.baseRateCents)}
                      </span>
                    </div>
                    <div className="text-[#5A5955]">
                      W-9:{" "}
                      <span className="font-medium text-[#0D7A4F]">{selectedClip.w9Label}</span>
                    </div>
                    <div className="col-span-2 text-[#5A5955]">
                      Streak:{" "}
                      <span className="font-mono font-medium tabular-nums text-[#111110]">
                        {selectedClip.streakText}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 3: Brief Compliance Checklist + 1-Click Discord Reply */}
              <div className="flex flex-col justify-between p-5 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] pb-3.5">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] text-[#5A5955]">
                        {selectedClip.briefRef}
                      </div>
                      <h2 className="mt-0.5 truncate text-[18px] font-semibold tracking-[-0.02em] text-[#111110]">
                        {selectedClip.clipTitle}
                      </h2>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums ${
                        selectedClip.qaResult.hasBlockingFlag &&
                        selectedClip.qaStatus !== "approved"
                          ? "border-[#FECACA] bg-[#FEF2F2] text-[#C81E1E]"
                          : "border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                      }`}
                    >
                      {selectedClip.qaResult.hasBlockingFlag &&
                      selectedClip.qaStatus !== "approved" ? (
                        <AlertIcon className="h-3 w-3" />
                      ) : (
                        <CheckIcon className="h-3 w-3" />
                      )}
                      <span>
                        {selectedClip.qaResult.passedCount}/{selectedClip.qaResult.totalChecks}{" "}
                        Checks Passed
                      </span>
                    </span>
                  </div>

                  {/* Timestamped Checks */}
                  <div className="mt-3 divide-y divide-[#E6E5E0] border border-[#E6E5E0]">
                    {selectedClip.qaResult.checks.map((chk) => {
                      const isFlag = chk.status === "flag";
                      const isCurrent = Math.abs(playheadSec - chk.seconds) <= 1;
                      return (
                        <button
                          key={`${selectedClip.id}-${chk.timestamp}-${chk.title}`}
                          type="button"
                          onClick={() => setPlayheadSec(chk.seconds)}
                          className={`flex w-full items-start gap-3 p-3 text-left transition-colors ${
                            isFlag
                              ? "bg-[#FEF2F2]/75 hover:bg-[#FEF2F2]"
                              : isCurrent
                              ? "bg-[#F7F7F4]"
                              : "bg-white hover:bg-[#F7F7F4]/70"
                          }`}
                        >
                          <span
                            className={`mt-0.5 shrink-0 border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                              isFlag
                                ? "border-[#C81E1E] bg-[#C81E1E] text-white"
                                : "border-[#E6E5E0] bg-[#F7F7F4] text-[#111110]"
                            }`}
                          >
                            {chk.timestamp}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[#111110]">
                                {chk.title}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                                  isFlag ? "text-[#C81E1E]" : "text-[#0D7A4F]"
                                }`}
                              >
                                {isFlag ? (
                                  <>
                                    <AlertIcon className="h-3 w-3" />
                                    <span>Flag</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckIcon className="h-3 w-3" />
                                    <span>Pass</span>
                                  </>
                                )}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12px] leading-[1.45] text-[#5A5955]">
                              {chk.detail}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Human-Editable Discord Revision Message */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="discord-qa-draft"
                        className="text-[12px] font-semibold text-[#111110]"
                      >
                        Discord Reply (#submissions)
                      </label>
                      <span className="text-[11px] text-[#5A5955]">
                        Human sends · zero auto-reject
                      </span>
                    </div>
                    <textarea
                      id="discord-qa-draft"
                      name="discordQaDraft"
                      autoComplete="off"
                      rows={4}
                      value={discordDrafts[selectedClip.id] ?? ""}
                      onChange={(e) =>
                        setDiscordDrafts((prev) => ({
                          ...prev,
                          [selectedClip.id]: e.target.value,
                        }))
                      }
                      className="w-full border border-[#E6E5E0] bg-[#F7F7F4] p-3 text-[13px] leading-[1.5] text-[#111110] focus:border-[#0055FF] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 border-t border-[#E6E5E0] pt-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={dispatchingQa}
                      onClick={() => handleQaAction("request_fix")}
                      className="press-btn inline-flex items-center gap-1.5 bg-[#0055FF] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0044CC] disabled:opacity-50"
                    >
                      <span>{dispatchingQa ? "Sending…" : "Send Fix to Discord"}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={dispatchingQa}
                      onClick={() => handleQaAction("approve")}
                      className="press-btn border border-[#111110] bg-white px-4 py-2 text-[13px] font-medium text-[#111110] hover:bg-[#111110] hover:text-white disabled:opacity-50"
                    >
                      Approve Clip &amp; Unlock Pay
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToPortal(selectedClip.creatorId)}
                      className="ml-auto inline-flex items-center gap-1 text-[12px] font-medium text-[#0055FF] hover:underline"
                    >
                      <span>Open {selectedClip.creatorHandle} Portal</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div aria-live="polite">
                    {discordLog[selectedClip.id] && (
                      <div className="mt-3 flex items-center justify-between border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-[12px] text-[#0D7A4F]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <CheckIcon className="h-3.5 w-3.5" />
                          <span>
                            {discordLog[selectedClip.id].action === "approve"
                              ? "Clip approved and synced to Week 49 payout ledger."
                              : "Timestamped fix sent to Discord #submissions."}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] uppercase">
                          {discordLog[selectedClip.id].mode}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* TAB 2: PAYOUT & FRAUD AUDIT                                  */}
        {/* ============================================================ */}
        {activeTab === "payouts" && (
          <section aria-label="Payout and Fraud Audit Ledger" className="space-y-5">
            {/* 5-Cell Architectural KPI Strip */}
            <div className="grid grid-cols-2 border border-[#E6E5E0] bg-white sm:grid-cols-5">
              <div className="border-b border-r border-[#E6E5E0] p-4 sm:border-b-0">
                <div className="text-[11px] font-medium text-[#5A5955]">Week 49 Gross Batch</div>
                <div className="mt-1.5 font-mono text-[22px] font-semibold tabular-nums tracking-[-0.02em] text-[#111110]">
                  {formatMoney(audit.totalBatchCents)}
                </div>
                <div className="mt-1 text-[11px] text-[#5A5955]">
                  {audit.creatorCount} creators · {audit.approvedVideoCount} clips
                </div>
              </div>

              <div className="border-b border-[#E6E5E0] p-4 sm:border-b-0 sm:border-r">
                <div className="text-[11px] font-medium text-[#5A5955]">Verified Ready (Wise)</div>
                <div className="mt-1.5 font-mono text-[22px] font-semibold tabular-nums tracking-[-0.02em] text-[#0D7A4F]">
                  {formatMoney(audit.verifiedReadyCents)}
                </div>
                <div className="mt-1 text-[11px] text-[#5A5955]">
                  {audit.creatorCount - audit.exceptions.length} creators cleared
                </div>
              </div>

              <div className="border-b border-r border-[#E6E5E0] p-4 sm:border-b-0">
                <div className="text-[11px] font-medium text-[#5A5955]">Bot Fraud Held</div>
                <div className="mt-1.5 font-mono text-[22px] font-semibold tabular-nums tracking-[-0.02em] text-[#C81E1E]">
                  {formatMoney(audit.fraudHeldCents)}
                </div>
                <div className="mt-1 text-[11px] text-[#5A5955]">Under 0.50% engagement</div>
              </div>

              <div className="border-b border-[#E6E5E0] p-4 sm:border-b-0 sm:border-r">
                <div className="text-[11px] font-medium text-[#5A5955]">Missing W-9 Held</div>
                <div className="mt-1.5 font-mono text-[22px] font-semibold tabular-nums tracking-[-0.02em] text-[#B45309]">
                  {formatMoney(audit.taxHeldCents)}
                </div>
                <div className="mt-1 text-[11px] text-[#5A5955]">
                  {audit.taxHeldCents > 0 ? "1 creator blocked" : "All W-9s verified"}
                </div>
              </div>

              <div className="col-span-2 bg-[#F7F7F4] p-4 sm:col-span-1">
                <div className="text-[11px] font-medium text-[#5A5955]">Avg Client eCPM</div>
                <div className="mt-1.5 font-mono text-[22px] font-semibold tabular-nums tracking-[-0.02em] text-[#111110]">
                  {formatMoney(audit.avgClientEcpmCents)}
                </div>
                <div className="mt-1 text-[11px] text-[#5A5955]">
                  {formatCompactViews(audit.totalVerifiedViews)} verified views
                </div>
              </div>
            </div>

            {/* Batch Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E6E5E0] bg-[#F7F7F4] px-4 py-3">
              <div>
                <div className="text-[13px] font-semibold text-[#111110]">
                  {audit.periodLabel}
                </div>
                <div className="text-[12px] text-[#5A5955]">
                  Integer-cent ledger with SHA-256 idempotency. Bot anomalies and missing W-9s
                  pause automatically before disbursement.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={auditingBatch}
                  onClick={() => refreshAudit({})}
                  className="press-btn border border-[#111110] bg-white px-3.5 py-2 text-[13px] font-medium text-[#111110] hover:bg-[#111110] hover:text-white disabled:opacity-50"
                >
                  {auditingBatch ? "Running Audit…" : "Re-Run Weekly Audit"}
                </button>
                <button
                  type="button"
                  disabled={auditingBatch}
                  onClick={() => refreshAudit({ approveBatchForWise: true })}
                  className="press-btn inline-flex items-center gap-1.5 bg-[#0055FF] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0044CC] disabled:opacity-50"
                >
                  <span>
                    Approve Verified Batch ({formatMoney(audit.verifiedReadyCents)} to Wise)
                  </span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Approved Disbursement Receipt */}
            <div aria-live="polite">
              {disbursement && (
                <div className="border border-[#A7F3D0] bg-[#ECFDF5] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-[#0D7A4F] px-2 py-0.5 text-[11px] font-semibold text-white">
                        <CheckIcon className="h-3 w-3" />
                        <span>Batch Queued · Arriving Friday</span>
                      </span>
                      <span className="text-[14px] font-semibold text-[#111110]">
                        {formatMoney(disbursement.totalRosterVerifiedCents)} locked for{" "}
                        {disbursement.rail}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] uppercase text-[#0D7A4F]">
                      {disbursement.mode} mode · zero held dollars released
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12px] text-[#0D7A4F]">
                    Idempotent transfer lines generated for verified creators (
                    {disbursement.skippedHeldCreators.length > 0
                      ? `skipped for missing W-9: ${disbursement.skippedHeldCreators.join(", ")}; `
                      : "all W-9s cleared; "}
                    {formatMoney(audit.fraudHeldCents)} bot bonus withheld on @maya.creates). Open
                    Creator Portal to see the Friday payout confirmation.
                  </p>
                </div>
              )}
            </div>

            {/* Exception Triage Cards */}
            {audit.exceptions.length > 0 && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {audit.exceptions.map((ex) => {
                  const isFraud = ex.code === "HOLD_FOR_AUDIT";
                  return (
                    <div
                      key={`${ex.creatorId}-${ex.code}`}
                      className={`border p-4 ${
                        isFraud
                          ? "border-[#FECACA] bg-[#FEF2F2]"
                          : "border-[#FDE68A] bg-[#FFFBEB]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-white ${
                            isFraud ? "bg-[#C81E1E]" : "bg-[#B45309]"
                          }`}
                        >
                          <AlertIcon className="h-3 w-3" />
                          <span>{ex.code}</span>
                        </span>
                        <span
                          className={`font-mono text-[15px] font-semibold tabular-nums ${
                            isFraud ? "text-[#C81E1E]" : "text-[#B45309]"
                          }`}
                        >
                          {formatMoney(ex.heldCents)} held
                        </span>
                      </div>
                      <h3 className="mt-2 text-[14px] font-semibold text-[#111110]">
                        {ex.headline}
                      </h3>
                      <p
                        className={`mt-1 text-[12px] leading-[1.5] ${
                          isFraud ? "text-[#7F1D1D]" : "text-[#78350F]"
                        }`}
                      >
                        {ex.detail}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => jumpToPortal(ex.creatorId)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#111110] underline"
                        >
                          <span>Inspect in Creator Portal</span>
                          <ArrowRightIcon className="h-3.5 w-3.5" />
                        </button>
                        {!isFraud && !devonW9Submitted && (
                          <button
                            type="button"
                            disabled={auditingBatch}
                            onClick={() => refreshAudit({ devonW9Submitted: true })}
                            className="press-btn border border-[#B45309] bg-white px-2.5 py-1 text-[12px] font-medium text-[#B45309] hover:bg-[#B45309] hover:text-white"
                          >
                            Simulate Devon Signs W-9 (Release $640)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Dense Fintech Ledger Table */}
            <div className="overflow-x-auto border border-[#E6E5E0] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] bg-[#F7F7F4] px-4 py-2.5">
                <span className="text-[12px] font-semibold text-[#111110]">
                  Audit Ledger · Highlighted Sample (6 of {audit.creatorCount} creators)
                </span>
                <span className="text-[12px] text-[#5A5955]">
                  Expand any creator for video-by-video lines and SHA-256 keys
                </span>
              </div>

              <table className="w-full min-w-[880px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E6E5E0] text-[11px] font-medium text-[#5A5955]">
                    <th className="px-4 py-2.5 font-medium">Creator</th>
                    <th className="px-3 py-2.5 text-right font-medium">Clips</th>
                    <th className="px-3 py-2.5 text-right font-medium">Verified Views</th>
                    <th className="px-3 py-2.5 text-right font-medium">Eng. Rate</th>
                    <th className="px-3 py-2.5 text-right font-medium">Base</th>
                    <th className="px-3 py-2.5 text-right font-medium">Bonuses</th>
                    <th className="px-3 py-2.5 text-right font-medium">Held</th>
                    <th className="px-3 py-2.5 text-right font-medium">Ready to Pay</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">Portal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E5E0]">
                  {audit.creators.map((c) => {
                    const isExpanded = expandedCreatorId === c.creatorId;
                    const heldTotal = c.fraudHeldCents + c.taxHeldCents;
                    const statusStyle =
                      c.status === "READY"
                        ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                        : c.status === "HOLD_FOR_AUDIT"
                        ? "border-[#FECACA] bg-[#FEF2F2] text-[#C81E1E]"
                        : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";

                    return (
                      <React.Fragment key={c.creatorId}>
                        <tr
                          className={`transition-colors ${
                            isExpanded ? "bg-[#F7F7F4]" : "hover:bg-[#F7F7F4]/60"
                          }`}
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedCreatorId(isExpanded ? null : c.creatorId)
                              }
                              className="flex items-start gap-2 text-left"
                            >
                              <ChevronDownIcon
                                rotated={isExpanded}
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5A5955]"
                              />
                              <div>
                                <div
                                  className="font-mono text-[12px] font-semibold text-[#111110]"
                                  translate="no"
                                >
                                  {c.handle}
                                </div>
                                <div className="text-[11px] text-[#5A5955]">
                                  {c.displayName} · {c.payoutRail.toUpperCase()} ····{" "}
                                  {c.payoutLast4}
                                </div>
                              </div>
                            </button>
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums">
                            {c.approvedVideoCount}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums">
                            {c.verifiedViews.toLocaleString("en-US")}
                          </td>
                          <td
                            className={`px-3 py-3 text-right font-mono tabular-nums ${
                              c.avgEngagementRate < 0.005 ? "font-semibold text-[#C81E1E]" : ""
                            }`}
                          >
                            {(c.avgEngagementRate * 100).toFixed(2)}%
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums">
                            {formatMoney(c.baseCents)}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums">
                            {formatMoney(c.bonusCents)}
                          </td>
                          <td
                            className={`px-3 py-3 text-right font-mono tabular-nums ${
                              heldTotal > 0 ? "font-semibold text-[#C81E1E]" : "text-[#5A5955]"
                            }`}
                          >
                            {heldTotal > 0 ? `-${formatMoney(heldTotal)}` : "$0.00"}
                          </td>
                          <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#111110]">
                            {formatMoney(c.readyToPayCents)}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-block border px-2 py-0.5 font-mono text-[10px] font-semibold ${statusStyle}`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => jumpToPortal(c.creatorId)}
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0055FF] hover:underline"
                            >
                              <span>View</span>
                              <ArrowRightIcon className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-[#F7F7F4]/80">
                            <td colSpan={10} className="px-4 py-3">
                              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5A5955]">
                                <span>
                                  Batch Idempotency Key:{" "}
                                  <code
                                    className="font-mono text-[11px] font-semibold text-[#111110]"
                                    translate="no"
                                  >
                                    {c.idempotencyKey}
                                  </code>
                                </span>
                                <span className="font-mono text-[11px] tabular-nums">
                                  Streak: {c.streakDays}/{c.streakTarget} days{" "}
                                  {c.streakUnlocked ? "(+$300.00 unlocked)" : "(in progress)"}
                                </span>
                              </div>
                              <div className="divide-y divide-[#E6E5E0] border border-[#E6E5E0] bg-white">
                                {c.videos.map((v) => (
                                  <div
                                    key={v.videoId}
                                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12px]"
                                  >
                                    <div>
                                      <span className="font-medium text-[#111110]">
                                        {v.clipTitle}
                                      </span>
                                      <span className="ml-2 text-[11px] text-[#5A5955]">
                                        <span className="font-mono tabular-nums">
                                          {v.views.toLocaleString("en-US")}
                                        </span>{" "}
                                        views · {v.milestoneReason}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-3 font-mono tabular-nums">
                                      <span className="text-[10px] text-[#5A5955]" translate="no">
                                        {v.idempotencyKey.slice(0, 10)}
                                      </span>
                                      {v.heldCents > 0 && (
                                        <span className="font-semibold text-[#C81E1E]">
                                          Held {formatMoney(v.heldCents)}
                                        </span>
                                      )}
                                      <span className="font-semibold text-[#111110]">
                                        {formatMoney(v.totalPayableCents)}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* TAB 3: BRANDED CREATOR PORTAL                                */}
        {/* ============================================================ */}
        {activeTab === "portal" && portalCreator && (
          <section aria-label="Branded Creator Self-Serve Portal" className="space-y-5">
            <div className="border border-[#E6E5E0] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E5E0] bg-[#F7F7F4] px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-[12px] text-[#111110]">
                  <LockIcon className="h-3.5 w-3.5 text-[#0D7A4F]" />
                  <span translate="no">
                    creators.youragency.com/u/{portalCreator.handle.replace("@", "")}
                  </span>
                  <span className="hidden border border-[#E6E5E0] bg-white px-2 py-0.5 font-sans text-[11px] text-[#5A5955] sm:inline">
                    Magic-link · zero password
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] text-[#5A5955]">Preview as:</span>
                  {audit.creators.slice(0, 5).map((c) => (
                    <button
                      key={c.creatorId}
                      type="button"
                      onClick={() => setPortalCreatorId(c.creatorId)}
                      aria-pressed={portalCreator.creatorId === c.creatorId}
                      className={`press-btn border px-2 py-1 font-mono text-[11px] ${
                        portalCreator.creatorId === c.creatorId
                          ? "border-[#111110] bg-[#111110] text-white"
                          : "border-[#E6E5E0] bg-white text-[#5A5955] hover:text-[#111110]"
                      }`}
                    >
                      {c.handle}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 sm:p-7">
                {/* Payout Status Hero */}
                <div className="grid grid-cols-1 gap-6 border-b border-[#E6E5E0] pb-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-medium text-[#5A5955]">
                        {audit.periodLabel}
                      </span>
                      {portalCreator.status === "MISSING_W9" ? (
                        <span className="inline-flex items-center gap-1 border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                          <AlertIcon className="h-3 w-3" />
                          <span>Paused · W-9 Required</span>
                        </span>
                      ) : portalCreator.status === "HOLD_FOR_AUDIT" ? (
                        <span className="inline-flex items-center gap-1 border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#C81E1E]">
                          <AlertIcon className="h-3 w-3" />
                          <span>Base Ready · Bonus Under Review</span>
                        </span>
                      ) : disbursement ? (
                        <span className="inline-flex items-center gap-1 border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#0D7A4F]">
                          <CheckIcon className="h-3 w-3" />
                          <span>
                            Approved · Arriving Friday via {portalCreator.payoutRail.toUpperCase()}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#0055FF]">
                          <CheckIcon className="h-3 w-3" />
                          <span>Verified · Ready for Friday Batch</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                      <span className="font-mono text-[42px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-[#111110]">
                        {formatMoney(portalCreator.readyToPayCents)}
                      </span>
                      <span className="text-[13px] text-[#5A5955]">
                        to {portalCreator.payoutRail.toUpperCase()} ····{" "}
                        {portalCreator.payoutLast4}
                      </span>
                    </div>

                    <p className="mt-2.5 max-w-[60ch] text-[13px] leading-[1.55] text-[#5A5955]">
                      Hi {portalCreator.displayName.split(" ")[0]}, every approved clip, view
                      milestone, and streak bonus for this week is synced automatically. No need
                      to DM Discord for payout dates.
                    </p>
                  </div>

                  {/* Posting Streak Card */}
                  <div className="border border-[#E6E5E0] bg-[#F7F7F4] p-4 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-[#111110]">
                        Posting Streak Tracker
                      </span>
                      <span className="font-mono text-[12px] font-semibold tabular-nums text-[#0055FF]">
                        {portalCreator.streakDays} / {portalCreator.streakTarget} Days
                      </span>
                    </div>

                    <div
                      className="mt-3 grid grid-cols-21 gap-1"
                      role="progressbar"
                      aria-valuenow={portalCreator.streakDays}
                      aria-valuemin={0}
                      aria-valuemax={portalCreator.streakTarget}
                      aria-label="21-day posting streak progress"
                    >
                      {Array.from({ length: portalCreator.streakTarget }).map((_, i) => {
                        const filled = i < portalCreator.streakDays;
                        return (
                          <span
                            key={i}
                            className={`h-3 ${
                              filled
                                ? portalCreator.streakUnlocked
                                  ? "bg-[#0D7A4F]"
                                  : "bg-[#0055FF]"
                                : "bg-[#E6E5E0]"
                            }`}
                          />
                        );
                      })}
                    </div>

                    <div className="mt-2.5 text-[12px]">
                      {portalCreator.streakUnlocked ? (
                        <span className="font-medium text-[#0D7A4F]">
                          Streak unlocked. +$300.00 consistency bonus included in Friday payout.
                        </span>
                      ) : (
                        <span className="text-[#5A5955]">
                          <strong className="font-semibold text-[#111110]">
                            {portalCreator.streakTarget - portalCreator.streakDays} days left
                          </strong>{" "}
                          to unlock your{" "}
                          <strong className="font-mono text-[#111110]">$300.00</strong> consistency
                          bonus.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contextual Self-Serve Action Banner for Held Creators */}
                {portalCreator.status === "MISSING_W9" && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#FDE68A] bg-[#FFFBEB] p-4">
                    <div>
                      <div className="text-[12px] font-semibold text-[#B45309]">
                        Action Needed · Unlock {formatMoney(portalCreator.taxHeldCents)}
                      </div>
                      <p className="mt-1 text-[13px] text-[#78350F]">
                        You crossed the $600 US 1099 threshold. Sign your digital W-9 below and
                        your {formatMoney(portalCreator.taxHeldCents)} releases automatically into
                        Friday&apos;s Wise batch.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={auditingBatch}
                      onClick={() => refreshAudit({ devonW9Submitted: true })}
                      className="press-btn bg-[#111110] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0055FF]"
                    >
                      Sign &amp; Verify W-9 Now
                    </button>
                  </div>
                )}

                {portalCreator.status === "HOLD_FOR_AUDIT" && (
                  <div className="mt-5 border border-[#FECACA] bg-[#FEF2F2] p-4">
                    <div className="text-[12px] font-semibold text-[#C81E1E]">
                      Transparent Audit Notice · {formatMoney(portalCreator.fraudHeldCents)} Bonus
                      Paused
                    </div>
                    <p className="mt-1 text-[13px] text-[#7F1D1D]">
                      Your {formatMoney(portalCreator.readyToPayCents)} base pay is still queued
                      for Friday. The {formatMoney(portalCreator.fraudHeldCents)} milestone bonus
                      is paused for routine ops verification because the engagement ratio (0.04%)
                      fell below the 0.50% organic floor.
                    </p>
                  </div>
                )}

                {/* Video-by-Video Earnings Breakdown */}
                <div className="mt-6">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-[13px] font-semibold text-[#111110]">
                      Video-by-Video Earnings Breakdown
                    </h3>
                    <span className="text-[12px] text-[#5A5955]">
                      Synced from Shortimize + Discord QA
                    </span>
                  </div>

                  <div className="divide-y divide-[#E6E5E0] border border-[#E6E5E0]">
                    {portalCreator.videos.map((v) => (
                      <div
                        key={v.videoId}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14px] font-medium text-[#111110]">
                              {v.clipTitle}
                            </span>
                            {v.qaStatus !== "approved" && (
                              <span className="border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                                Fix Requested
                              </span>
                            )}
                            {v.fraudStatus === "hold_for_audit" && (
                              <span className="border border-[#FECACA] bg-[#FEF2F2] px-1.5 py-0.5 text-[11px] font-semibold text-[#C81E1E]">
                                Bonus Under Audit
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

                    {portalCreator.streakUnlocked && (
                      <div className="flex items-center justify-between bg-[#ECFDF5]/60 px-4 py-3">
                        <div>
                          <div className="text-[14px] font-medium text-[#0D7A4F]">
                            21-Day Posting Streak Bonus
                          </div>
                          <div className="text-[12px] text-[#0D7A4F]">
                            Completed {portalCreator.streakDays} / {portalCreator.streakTarget}{" "}
                            consecutive days
                          </div>
                        </div>
                        <div className="font-mono text-[15px] font-semibold tabular-nums text-[#0D7A4F]">
                          +{formatMoney(portalCreator.streakBonusCents)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Architectural Horizontal Spec Strip (replaces generic 3-card grid) */}
        <footer className="mt-8 border-t border-[#E6E5E0] pt-6">
          <div className="grid grid-cols-1 divide-y divide-[#E6E5E0] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="pb-4 md:pr-6 md:pb-0">
              <div className="text-[13px] font-semibold text-[#111110]">
                Plugs Into Discord &amp; Airtable
              </div>
              <p className="mt-1 text-[13px] leading-[1.55] text-[#5A5955]">
                Creators keep dropping clips in Discord #submissions. Briefs stay in Airtable or
                Notion with zero roster retraining.
              </p>
            </div>
            <div className="py-4 md:px-6 md:py-0">
              <div className="text-[13px] font-semibold text-[#111110]">
                Deterministic Postgres Ledger
              </div>
              <p className="mt-1 text-[13px] leading-[1.55] text-[#5A5955]">
                Integer-cent math with SHA-256 idempotency keys and row-level isolation. Retried
                webhooks never double-pay a creator.
              </p>
            </div>
            <div className="pt-4 md:pl-6 md:pt-0">
              <div className="text-[13px] font-semibold text-[#111110]">
                Clean Wise &amp; Dots Disbursement
              </div>
              <p className="mt-1 text-[13px] leading-[1.55] text-[#5A5955]">
                Bot-inflated view bonuses and missing W-9 payouts pause automatically before a
                single transfer leaves your account.
              </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Pilot Deployment Modal */}
      {showPilotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pilot-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPilotModal(false);
          }}
        >
          <div className="modal-enter w-full max-w-[520px] border border-[#111110] bg-white p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6E5E0] pb-4">
              <div>
                <h2
                  id="pilot-modal-title"
                  className="text-[20px] font-semibold tracking-[-0.02em] text-[#111110]"
                >
                  Deploy into your agency stack in 14 days
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPilotModal(false)}
                aria-label="Close dialog"
                className="press-btn border border-[#E6E5E0] px-2.5 py-1 font-mono text-[11px] text-[#5A5955] hover:text-[#111110]"
              >
                Esc
              </button>
            </div>

            <div className="mt-4 space-y-3 text-[13px] leading-[1.55] text-[#5A5955]">
              <p>
                Connects directly to your existing{" "}
                <strong className="text-[#111110]">Discord</strong>,{" "}
                <strong className="text-[#111110]">Airtable / Notion</strong>,{" "}
                <strong className="text-[#111110]">Shortimize</strong>, and{" "}
                <strong className="text-[#111110]">Wise / Dots</strong> accounts inside a
                dedicated Postgres workspace you own.
              </p>
              <ol className="list-inside list-decimal space-y-1.5 border border-[#E6E5E0] bg-[#F7F7F4] p-3 text-[12px] text-[#111110]">
                <li>Shadow-run on last week&apos;s real creator payout sheet</li>
                <li>Wire live Discord #submissions pre-QA and timestamped replies</li>
                <li>Launch creators.youragency.com magic-link portal for Friday payouts</li>
              </ol>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPilotModal(false)}
                className="press-btn border border-[#E6E5E0] px-4 py-2 text-[13px] font-medium text-[#111110] hover:bg-[#F7F7F4]"
              >
                Keep Exploring Demo
              </button>
              <a
                href="mailto:businessjaysingh@gmail.com?subject=Cadence%20Ops%20Pilot%20Walkthrough"
                className="press-btn inline-flex items-center gap-1.5 bg-[#0055FF] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0044CC]"
              >
                <span>Request Shadow-Run Walkthrough</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
