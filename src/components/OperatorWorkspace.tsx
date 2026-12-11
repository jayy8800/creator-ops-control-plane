"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  LockIcon,
  RefreshIcon,
} from "@/components/Icons";
import type {
  DemoSubmissionClip,
  IntegrationConnection,
  SampleWatchlistItem,
  SparkCodeRadarItem,
  WebhookDeliveryLogItem,
} from "@/lib/demo-data";
import type {
  AgencyPolicyRules,
  ClientMarginRow,
  WeeklyAuditSummary,
} from "@/lib/payout-engine";

type WorkspaceView = "qa" | "payouts" | "clients" | "connections";
type QaSubTab = "queue" | "spark" | "watchlist";

interface DisbursementReceipt {
  totalRosterVerifiedCents: number;
  skippedHeldCreators: string[];
  rail: string;
  mode: "live" | "sandbox";
  auditedAt: string;
}

interface OperatorWorkspaceProps {
  initialClips: DemoSubmissionClip[];
  initialAudit: WeeklyAuditSummary;
  initialMargins: ClientMarginRow[];
  initialSparkRadar: SparkCodeRadarItem[];
  initialWatchlist: SampleWatchlistItem[];
  initialConnections: IntegrationConnection[];
  initialWebhookLogs: WebhookDeliveryLogItem[];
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

export default function OperatorWorkspace({
  initialClips,
  initialAudit,
  initialMargins,
  initialSparkRadar,
  initialWatchlist,
  initialConnections,
  initialWebhookLogs,
}: OperatorWorkspaceProps) {
  const [view, setView] = useState<WorkspaceView>("qa");
  const [qaSubTab, setQaSubTab] = useState<QaSubTab>("queue");

  // QA State
  const [clips, setClips] = useState<DemoSubmissionClip[]>(initialClips);
  const [selectedClipId, setSelectedClipId] = useState<string>(initialClips[0]?.id ?? "");
  const [playheadSec, setPlayheadSec] = useState<number>(initialClips[0]?.flaggedSeconds ?? 14);
  const [discordDrafts, setDiscordDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of initialClips) {
      map[c.id] = c.isDuplicateHash
        ? `Hey ${c.creatorHandle}: quick heads up, this clip matches an earlier submission (${c.duplicateMatchRef}). Please upload a fresh take in #submissions so we can approve it for Friday's batch.`
        : c.qaResult.suggestedDiscordReply;
    }
    return map;
  });
  const [qaToast, setQaToast] = useState<string | null>(null);
  const [busyQa, setBusyQa] = useState(false);

  // Spark Radar & Watchlist State
  const [sparkItems, setSparkItems] = useState<SparkCodeRadarItem[]>(initialSparkRadar);
  const [watchlist, setWatchlist] = useState<SampleWatchlistItem[]>(initialWatchlist);

  // Payout & Rules State
  const [audit, setAudit] = useState<WeeklyAuditSummary>(initialAudit);
  const [margins, setMargins] = useState<ClientMarginRow[]>(initialMargins);
  const [rules, setRules] = useState<AgencyPolicyRules>(initialAudit.rulesApplied);
  const [sofiaApproved, setSofiaApproved] = useState(false);
  const [devonW9Done, setDevonW9Done] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [expandedPayeeId, setExpandedPayeeId] = useState<string | null>("cr-sofia");
  const [proofRequestedFor, setProofRequestedFor] = useState<Record<string, boolean>>({});
  const [showConfirmPayout, setShowConfirmPayout] = useState(false);
  const [disbursement, setDisbursement] = useState<DisbursementReceipt | null>(null);

  // Connections & Webhooks State
  const [connections, setConnections] = useState<IntegrationConnection[]>(initialConnections);
  const [webhookLogs, setWebhookLogs] = useState<WebhookDeliveryLogItem[]>(initialWebhookLogs);
  const [disconnectTarget, setDisconnectTarget] = useState<IntegrationConnection | null>(null);
  const [simulatingProvider, setSimulatingProvider] = useState<string | null>(null);
  const [rulesSavedNotice, setRulesSavedNotice] = useState<string | null>(null);

  const switchView = useCallback((next: WorkspaceView) => {
    setView(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("view", next);
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get("view");
    if (v === "qa" || v === "payouts" || v === "clients" || v === "connections") {
      setView(v);
    }
  }, []);

  const selectedClip = useMemo(
    () => clips.find((c) => c.id === selectedClipId) ?? clips[0],
    [clips, selectedClipId]
  );

  const activeCheckNearPlayhead = useMemo(() => {
    if (!selectedClip) return null;
    return (
      selectedClip.qaResult.checks.find((chk) => Math.abs(chk.seconds - playheadSec) <= 2) ??
      null
    );
  }, [selectedClip, playheadSec]);

  const pendingQaCount = useMemo(
    () => clips.filter((c) => c.qaStatus === "pending_qa").length,
    [clips]
  );
  const expiringSparkCount = useMemo(
    () => sparkItems.filter((s) => s.status === "expiring_soon").length,
    [sparkItems]
  );
  const failedWebhookCount = useMemo(
    () => webhookLogs.filter((w) => w.status === "failed").length,
    [webhookLogs]
  );

  const runAuditApi = useCallback(
    async (opts: {
      nextRules?: AgencyPolicyRules;
      approveSofiaDraft?: boolean;
      devonW9Submitted?: boolean;
      approveBatchForWise?: boolean;
    }) => {
      setAuditing(true);
      try {
        const appliedRules = opts.nextRules ?? rules;
        const nextSofia = opts.approveSofiaDraft ?? sofiaApproved;
        const nextDevon = opts.devonW9Submitted ?? devonW9Done;
        const res = await fetch("/api/payouts/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            periodLabel: audit.periodLabel,
            approveSofiaDraft: nextSofia,
            devonW9Submitted: nextDevon,
            approveBatchForWise: Boolean(opts.approveBatchForWise),
            rules: appliedRules,
          }),
        });
        const data = await res.json();
        if (res.ok && data.summary) {
          setAudit(data.summary);
          if (data.clientMargins) setMargins(data.clientMargins);
          setRules(appliedRules);
          setSofiaApproved(nextSofia);
          setDevonW9Done(nextDevon);
          if (data.disbursement) {
            setDisbursement({
              ...data.disbursement,
              auditedAt: data.auditedAt,
            });
          }
        }
      } finally {
        setAuditing(false);
      }
    },
    [audit.periodLabel, devonW9Done, rules, sofiaApproved]
  );

  const handleQaDecision = useCallback(
    async (action: "approve" | "request_fix" | "reject_duplicate") => {
      if (!selectedClip || busyQa) return;
      setBusyQa(true);
      try {
        const msg =
          action === "approve"
            ? `Approved ${selectedClip.clipTitle} (${selectedClip.socialHandle}). Unlocked for Week 49 Friday payout.`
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
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setClips((prev) =>
            prev.map((c) =>
              c.id === selectedClip.id
                ? {
                    ...c,
                    qaStatus:
                      action === "approve"
                        ? "approved"
                        : action === "reject_duplicate"
                        ? "rejected_duplicate"
                        : "revision_requested",
                  }
                : c
            )
          );
          const actionText =
            action === "approve"
              ? `Approved ${selectedClip.clipTitle} and synced to Airtable + Friday ledger (${data.mode}).`
              : action === "reject_duplicate"
              ? `Rejected duplicate hash on ${selectedClip.creatorHandle} and notified #submissions (${data.mode}).`
              : `Sent timestamped revision note to ${selectedClip.creatorHandle} in #submissions (${data.mode}).`;
          setQaToast(actionText);

          if (action === "approve" && selectedClip.id === "clip-sofia-hook-b") {
            await runAuditApi({ approveSofiaDraft: true });
          }
        }
      } finally {
        setBusyQa(false);
      }
    },
    [busyQa, discordDrafts, runAuditApi, selectedClip]
  );

  // Keyboard-first Daily QA hotkeys ([A], [R], [X]) + Escape modal dismiss
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowConfirmPayout(false);
        setDisconnectTarget(null);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
      if (view !== "qa" || qaSubTab !== "queue") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === "a") handleQaDecision("approve");
      if (k === "r") handleQaDecision("request_fix");
      if (k === "x") handleQaDecision("reject_duplicate");
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleQaDecision, qaSubTab, view]);

  async function handleSparkRenewal(item: SparkCodeRadarItem) {
    const res = await fetch("/api/qa/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clipId: item.id,
        creatorHandle: item.creatorHandle,
        clipTitle: item.clipTitle,
        action: "spark_renewal_nudge",
        message: `Hey ${item.creatorHandle}: your Spark Ads code ${item.sparkCode} for ${item.clientName} expires in ${item.daysRemaining} days (${item.expiresDateLabel}). Please extend authorization by 60 days in TikTok so active paid spend stays live.`,
      }),
    });
    if (res.ok) {
      setSparkItems((prev) =>
        prev.map((s) => (s.id === item.id ? { ...s, status: "renewal_requested" } : s))
      );
      setQaToast(`Spark Ads renewal reminder sent to ${item.creatorHandle} in Discord.`);
    }
  }

  async function handleWatchlistNudge(item: SampleWatchlistItem) {
    const res = await fetch("/api/qa/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clipId: item.id,
        creatorHandle: item.creatorHandle,
        clipTitle: item.clientName,
        action: "sample_nudge",
        message: `Hey ${item.creatorHandle}: quick check-in on ${item.clientName} (${item.detail}). Drop your draft in #submissions whenever ready!`,
      }),
    });
    if (res.ok) {
      setWatchlist((prev) => prev.map((w) => (w.id === item.id ? { ...w, nudged: true } : w)));
      setQaToast(`Discord check-in sent to ${item.creatorHandle}.`);
    }
  }

  async function handleRequestAnalyticsProof(
    creatorId: string,
    handle: string,
    headline: string,
    prompt: string
  ) {
    const res = await fetch("/api/qa/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clipId: creatorId,
        creatorHandle: handle,
        clipTitle: headline,
        action: "request_analytics_proof",
        message: prompt,
      }),
    });
    if (res.ok) {
      setProofRequestedFor((prev) => ({ ...prev, [creatorId]: true }));
    }
  }

  async function handleSimulateOrReplayWebhook(
    provider: IntegrationConnection["provider"],
    action: "simulate" | "replay",
    originalId?: string
  ) {
    setSimulatingProvider(`${provider}-${action}-${originalId ?? "new"}`);
    try {
      const res = await fetch("/api/webhooks/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, action, originalId }),
      });
      const data = await res.json();
      if (res.ok && data.delivery) {
        setWebhookLogs((prev) => {
          const updated =
            action === "replay" && originalId
              ? prev.map((w) =>
                  w.id === originalId
                    ? { ...w, status: "replayed" as const, httpStatus: 200, nextRetryLabel: undefined }
                    : w
                )
              : prev;
          return [data.delivery, ...updated];
        });
        setConnections((prev) =>
          prev.map((c) => (c.provider === provider ? { ...c, lastEventLabel: "Just now" } : c))
        );
      }
    } finally {
      setSimulatingProvider(null);
    }
  }

  function confirmDisconnect() {
    if (!disconnectTarget) return;
    setConnections((prev) =>
      prev.map((c) =>
        c.id === disconnectTarget.id
          ? {
              ...c,
              status: c.status === "disconnected" ? "connected" : "disconnected",
              lastEventLabel: c.status === "disconnected" ? "Reconnected" : "Paused by admin",
            }
          : c
      )
    );
    setDisconnectTarget(null);
  }

  const totalBurnersSummary = useMemo(() => {
    return margins.reduce(
      (acc, m) => ({
        active: acc.active + m.activeBurners,
        warming: acc.warming + m.warmingBurners,
        shadowbanned: acc.shadowbanned + m.shadowbannedBurners,
      }),
      { active: 0, warming: 0, shadowbanned: 0 }
    );
  }, [margins]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF] text-[#111110] lg:flex-row">
      {/* Dimmed Linear-Style Persistent Left Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#E6E5E0] bg-[#F7F7F4] lg:w-[244px] lg:border-r lg:border-b-0">
        <div>
          {/* Workspace Identity */}
          <div className="flex items-center justify-between border-b border-[#E6E5E0] px-4 py-3.5">
            <Link href="/" className="flex items-center gap-2.5" translate="no">
              <span className="inline-block h-2.5 w-2.5 bg-[#0055FF]" aria-hidden="true" />
              <div>
                <div className="text-[13px] font-semibold leading-tight tracking-[-0.01em] text-[#111110]">
                  Apex UGC Studio
                </div>
                <div className="font-mono text-[10px] text-[#5A5955]">
                  {audit.creatorCount} payees · {audit.burnerAccountCount} accounts
                </div>
              </div>
            </Link>
            <span className="border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#0D7A4F]">
              RLS
            </span>
          </div>

          {/* Primary Ritual Navigation */}
          <nav className="flex flex-row gap-1 overflow-x-auto p-2 lg:flex-col" aria-label="Workspace navigation">
            <button
              type="button"
              onClick={() => switchView("qa")}
              aria-current={view === "qa" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-medium ${
                view === "qa"
                  ? "bg-white text-[#111110] ring-1 ring-[#E6E5E0]"
                  : "text-[#5A5955] hover:bg-white/60 hover:text-[#111110]"
              }`}
            >
              <span>Daily QA &amp; Radar</span>
              <span className="font-mono text-[11px] tabular-nums text-[#C81E1E]">
                {pendingQaCount + expiringSparkCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchView("payouts")}
              aria-current={view === "payouts" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-medium ${
                view === "payouts"
                  ? "bg-white text-[#111110] ring-1 ring-[#E6E5E0]"
                  : "text-[#5A5955] hover:bg-white/60 hover:text-[#111110]"
              }`}
            >
              <span>Friday Payout Close</span>
              {audit.exceptions.length > 0 && (
                <span className="bg-[#FFFBEB] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#B45309]">
                  {audit.exceptions.length} held
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchView("clients")}
              aria-current={view === "clients" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-medium ${
                view === "clients"
                  ? "bg-white text-[#111110] ring-1 ring-[#E6E5E0]"
                  : "text-[#5A5955] hover:bg-white/60 hover:text-[#111110]"
              }`}
            >
              <span>Client Margin &amp; Fleet</span>
              <span className="font-mono text-[11px] tabular-nums text-[#5A5955]">
                {margins.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchView("connections")}
              aria-current={view === "connections" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-medium ${
                view === "connections"
                  ? "bg-white text-[#111110] ring-1 ring-[#E6E5E0]"
                  : "text-[#5A5955] hover:bg-white/60 hover:text-[#111110]"
              }`}
            >
              <span>Connections &amp; Hooks</span>
              {failedWebhookCount > 0 ? (
                <span className="bg-[#FEF2F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C81E1E]">
                  {failedWebhookCount} err
                </span>
              ) : (
                <span className="font-mono text-[10px] text-[#0D7A4F]">OK</span>
              )}
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Links */}
        <div className="hidden border-t border-[#E6E5E0] p-3 text-[12px] lg:block">
          <Link
            href="/portal"
            className="flex items-center justify-between border border-[#E6E5E0] bg-white px-3 py-2 font-medium text-[#111110] hover:border-[#111110]"
          >
            <span>Creator Portal View</span>
            <ArrowRightIcon className="h-3.5 w-3.5 text-[#0055FF]" />
          </Link>
          <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[#5A5955]">
            <Link href="/" className="hover:text-[#111110] hover:underline">
              Overview
            </Link>
            <span className="font-mono">Week 49 · 2026</span>
          </div>
        </div>
      </aside>

      {/* Main Work Canvas (Pure White, Zero Marketing Fluff) */}
      <main className="min-w-0 flex-1 bg-[#FFFFFF]">
        {/* Compact Workspace Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] px-5 py-3">
          <div>
            <h1 className="text-[16px] font-semibold tracking-[-0.02em] text-[#111110]">
              {view === "qa" && "Daily QA & Spark Code Radar"}
              {view === "payouts" && "Friday Payout Pre-Flight"}
              {view === "clients" && "Client Margin & Burner Fleet Health"}
              {view === "connections" && "Connections, Webhooks & Agency Rules"}
            </h1>
            <p className="text-[12px] text-[#5A5955]">
              {view === "qa" &&
                "Keyboard triage: press [A] Approve, [R] Send Fix to Discord, [X] Reject Duplicate."}
              {view === "payouts" &&
                `${audit.periodLabel} · Burner accounts collapsed into legal payees · 2026 OBBBA tax rules active.`}
              {view === "clients" &&
                "Monday review: live retainer vs committed creator pay, true eCPM, and device account health."}
              {view === "connections" &&
                "Admin-controlled integrations, live event delivery log with replay, and real-time payout rules."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[11px] text-[#5A5955] sm:inline">
              Attribution lock: {rules.attributionWindowDays}d · Federal 1099:{" "}
              {formatMoney(rules.federal1099ThresholdCents)}
            </span>
            <Link
              href="/portal"
              className="border border-[#E6E5E0] px-2.5 py-1 text-[12px] font-medium text-[#111110] hover:bg-[#F7F7F4] lg:hidden"
            >
              Creator Portal
            </Link>
          </div>
        </div>

        <div className="p-5">
          {/* ============================================================ */}
          {/* VIEW 1: DAILY QA & SPARK RADAR                               */}
          {/* ============================================================ */}
          {view === "qa" && (
            <div className="space-y-4">
              {/* Sub-tab Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] pb-3">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setQaSubTab("queue")}
                    className={`press-btn border px-3 py-1.5 text-[12px] font-medium ${
                      qaSubTab === "queue"
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E6E5E0] bg-white text-[#5A5955] hover:text-[#111110]"
                    }`}
                  >
                    Submission Queue ({clips.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setQaSubTab("spark")}
                    className={`press-btn inline-flex items-center gap-1.5 border px-3 py-1.5 text-[12px] font-medium ${
                      qaSubTab === "spark"
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E6E5E0] bg-white text-[#5A5955] hover:text-[#111110]"
                    }`}
                  >
                    <span>Spark Expiry Radar</span>
                    {expiringSparkCount > 0 && (
                      <span className="bg-[#FEF2F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C81E1E]">
                        {expiringSparkCount} &lt;=7d
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQaSubTab("watchlist")}
                    className={`press-btn border px-3 py-1.5 text-[12px] font-medium ${
                      qaSubTab === "watchlist"
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#E6E5E0] bg-white text-[#5A5955] hover:text-[#111110]"
                    }`}
                  >
                    Sample &amp; Streak Watchlist ({watchlist.length})
                  </button>
                </div>

                {qaToast && (
                  <div
                    aria-live="polite"
                    className="inline-flex items-center gap-1.5 border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[12px] text-[#0D7A4F]"
                  >
                    <CheckIcon className="h-3.5 w-3.5" />
                    <span>{qaToast}</span>
                  </div>
                )}
              </div>

              {/* Sub-tab A: Submission Queue */}
              {qaSubTab === "queue" && selectedClip && (
                <div className="grid grid-cols-1 border border-[#E6E5E0] bg-white xl:grid-cols-12">
                  {/* Queue List */}
                  <div className="border-b border-[#E6E5E0] bg-[#F7F7F4] xl:col-span-3 xl:border-r xl:border-b-0">
                    <div className="divide-y divide-[#E6E5E0]">
                      {clips.map((clip) => {
                        const isSelected = clip.id === selectedClip.id;
                        const badge =
                          clip.qaStatus === "approved"
                            ? { label: "Approved", cls: "bg-[#ECFDF5] text-[#0D7A4F] border-[#A7F3D0]" }
                            : clip.qaStatus === "rejected_duplicate"
                            ? { label: "Dup Rejected", cls: "bg-[#FEF2F2] text-[#C81E1E] border-[#FECACA]" }
                            : clip.qaStatus === "revision_requested"
                            ? { label: "Fix Sent", cls: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]" }
                            : clip.isDuplicateHash
                            ? { label: "Duplicate", cls: "bg-[#FEF2F2] text-[#C81E1E] border-[#FECACA]" }
                            : clip.qaResult.hasBlockingFlag
                            ? { label: "1 Flag", cls: "bg-[#FEF2F2] text-[#C81E1E] border-[#FECACA]" }
                            : { label: "4/4 Pass", cls: "bg-[#ECFDF5] text-[#0D7A4F] border-[#A7F3D0]" };

                        return (
                          <button
                            key={clip.id}
                            type="button"
                            onClick={() => {
                              setSelectedClipId(clip.id);
                              setPlayheadSec(clip.flaggedSeconds);
                            }}
                            className={`block w-full px-3.5 py-3 text-left transition-colors ${
                              isSelected ? "bg-white" : "hover:bg-white/70"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#111110]">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isSelected ? "bg-[#0055FF]" : "bg-transparent"
                                  }`}
                                />
                                <span>{clip.creatorHandle}</span>
                              </span>
                              <span className={`border px-1.5 py-0.5 text-[10px] font-medium ${badge.cls}`}>
                                {badge.label}
                              </span>
                            </div>
                            <div className="mt-1 truncate pl-3 text-[13px] font-medium text-[#111110]">
                              {clip.clipTitle}
                            </div>
                            <div className="mt-0.5 flex items-center justify-between pl-3 font-mono text-[10px] text-[#5A5955]">
                              <span>{clip.socialHandle}</span>
                              <span>{clip.durationLabel}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* R2 Archived 9:16 Clip Scrubber */}
                  <div className="flex flex-col justify-between border-b border-[#E6E5E0] p-4 xl:col-span-4 xl:border-r xl:border-b-0">
                    <div>
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#5A5955]" translate="no">
                          {selectedClip.r2ObjectKey}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#111110]">
                          {formatSeconds(playheadSec)} / {selectedClip.durationLabel}
                        </span>
                      </div>

                      <div className="mx-auto flex aspect-[9/12] max-w-[285px] flex-col justify-between border border-[#111110] bg-[#161614] p-4 text-white">
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="bg-white/10 px-2 py-0.5">
                            {selectedClip.clientName.toUpperCase()} · R2 ARCHIVED
                          </span>
                          <span className="text-white/75">SHA:{selectedClip.videoSha256.slice(0, 8)}</span>
                        </div>

                        <div className="my-auto space-y-2.5 py-3">
                          {selectedClip.isDuplicateHash && (
                            <div className="border border-[#C81E1E] bg-[#C81E1E]/30 p-2.5 text-[12px]">
                              <div className="font-mono text-[10px] font-semibold uppercase">
                                Cross-Account Duplicate Hash
                              </div>
                              <p className="mt-1 text-white/90">{selectedClip.duplicateMatchRef}</p>
                            </div>
                          )}

                          <div className="border border-white/15 bg-white/5 p-3">
                            <div className="font-mono text-[10px] text-white/65">
                              {selectedClip.socialHandle} · Frame {formatSeconds(playheadSec)}
                            </div>
                            <div className="mt-1 text-[13px] font-medium">
                              {activeCheckNearPlayhead
                                ? activeCheckNearPlayhead.title
                                : "Talking-head + product demo"}
                            </div>
                            <div className="mt-0.5 text-[12px] text-white/80">
                              {activeCheckNearPlayhead
                                ? activeCheckNearPlayhead.detail
                                : "Scrub timeline or click any timestamp check."}
                            </div>
                          </div>

                          <div
                            className={`border p-2.5 text-[12px] leading-[1.45] ${
                              activeCheckNearPlayhead?.status === "flag"
                                ? "border-[#C81E1E] bg-[#C81E1E]/25"
                                : "border-white/15 bg-black/50 text-white/90"
                            }`}
                          >
                            &ldquo;{selectedClip.transcriptSnippet}&rdquo;
                          </div>
                        </div>

                        <div>
                          <input
                            type="range"
                            min={0}
                            max={selectedClip.durationSeconds}
                            value={playheadSec}
                            onChange={(e) => setPlayheadSec(Number(e.target.value))}
                            aria-label="Scrub video timeline"
                            className="h-1.5 w-full cursor-pointer accent-[#0055FF]"
                          />
                          <div className="mt-2 flex flex-wrap gap-1">
                            {selectedClip.qaResult.checks.map((chk) => (
                              <button
                                key={`${chk.timestamp}-${chk.title}`}
                                type="button"
                                onClick={() => setPlayheadSec(chk.seconds)}
                                className={`press-btn inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono text-[10px] ${
                                  chk.status === "flag"
                                    ? "border-[#C81E1E] bg-[#C81E1E] text-white"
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

                    <div className="mt-3 flex items-center justify-between border-t border-[#E6E5E0] pt-2.5 text-[12px] text-[#5A5955]">
                      <span>
                        30d First-Pass Rate:{" "}
                        <strong className="font-mono text-[#111110]">
                          {selectedClip.firstPassApprovalRate}%
                        </strong>
                      </span>
                      <span>
                        Tax: <strong className="text-[#0D7A4F]">{selectedClip.w9Label}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Brief Checklist + Hotkey Actions */}
                  <div className="flex flex-col justify-between p-4 xl:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#E6E5E0] pb-3">
                        <div>
                          <div className="font-mono text-[11px] text-[#5A5955]">
                            {selectedClip.briefRef} · Burner {selectedClip.socialHandle}
                          </div>
                          <h2 className="text-[16px] font-semibold text-[#111110]">
                            {selectedClip.clipTitle}
                          </h2>
                        </div>
                        <span
                          className={`border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            selectedClip.isDuplicateHash || selectedClip.qaResult.hasBlockingFlag
                              ? "border-[#FECACA] bg-[#FEF2F2] text-[#C81E1E]"
                              : "border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                          }`}
                        >
                          {selectedClip.isDuplicateHash
                            ? "DUPLICATE HASH"
                            : `${selectedClip.qaResult.passedCount}/${selectedClip.qaResult.totalChecks} PASS`}
                        </span>
                      </div>

                      <div className="mt-3 divide-y divide-[#E6E5E0] border border-[#E6E5E0]">
                        {selectedClip.qaResult.checks.map((chk) => (
                          <button
                            key={`${selectedClip.id}-${chk.timestamp}-${chk.title}`}
                            type="button"
                            onClick={() => setPlayheadSec(chk.seconds)}
                            className={`flex w-full items-start gap-2.5 p-2.5 text-left ${
                              chk.status === "flag"
                                ? "bg-[#FEF2F2]/75"
                                : "bg-white hover:bg-[#F7F7F4]"
                            }`}
                          >
                            <span
                              className={`shrink-0 border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                chk.status === "flag"
                                  ? "border-[#C81E1E] bg-[#C81E1E] text-white"
                                  : "border-[#E6E5E0] bg-[#F7F7F4] text-[#111110]"
                              }`}
                            >
                              {chk.timestamp}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[12px] font-semibold text-[#111110]">
                                  {chk.title}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    chk.status === "flag" ? "text-[#C81E1E]" : "text-[#0D7A4F]"
                                  }`}
                                >
                                  {chk.status === "flag" ? "Flag" : "Pass"}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[12px] text-[#5A5955]">{chk.detail}</p>
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="mt-3">
                        <label
                          htmlFor="qa-discord-msg"
                          className="mb-1 block text-[12px] font-semibold text-[#111110]"
                        >
                          Discord Thread Reply (#submissions)
                        </label>
                        <textarea
                          id="qa-discord-msg"
                          rows={4}
                          value={discordDrafts[selectedClip.id] ?? ""}
                          onChange={(e) =>
                            setDiscordDrafts((prev) => ({
                              ...prev,
                              [selectedClip.id]: e.target.value,
                            }))
                          }
                          className="w-full border border-[#E6E5E0] bg-[#F7F7F4] p-2.5 text-[12px] leading-[1.5] text-[#111110] focus:border-[#0055FF] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6E5E0] pt-3">
                      <button
                        type="button"
                        disabled={busyQa}
                        onClick={() => handleQaDecision("approve")}
                        className="press-btn inline-flex items-center gap-1.5 bg-[#0D7A4F] px-3.5 py-2 text-[12px] font-medium text-white hover:bg-[#09613E]"
                      >
                        <kbd className="border border-white/30 px-1 font-mono text-[10px]">A</kbd>
                        <span>Approve &amp; Unlock</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyQa}
                        onClick={() => handleQaDecision("request_fix")}
                        className="press-btn inline-flex items-center gap-1.5 bg-[#0055FF] px-3.5 py-2 text-[12px] font-medium text-white hover:bg-[#0044CC]"
                      >
                        <kbd className="border border-white/30 px-1 font-mono text-[10px]">R</kbd>
                        <span>Send Fix to Discord</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyQa}
                        onClick={() => handleQaDecision("reject_duplicate")}
                        className="press-btn inline-flex items-center gap-1.5 border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#C81E1E] hover:bg-[#C81E1E] hover:text-white"
                      >
                        <kbd className="border border-current/30 px-1 font-mono text-[10px]">X</kbd>
                        <span>Reject Dup</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab B: Spark Code Expiry Radar */}
              {qaSubTab === "spark" && (
                <div className="border border-[#E6E5E0] bg-white">
                  <div className="flex items-center justify-between border-b border-[#E6E5E0] bg-[#F7F7F4] px-4 py-2.5 text-[12px]">
                    <span className="font-semibold text-[#111110]">
                      Active Paid TikTok Spark Ads Codes (Auto-warns at T-7d and T-3d)
                    </span>
                    <span className="text-[#5A5955]">Prevents silent Error 4025 ad shutdowns</span>
                  </div>
                  <div className="divide-y divide-[#E6E5E0]">
                    {sparkItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#111110]">
                              {item.clipTitle}
                            </span>
                            <span className="font-mono text-[11px] text-[#5A5955]">
                              {item.creatorHandle}
                            </span>
                            <span className="border border-[#E6E5E0] bg-[#F7F7F4] px-1.5 py-0.5 font-mono text-[10px] text-[#111110]">
                              {item.sparkCode}
                            </span>
                          </div>
                          <div className="mt-1 text-[12px] text-[#5A5955]">
                            {item.activeSpendLabel} · Expires {item.expiresDateLabel}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              item.status === "expiring_soon"
                                ? "border-[#FECACA] bg-[#FEF2F2] text-[#C81E1E]"
                                : item.status === "renewal_requested"
                                ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#0055FF]"
                                : "border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                            }`}
                          >
                            {item.status === "renewal_requested"
                              ? "Renewal Sent"
                              : `${item.daysRemaining}d left`}
                          </span>
                          {item.status === "expiring_soon" && (
                            <button
                              type="button"
                              onClick={() => handleSparkRenewal(item)}
                              className="press-btn bg-[#0055FF] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#0044CC]"
                            >
                              Request 60d Renewal in Discord
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-tab C: Sample & Streak Watchlist */}
              {qaSubTab === "watchlist" && (
                <div className="border border-[#E6E5E0] bg-white">
                  <div className="border-b border-[#E6E5E0] bg-[#F7F7F4] px-4 py-2.5 text-[12px] font-semibold text-[#111110]">
                    7 / 14 / 21-Day TikTok Shop Sample Follow-ups &amp; Daily Burner Streak Alerts
                  </div>
                  <div className="divide-y divide-[#E6E5E0]">
                    {watchlist.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[13px] font-semibold text-[#111110]">
                              {item.creatorHandle}
                            </span>
                            <span className="text-[12px] text-[#5A5955]">{item.clientName}</span>
                            <span className="border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#B45309]">
                              Day {item.daysElapsed}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#5A5955]">{item.detail}</p>
                        </div>

                        <button
                          type="button"
                          disabled={item.nudged}
                          onClick={() => handleWatchlistNudge(item)}
                          className={`press-btn px-3 py-1.5 text-[12px] font-medium ${
                            item.nudged
                              ? "border border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                              : "border border-[#111110] bg-white text-[#111110] hover:bg-[#111110] hover:text-white"
                          }`}
                        >
                          {item.nudged ? "Discord Nudge Sent ✓" : "Send 1-Click Discord Nudge"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 2: FRIDAY PAYOUT CLOSE                                  */}
          {/* ============================================================ */}
          {view === "payouts" && (
            <div className="space-y-5">
              {/* Top 4-Cell Bucket Summary + Cash Protected */}
              <div className="grid grid-cols-2 border border-[#E6E5E0] bg-white lg:grid-cols-4">
                <div className="border-b border-r border-[#E6E5E0] p-4 lg:border-b-0">
                  <div className="text-[11px] font-medium text-[#5A5955]">
                    Bucket 1 · Ready to Pay
                  </div>
                  <div className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-[#0D7A4F]">
                    {formatMoney(audit.verifiedReadyCents)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5A5955]">
                    {audit.creatorCount - audit.exceptions.length} legal payees cleared
                  </div>
                </div>

                <div className="border-b border-[#E6E5E0] p-4 lg:border-r lg:border-b-0">
                  <div className="text-[11px] font-medium text-[#5A5955]">
                    Bucket 2 · Hold for Audit
                  </div>
                  <div className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-[#C81E1E]">
                    {formatMoney(audit.fraudHeldCents)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5A5955]">
                    2+ signals required (zero false holds)
                  </div>
                </div>

                <div className="border-r border-[#E6E5E0] p-4">
                  <div className="text-[11px] font-medium text-[#5A5955]">
                    Bucket 3 · Compliance Blocked
                  </div>
                  <div className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-[#B45309]">
                    {formatMoney(audit.taxHeldCents)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5A5955]">
                    2026 Fed {formatMoney(rules.federal1099ThresholdCents)} / State{" "}
                    {formatMoney(rules.stateTaxThresholdCents)}
                  </div>
                </div>

                <div className="bg-[#F7F7F4] p-4">
                  <div className="text-[11px] font-medium text-[#5A5955]">
                    Cash Protected This Cycle
                  </div>
                  <div className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-[#111110]">
                    {formatMoney(audit.cashProtectedCents)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5A5955]">
                    Gross batch: {formatMoney(audit.totalBatchCents)}
                  </div>
                </div>
              </div>

              {/* Action Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E6E5E0] bg-[#F7F7F4] px-4 py-3">
                <div className="text-[12px] text-[#5A5955]">
                  <strong className="text-[#111110]">{audit.burnerAccountCount} burner accounts</strong>{" "}
                  rolled up into{" "}
                  <strong className="text-[#111110]">{audit.creatorCount} legal payees</strong>.
                  Zero cash moves until you confirm below.
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={auditing}
                    onClick={() => runAuditApi({})}
                    className="press-btn border border-[#111110] bg-white px-3 py-1.5 text-[12px] font-medium text-[#111110] hover:bg-[#111110] hover:text-white"
                  >
                    {auditing ? "Recalculating…" : "Re-Run Audit"}
                  </button>
                  <button
                    type="button"
                    disabled={auditing}
                    onClick={() => setShowConfirmPayout(true)}
                    className="press-btn inline-flex items-center gap-1.5 bg-[#0055FF] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#0044CC]"
                  >
                    <span>
                      Review &amp; Release Batch ({formatMoney(audit.verifiedReadyCents)})
                    </span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {disbursement && (
                <div
                  aria-live="polite"
                  className="border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-[12px] text-[#0D7A4F]"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckIcon className="h-4 w-4" />
                      <span>
                        Verified Batch Released: {formatMoney(disbursement.totalRosterVerifiedCents)}{" "}
                        queued via {disbursement.rail}
                      </span>
                    </span>
                    <span className="font-mono uppercase">{disbursement.mode}</span>
                  </div>
                  <p className="mt-1">
                    Every creator in Ready to Pay now sees &ldquo;Approved · Arriving Friday&rdquo;
                    on their magic-link portal. Quarantined dollars ({formatMoney(audit.cashProtectedCents)})
                    were hard-excluded.
                  </p>
                </div>
              )}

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
                            className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-semibold text-white ${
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
                        <ul className="mt-2 space-y-1 text-[12px]">
                          {ex.signals.map((sig) => (
                            <li
                              key={sig}
                              className={isFraud ? "text-[#7F1D1D]" : "text-[#78350F]"}
                            >
                              · {sig}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                          {isFraud && ex.analyticsProofPrompt && (
                            <button
                              type="button"
                              disabled={Boolean(proofRequestedFor[ex.creatorId])}
                              onClick={() =>
                                handleRequestAnalyticsProof(
                                  ex.creatorId,
                                  ex.handle,
                                  ex.headline,
                                  ex.analyticsProofPrompt!
                                )
                              }
                              className="press-btn bg-[#C81E1E] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#991B1B] disabled:opacity-60"
                            >
                              {proofRequestedFor[ex.creatorId]
                                ? "15s Analytics Request Sent in Discord ✓"
                                : "Request 15s Live Analytics Recording"}
                            </button>
                          )}
                          {!isFraud && !devonW9Done && (
                            <button
                              type="button"
                              disabled={auditing}
                              onClick={() => runAuditApi({ devonW9Submitted: true })}
                              className="press-btn border border-[#B45309] bg-white px-3 py-1.5 text-[12px] font-medium text-[#B45309] hover:bg-[#B45309] hover:text-white"
                            >
                              Simulate Devon Signs W-9 (Release $640)
                            </button>
                          )}
                          <Link
                            href={`/portal?creator=${ex.creatorId}`}
                            className="text-[12px] font-medium text-[#111110] underline"
                          >
                            Inspect Creator Portal
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Legal Payee Rollup Ledger Table */}
              <div className="overflow-x-auto border border-[#E6E5E0] bg-white">
                <table className="w-full min-w-[880px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E6E5E0] bg-[#F7F7F4] text-[11px] font-medium text-[#5A5955]">
                      <th className="px-4 py-2.5">Legal Payee &amp; Burner Fleet</th>
                      <th className="px-3 py-2.5">Tax Form</th>
                      <th className="px-3 py-2.5 text-right">Clips</th>
                      <th className="px-3 py-2.5 text-right">Verified Views</th>
                      <th className="px-3 py-2.5 text-right">Base + Bonus</th>
                      <th className="px-3 py-2.5 text-right">Held</th>
                      <th className="px-3 py-2.5 text-right">Ready to Pay</th>
                      <th className="px-4 py-2.5">Bucket</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E5E0]">
                    {audit.creators.map((c) => {
                      const isExpanded = expandedPayeeId === c.creatorId;
                      const held = c.fraudHeldCents + c.taxHeldCents;
                      const bucketCls =
                        c.bucket === "READY_TO_PAY"
                          ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                          : c.bucket === "HOLD_FOR_AUDIT"
                          ? "border-[#FECACA] bg-[#FEF2F2] text-[#C81E1E]"
                          : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";

                      return (
                        <React.Fragment key={c.creatorId}>
                          <tr className={isExpanded ? "bg-[#F7F7F4]" : "hover:bg-[#F7F7F4]/60"}>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() => setExpandedPayeeId(isExpanded ? null : c.creatorId)}
                                className="flex items-start gap-2 text-left"
                              >
                                <ChevronDownIcon
                                  rotated={isExpanded}
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5A5955]"
                                />
                                <div>
                                  <div className="font-medium text-[#111110]">
                                    {c.legalEntityName}
                                  </div>
                                  <div className="font-mono text-[11px] text-[#5A5955]">
                                    {c.socialAccounts.length} account
                                    {c.socialAccounts.length > 1 ? "s" : ""} ·{" "}
                                    {c.payoutRail.toUpperCase()} ···· {c.payoutLast4}
                                  </div>
                                </div>
                              </button>
                            </td>
                            <td className="px-3 py-3 font-mono text-[11px]">
                              {c.w9Status === "verified" ? (
                                <span className="text-[#0D7A4F] uppercase">
                                  {c.taxFormType} ✓
                                </span>
                              ) : (
                                <span className="font-semibold text-[#B45309]">MISSING</span>
                              )}
                            </td>
                            <td className="px-3 py-3 text-right font-mono tabular-nums">
                              {c.approvedVideoCount}
                            </td>
                            <td className="px-3 py-3 text-right font-mono tabular-nums">
                              {c.verifiedViews.toLocaleString("en-US")}
                            </td>
                            <td className="px-3 py-3 text-right font-mono tabular-nums">
                              {formatMoney(c.grossCalculatedCents)}
                            </td>
                            <td
                              className={`px-3 py-3 text-right font-mono tabular-nums ${
                                held > 0 ? "font-semibold text-[#C81E1E]" : "text-[#5A5955]"
                              }`}
                            >
                              {held > 0 ? `-${formatMoney(held)}` : "$0.00"}
                            </td>
                            <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums">
                              {formatMoney(c.readyToPayCents)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block border px-2 py-0.5 font-mono text-[10px] font-semibold ${bucketCls}`}
                              >
                                {c.bucket}
                              </span>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#F7F7F4]/80">
                              <td colSpan={8} className="px-4 py-3">
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5A5955]">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span>Burner fleet rolled up:</span>
                                    {c.socialAccounts.map((acc) => (
                                      <span
                                        key={acc.handle}
                                        className="border border-[#E6E5E0] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#111110]"
                                      >
                                        {acc.handle} ({acc.healthStatus})
                                      </span>
                                    ))}
                                  </div>
                                  <span className="font-mono">
                                    Batch key: <strong className="text-[#111110]">{c.idempotencyKey}</strong>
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
                                        <span className="ml-2 font-mono text-[11px] text-[#5A5955]">
                                          {v.socialHandle} · {v.views.toLocaleString("en-US")} views ·{" "}
                                          {v.lockStatus}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-3 font-mono tabular-nums">
                                        {v.heldCents > 0 && (
                                          <span className="font-semibold text-[#C81E1E]">
                                            Held {formatMoney(v.heldCents)}
                                          </span>
                                        )}
                                        <span className="font-semibold">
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
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 3: CLIENT MARGIN & BURNER FLEET HEALTH                  */}
          {/* ============================================================ */}
          {view === "clients" && (
            <div className="space-y-5">
              {/* Fleet Health Strip */}
              <div className="grid grid-cols-1 border border-[#E6E5E0] bg-white sm:grid-cols-3">
                <div className="border-b border-[#E6E5E0] p-4 sm:border-r sm:border-b-0">
                  <div className="text-[11px] font-medium text-[#5A5955]">Active Burner Accounts</div>
                  <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#0D7A4F]">
                    {totalBurnersSummary.active}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5A5955]">
                    Healthy rolling 5-video avg (&gt;1,000 views)
                  </div>
                </div>
                <div className="border-b border-[#E6E5E0] p-4 sm:border-r sm:border-b-0">
                  <div className="text-[11px] font-medium text-[#5A5955]">Warming Fleet</div>
                  <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#0055FF]">
                    {totalBurnersSummary.warming}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5A5955]">
                    New dedicated devices in 7-day warmup
                  </div>
                </div>
                <div className="bg-[#FEF2F2]/50 p-4">
                  <div className="text-[11px] font-medium text-[#7F1D1D]">
                    Shadowbanned (&lt;200 views avg)
                  </div>
                  <div className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-[#C81E1E]">
                    {totalBurnersSummary.shadowbanned}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#7F1D1D]">
                    Rotate off active retainers before SLA slips
                  </div>
                </div>
              </div>

              {/* Per-Client Live P&L Table */}
              <div className="overflow-x-auto border border-[#E6E5E0] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] bg-[#F7F7F4] px-4 py-2.5 text-[12px]">
                  <span className="font-semibold text-[#111110]">
                    Weekly Client Margin &amp; SLA Performance (Monday Review)
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[#5A5955]">
                    <input
                      type="checkbox"
                      checked={rules.excludeUnder1kViewsFromEcpm}
                      onChange={(e) =>
                        runAuditApi({
                          nextRules: {
                            ...rules,
                            excludeUnder1kViewsFromEcpm: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#0055FF]"
                    />
                    <span>Exclude &lt;1,000-view posts from SLA eCPM</span>
                  </label>
                </div>

                <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E6E5E0] text-[11px] font-medium text-[#5A5955]">
                      <th className="px-4 py-2.5">Client Account</th>
                      <th className="px-3 py-2.5 text-right">Monthly Retainer</th>
                      <th className="px-3 py-2.5 text-right">Weekly Creator Pay</th>
                      <th className="px-3 py-2.5 text-right">Gross Margin</th>
                      <th className="px-3 py-2.5 text-right">Verified Views</th>
                      <th className="px-3 py-2.5 text-right">True eCPM</th>
                      <th className="px-4 py-2.5 text-right">Fleet (Act / Warm / Ban)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E5E0]">
                    {margins.map((m) => (
                      <tr key={m.clientId} className="hover:bg-[#F7F7F4]/60">
                        <td className="px-4 py-3 font-semibold text-[#111110]">{m.clientName}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">
                          {formatMoney(m.monthlyRetainerCents)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">
                          {formatMoney(m.committedCreatorPayCents)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#0D7A4F]">
                          {m.grossMarginPct.toFixed(1)}%
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">
                          {formatCompactViews(m.verifiedViews)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">
                          {formatMoney(m.trueEcpmCents)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[12px] tabular-nums">
                          <span className="text-[#0D7A4F]">{m.activeBurners}</span> /{" "}
                          <span className="text-[#0055FF]">{m.warmingBurners}</span> /{" "}
                          <span className="text-[#C81E1E]">{m.shadowbannedBurners}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* VIEW 4: CONNECTIONS, WEBHOOKS & LIVE AGENCY RULES            */}
          {/* ============================================================ */}
          {view === "connections" && (
            <div className="space-y-6">
              {/* 4 Connected Stack Adapters (Mercury / Linear / Attio Pattern) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {connections.map((conn) => {
                  const isConnected = conn.status === "connected";
                  return (
                    <div key={conn.id} className="border border-[#E6E5E0] bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isConnected ? "bg-[#0D7A4F]" : "bg-[#C81E1E]"
                              }`}
                            />
                            <h2 className="text-[14px] font-semibold text-[#111110]">
                              {conn.name}
                            </h2>
                          </div>
                          <p className="mt-1 text-[12px] text-[#5A5955]">{conn.role}</p>
                        </div>

                        <span className="shrink-0 border border-[#E6E5E0] bg-[#F7F7F4] px-2 py-0.5 font-mono text-[10px] text-[#111110]">
                          {conn.permissionLevel}
                        </span>
                      </div>

                      <div className="mt-3 border-t border-[#E6E5E0] pt-2.5 text-[11px] text-[#5A5955]">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[#111110]">{conn.scopeLabel}</span>
                          <span>Last event: {conn.lastEventLabel}</span>
                        </div>
                        <div className="mt-1">{conn.healthNote}</div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={!isConnected || simulatingProvider !== null}
                          onClick={() => handleSimulateOrReplayWebhook(conn.provider, "simulate")}
                          className="press-btn inline-flex items-center gap-1.5 border border-[#111110] bg-white px-2.5 py-1 text-[12px] font-medium text-[#111110] hover:bg-[#111110] hover:text-white disabled:opacity-40"
                        >
                          <RefreshIcon className="h-3 w-3" />
                          <span>Send Test Event</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDisconnectTarget(conn)}
                          className="text-[12px] font-medium text-[#5A5955] hover:text-[#C81E1E] hover:underline"
                        >
                          {isConnected ? "Disconnect" : "Reconnect"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live Editable Agency Policy Rules */}
              <div className="border border-[#E6E5E0] bg-[#F7F7F4] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E5E0] pb-3">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111110]">
                      Deterministic Payout &amp; Compliance Rules
                    </h2>
                    <p className="text-[12px] text-[#5A5955]">
                      Change any threshold below and watch Friday Payout Close recalculate live.
                    </p>
                  </div>
                  {rulesSavedNotice && (
                    <span className="border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-[12px] text-[#0D7A4F]">
                      {rulesSavedNotice}
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="block border border-[#E6E5E0] bg-white p-3">
                    <span className="block text-[11px] font-medium text-[#5A5955]">
                      Payout #1 Tax Form Gate
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={rules.gateFirstPayoutOnTaxForm}
                        onChange={(e) =>
                          setRules((r) => ({ ...r, gateFirstPayoutOnTaxForm: e.target.checked }))
                        }
                        className="accent-[#0055FF]"
                      />
                      <span className="text-[13px] font-medium text-[#111110]">
                        {rules.gateFirstPayoutOnTaxForm ? "Required before $1" : "Threshold only"}
                      </span>
                    </div>
                  </label>

                  <label className="block border border-[#E6E5E0] bg-white p-3">
                    <span className="block text-[11px] font-medium text-[#5A5955]">
                      2026 Federal 1099-NEC Cap
                    </span>
                    <select
                      value={rules.federal1099ThresholdCents}
                      onChange={(e) =>
                        setRules((r) => ({
                          ...r,
                          federal1099ThresholdCents: Number(e.target.value),
                        }))
                      }
                      className="mt-1.5 w-full border border-[#E6E5E0] bg-white px-2 py-1 font-mono text-[13px] text-[#111110]"
                    >
                      <option value={200000}>$2,000 (2026 OBBBA)</option>
                      <option value={210000}>$2,100 (2027 Indexed)</option>
                      <option value={60000}>$600 (Legacy Strict)</option>
                    </select>
                  </label>

                  <label className="block border border-[#E6E5E0] bg-white p-3">
                    <span className="block text-[11px] font-medium text-[#5A5955]">
                      State Tax Reporting Cap
                    </span>
                    <select
                      value={rules.stateTaxThresholdCents}
                      onChange={(e) =>
                        setRules((r) => ({ ...r, stateTaxThresholdCents: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full border border-[#E6E5E0] bg-white px-2 py-1 font-mono text-[13px] text-[#111110]"
                    >
                      <option value={60000}>$600 (State Rules)</option>
                      <option value={200000}>$2,000 (Federal Only)</option>
                    </select>
                  </label>

                  <label className="block border border-[#E6E5E0] bg-white p-3">
                    <span className="block text-[11px] font-medium text-[#5A5955]">
                      View Attribution Lock Window
                    </span>
                    <select
                      value={rules.attributionWindowDays}
                      onChange={(e) =>
                        setRules((r) => ({
                          ...r,
                          attributionWindowDays: Number(e.target.value) as 7 | 14 | 30,
                        }))
                      }
                      className="mt-1.5 w-full border border-[#E6E5E0] bg-white px-2 py-1 font-mono text-[13px] text-[#111110]"
                    >
                      <option value={7}>7-Day Hard Lock</option>
                      <option value={14}>14-Day Hard Lock</option>
                      <option value={30}>30-Day High-Water Delta</option>
                    </select>
                  </label>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#5A5955]">
                    Inbound Endpoint: POST /api/webhooks/discord (HMAC verified · pgmq outbox)
                  </span>
                  <button
                    type="button"
                    disabled={auditing}
                    onClick={async () => {
                      await runAuditApi({ nextRules: rules });
                      setRulesSavedNotice("Rules applied and Friday ledger recalculated.");
                    }}
                    className="press-btn bg-[#0055FF] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#0044CC]"
                  >
                    {auditing ? "Recalculating…" : "Apply Rules & Recalculate Ledger"}
                  </button>
                </div>
              </div>

              {/* Stripe / Resend Style Event Delivery Log */}
              <div className="border border-[#E6E5E0] bg-white">
                <div className="flex items-center justify-between border-b border-[#E6E5E0] bg-[#F7F7F4] px-4 py-2.5 text-[12px]">
                  <span className="font-semibold text-[#111110]">
                    Event Delivery Log (15-Day Safe Replay · Idempotent)
                  </span>
                  <span className="font-mono text-[11px] text-[#5A5955]">
                    {webhookLogs.length} recent events
                  </span>
                </div>

                <div className="divide-y divide-[#E6E5E0]">
                  {webhookLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[12px]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                              log.status === "failed"
                                ? "border-[#FECACA] bg-[#FEF2F2] text-[#C81E1E]"
                                : log.status === "replayed"
                                ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#0055FF]"
                                : "border-[#A7F3D0] bg-[#ECFDF5] text-[#0D7A4F]"
                            }`}
                          >
                            HTTP {log.httpStatus} · {log.status.toUpperCase()}
                          </span>
                          <span className="font-mono font-semibold text-[#111110]">
                            {log.provider}.{log.eventType}
                          </span>
                          <span className="font-mono text-[10px] text-[#5A5955]">
                            key:{log.idempotencyKey}
                          </span>
                        </div>
                        <p className="mt-1 text-[#5A5955]">{log.summary}</p>
                        {log.nextRetryLabel && (
                          <div className="mt-0.5 font-mono text-[11px] text-[#C81E1E]">
                            {log.nextRetryLabel}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-[#5A5955] tabular-nums">
                          {log.latencyMs}ms · {log.timestampLabel}
                        </span>
                        <button
                          type="button"
                          disabled={simulatingProvider !== null}
                          onClick={() =>
                            handleSimulateOrReplayWebhook(log.provider, "replay", log.id)
                          }
                          className="press-btn border border-[#E6E5E0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#111110] hover:border-[#111110]"
                        >
                          Replay
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mercury-Style Deterministic Confirmation Modal Before Any Money Movement */}
      {showConfirmPayout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-payout-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowConfirmPayout(false);
          }}
        >
          <div className="modal-enter w-full max-w-[480px] border border-[#111110] bg-white p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#0055FF]">
              <LockIcon className="h-3.5 w-3.5" />
              <span>DETERMINISTIC MONEY-MOVEMENT CONFIRMATION</span>
            </div>
            <h2
              id="confirm-payout-title"
              className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-[#111110]"
            >
              Release {formatMoney(audit.verifiedReadyCents)} for Friday payout?
            </h2>
            <p className="mt-2 text-[13px] text-[#5A5955]">
              Review exact totals before queuing Dots Payouts + Wise Business draft batch:
            </p>

            <div className="mt-4 divide-y divide-[#E6E5E0] border border-[#E6E5E0] bg-[#F7F7F4] text-[13px]">
              <div className="flex justify-between px-3.5 py-2.5">
                <span className="text-[#5A5955]">Verified Ready Payees</span>
                <span className="font-mono font-semibold text-[#0D7A4F]">
                  {formatMoney(audit.verifiedReadyCents)}
                </span>
              </div>
              <div className="flex justify-between px-3.5 py-2.5">
                <span className="text-[#5A5955]">Excluded · Bot Fraud Audit</span>
                <span className="font-mono font-semibold text-[#C81E1E]">
                  {formatMoney(audit.fraudHeldCents)}
                </span>
              </div>
              <div className="flex justify-between px-3.5 py-2.5">
                <span className="text-[#5A5955]">Excluded · Missing W-9 / W-8BEN</span>
                <span className="font-mono font-semibold text-[#B45309]">
                  {formatMoney(audit.taxHeldCents)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmPayout(false)}
                className="press-btn border border-[#E6E5E0] px-4 py-2 text-[13px] font-medium text-[#111110] hover:bg-[#F7F7F4]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={auditing}
                onClick={async () => {
                  await runAuditApi({ approveBatchForWise: true });
                  setShowConfirmPayout(false);
                }}
                className="press-btn bg-[#0055FF] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0044CC]"
              >
                Confirm &amp; Release Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attio-Style Deliberate Disconnect Warning Modal */}
      {disconnectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDisconnectTarget(null);
          }}
        >
          <div className="modal-enter w-full max-w-[440px] border border-[#111110] bg-white p-6">
            <h2 className="text-[18px] font-semibold text-[#111110]">
              {disconnectTarget.status === "connected" ? "Disconnect" : "Reconnect"}{" "}
              {disconnectTarget.name}?
            </h2>
            <p className="mt-2 text-[13px] leading-[1.55] text-[#5A5955]">
              {disconnectTarget.status === "connected"
                ? disconnectTarget.disconnectWarning
                : "Resuming this integration restores live webhook delivery immediately."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisconnectTarget(null)}
                className="press-btn border border-[#E6E5E0] px-3.5 py-2 text-[13px] font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDisconnect}
                className={`press-btn px-3.5 py-2 text-[13px] font-medium text-white ${
                  disconnectTarget.status === "connected" ? "bg-[#C81E1E]" : "bg-[#0055FF]"
                }`}
              >
                {disconnectTarget.status === "connected" ? "Yes, Disconnect" : "Reconnect"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
