"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertIcon,
  ArrowRightIcon,
  ChartBarIcon,
  CheckIcon,
  ChevronDownIcon,
  LedgerIcon,
  LockIcon,
  PlayFrameIcon,
  PlugIcon,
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
import type { IntegrationEnvStatus } from "@/lib/supabase-admin";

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
  envStatus?: IntegrationEnvStatus;
  liveSubmissionCount?: number;
  liveDeliveryCount?: number;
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

function getInitials(label: string): string {
  const clean = label.replace(/^@/, "").replace(/[^a-zA-Z. ]/g, "");
  const parts = clean.split(/[.\s]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

export default function OperatorWorkspace({
  initialClips,
  initialAudit,
  initialMargins,
  initialSparkRadar,
  initialWatchlist,
  initialConnections,
  initialWebhookLogs,
  envStatus,
  liveSubmissionCount = 0,
  liveDeliveryCount = 0,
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

  // Spark Radar & Watchlist
  const [sparkItems, setSparkItems] = useState<SparkCodeRadarItem[]>(initialSparkRadar);
  const [watchlist, setWatchlist] = useState<SampleWatchlistItem[]>(initialWatchlist);

  // Payout & Rules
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

  // Connections & Webhooks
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
            socialHandle: selectedClip.socialHandle,
            clientName: selectedClip.clientName,
            briefRef: selectedClip.briefRef,
            videoUrl: selectedClip.videoUrl ?? selectedClip.r2ObjectKey,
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
                    airtableRecordId:
                      data.airtableDelivery?.externalRecordId ?? c.airtableRecordId,
                  }
                : c
            )
          );

          if (Array.isArray(data.newWebhookLogs) && data.newWebhookLogs.length > 0) {
            setWebhookLogs((prev) => [...data.newWebhookLogs, ...prev]);
            setConnections((prev) =>
              prev.map((conn) => {
                const match = (data.newWebhookLogs as WebhookDeliveryLogItem[]).find(
                  (w) => w.provider === conn.provider
                );
                return match ? { ...conn, lastEventLabel: match.timestampLabel } : conn;
              })
            );
          }

          const parts: string[] = [];
          if (data.dbUpdated) parts.push("Supabase saved");
          if (data.discordDelivery) {
            parts.push(
              `Discord ${data.discordDelivery.mode === "live" ? `HTTP ${data.discordDelivery.httpStatus}` : "sandbox"}`
            );
          }
          if (data.airtableDelivery) {
            parts.push(
              `Airtable ${data.airtableDelivery.mode === "live" ? `HTTP ${data.airtableDelivery.httpStatus}` : "sandbox"}`
            );
          }
          setQaToast(parts.join(" · ") || `Updated ${selectedClip.clipTitle}`);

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
      if (data.delivery) {
        setWebhookLogs((prev) => {
          const updated =
            action === "replay" && originalId && res.ok && data.ok
              ? prev.map((w) =>
                  w.id === originalId
                    ? { ...w, status: "replayed" as const, nextRetryLabel: undefined }
                    : w
                )
              : prev;
          return [data.delivery, ...updated];
        });
        setConnections((prev) =>
          prev.map((c) =>
            c.provider === provider
              ? { ...c, lastEventLabel: data.delivery.timestampLabel || "Just now" }
              : c
          )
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

  const clipHasIssue = Boolean(
    selectedClip && (selectedClip.isDuplicateHash || selectedClip.qaResult.hasBlockingFlag)
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] lg:flex-row">
      {/* Quiet Slate Sidebar (30% Secondary Surface) */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#E2E8F0] bg-[#F1F5F9] lg:w-[252px] lg:border-r lg:border-b-0">
        <div>
          {/* Workspace Header */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-4">
            <Link href="/" className="flex items-center gap-2.5" translate="no">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] font-mono text-[12px] font-bold tracking-tight text-white">
                CO
              </span>
              <div>
                <div className="text-[13px] font-semibold leading-tight tracking-[-0.01em] text-[#0F172A]">
                  Apex UGC Studio
                </div>
                <div className="font-mono text-[10px] text-[#475569]">
                  {audit.creatorCount} payees · {audit.burnerAccountCount} accounts
                </div>
              </div>
            </Link>
            <span className="rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#15803D]">
              RLS
            </span>
          </div>

          {/* Primary Ritual Navigation */}
          <nav
            className="flex flex-row gap-1 overflow-x-auto p-2.5 lg:flex-col"
            aria-label="Workspace navigation"
          >
            <button
              type="button"
              onClick={() => switchView("qa")}
              aria-current={view === "qa" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium ${
                view === "qa"
                  ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                  : "text-[#475569] hover:bg-white/60 hover:text-[#0F172A]"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <PlayFrameIcon
                  className={`h-4 w-4 ${view === "qa" ? "text-[#1D4ED8]" : "text-[#475569]"}`}
                />
                <span>Daily QA &amp; Radar</span>
              </span>
              <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B45309]">
                {pendingQaCount + expiringSparkCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchView("payouts")}
              aria-current={view === "payouts" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium ${
                view === "payouts"
                  ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                  : "text-[#475569] hover:bg-white/60 hover:text-[#0F172A]"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <LedgerIcon
                  className={`h-4 w-4 ${view === "payouts" ? "text-[#1D4ED8]" : "text-[#475569]"}`}
                />
                <span>Friday Payout Close</span>
              </span>
              {audit.exceptions.length > 0 && (
                <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B91C1C]">
                  {audit.exceptions.length} held
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchView("clients")}
              aria-current={view === "clients" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium ${
                view === "clients"
                  ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                  : "text-[#475569] hover:bg-white/60 hover:text-[#0F172A]"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <ChartBarIcon
                  className={`h-4 w-4 ${view === "clients" ? "text-[#1D4ED8]" : "text-[#475569]"}`}
                />
                <span>Client Margin</span>
              </span>
              <span className="font-mono text-[11px] text-[#475569]">{margins.length}</span>
            </button>

            <button
              type="button"
              onClick={() => switchView("connections")}
              aria-current={view === "connections" ? "page" : undefined}
              className={`press-btn flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium ${
                view === "connections"
                  ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                  : "text-[#475569] hover:bg-white/60 hover:text-[#0F172A]"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <PlugIcon
                  className={`h-4 w-4 ${
                    view === "connections" ? "text-[#1D4ED8]" : "text-[#475569]"
                  }`}
                />
                <span>Connections &amp; Rules</span>
              </span>
              {failedWebhookCount > 0 ? (
                <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B91C1C]">
                  {failedWebhookCount} err
                </span>
              ) : (
                <span className="font-mono text-[10px] font-semibold text-[#15803D]">OK</span>
              )}
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="hidden space-y-2 border-t border-[#E2E8F0] p-3 text-[12px] lg:block">
          <Link
            href="/submit"
            className="press-btn flex items-center justify-between rounded-xl bg-[#1D4ED8] px-3.5 py-2.5 font-semibold text-white shadow-2xs hover:bg-[#1E40AF]"
          >
            <span>+ Submit Creator Clip</span>
            <ArrowRightIcon className="h-3.5 w-3.5 text-white" />
          </Link>
          <Link
            href="/portal"
            className="press-btn flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-medium text-[#0F172A] shadow-2xs hover:border-[#1D4ED8]"
          >
            <span>Creator Portal View</span>
            <ArrowRightIcon className="h-3.5 w-3.5 text-[#1D4ED8]" />
          </Link>
          <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[#475569]">
            <Link href="/" className="hover:text-[#0F172A] hover:underline">
              Overview
            </Link>
            <span className="font-mono">
              {envStatus?.supabaseConfigured ? `DB Live (${liveSubmissionCount})` : "Demo Seed"}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Clean White & Slate Canvas (60% Dominant Surface) */}
      <main className="min-w-0 flex-1">
        {/* Clean Workspace Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white/75 px-6 py-4 backdrop-blur-sm">
          <div>
            <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-[#0F172A]">
              {view === "qa" && "Daily QA & Spark Code Radar"}
              {view === "payouts" && "Friday Payout Pre-Flight"}
              {view === "clients" && "Client Margin & Burner Fleet Health"}
              {view === "connections" && "Connections, Webhooks & Agency Rules"}
            </h1>
            <p className="text-[12px] text-[#475569]">
              {view === "qa" &&
                "Keyboard triage: press [A] Approve, [R] Send Fix to Discord, [X] Reject Duplicate."}
              {view === "payouts" &&
                `${audit.periodLabel} · Burner accounts collapsed into legal payees · 2026 OBBBA tax rules active.`}
              {view === "clients" &&
                "Monday review: live retainer vs committed creator pay, true eCPM, and device fleet health."}
              {view === "connections" &&
                "Admin-controlled integrations, live event delivery log with replay, and real-time payout rules."}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-[11px] text-[#475569] sm:inline">
              Lock: {rules.attributionWindowDays}d · Fed 1099:{" "}
              {formatMoney(rules.federal1099ThresholdCents)}
            </span>
            <Link
              href="/portal"
              className="rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-[12px] font-medium text-[#0F172A] lg:hidden"
            >
              Creator Portal
            </Link>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* ============================================================ */}
          {/* VIEW 1: DAILY QA & SPARK RADAR                               */}
          {/* ============================================================ */}
          {view === "qa" && (
            <div className="space-y-5">
              {/* Crisp Segmented Sub-Tab Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F1F5F9] p-1">
                  <button
                    type="button"
                    onClick={() => setQaSubTab("queue")}
                    className={`press-btn rounded-lg px-3.5 py-1.5 text-[12px] font-semibold ${
                      qaSubTab === "queue"
                        ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    Submission Queue ({clips.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setQaSubTab("spark")}
                    className={`press-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold ${
                      qaSubTab === "spark"
                        ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <span>Spark Expiry Radar</span>
                    {expiringSparkCount > 0 && (
                      <span className="rounded-full bg-[#FEF2F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#B91C1C]">
                        {expiringSparkCount} &lt;=7d
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQaSubTab("watchlist")}
                    className={`press-btn rounded-lg px-3.5 py-1.5 text-[12px] font-semibold ${
                      qaSubTab === "watchlist"
                        ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    Sample Watchlist ({watchlist.length})
                  </button>
                </div>

                {qaToast && (
                  <div
                    aria-live="polite"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-1 text-[12px] font-medium text-[#15803D]"
                  >
                    <CheckIcon className="h-3.5 w-3.5" />
                    <span>{qaToast}</span>
                  </div>
                )}
              </div>

              {/* Sub-tab A: Submission Queue */}
              {qaSubTab === "queue" && selectedClip && (
                <div className="editorial-panel grid grid-cols-1 overflow-hidden bg-white xl:grid-cols-12">
                  {/* Queue List */}
                  <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] xl:col-span-3 xl:border-r xl:border-b-0">
                    <div className="divide-y divide-[#E2E8F0]">
                      {clips.map((clip) => {
                        const isSelected = clip.id === selectedClip.id;
                        const badge =
                          clip.qaStatus === "approved"
                            ? { label: "Approved", cls: "bg-[#F0FDF4] text-[#15803D]" }
                            : clip.qaStatus === "rejected_duplicate"
                            ? { label: "Rejected", cls: "bg-[#FEF2F2] text-[#B91C1C]" }
                            : clip.qaStatus === "revision_requested"
                            ? { label: "Fix Sent", cls: "bg-[#FFFBEB] text-[#B45309]" }
                            : clip.isDuplicateHash
                            ? { label: "Duplicate", cls: "bg-[#FEF2F2] text-[#B91C1C]" }
                            : clip.qaResult.hasBlockingFlag
                            ? { label: "1 Flag", cls: "bg-[#FFFBEB] text-[#B45309]" }
                            : { label: "4/4 Pass", cls: "bg-[#F0FDF4] text-[#15803D]" };

                        return (
                          <button
                            key={clip.id}
                            type="button"
                            onClick={() => {
                              setSelectedClipId(clip.id);
                              setPlayheadSec(clip.flaggedSeconds);
                            }}
                            className={`flex w-full items-start gap-2.5 px-3.5 py-3.5 text-left transition-colors ${
                              isSelected ? "bg-white" : "hover:bg-white/70"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${
                                isSelected
                                  ? "bg-[#1D4ED8] text-white"
                                  : "bg-[#F1F5F9] text-[#475569]"
                              }`}
                            >
                              {getInitials(clip.creatorHandle)}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-mono text-[12px] font-semibold text-[#0F172A]">
                                  {clip.creatorHandle}
                                </span>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                                >
                                  {badge.label}
                                </span>
                              </div>
                              <div className="mt-0.5 truncate text-[13px] font-medium text-[#0F172A]">
                                {clip.clipTitle}
                              </div>
                              <div className="mt-0.5 flex items-center justify-between gap-1 font-mono text-[10px] text-[#475569]">
                                <span className="truncate">{clip.socialHandle}</span>
                                <span className="flex shrink-0 items-center gap-1.5">
                                  {clip.source === "supabase" && (
                                    <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-bold text-[#1D4ED8]">
                                      LIVE DB
                                    </span>
                                  )}
                                  <span>{clip.durationLabel}</span>
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Real 9:16 UGC Clip Preview (Sofia Photographic Frame + Frosted Controls) */}
                  <div className="flex flex-col justify-between border-b border-[#E2E8F0] bg-white p-5 xl:col-span-4 xl:border-r xl:border-b-0">
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          className="min-w-0 truncate font-mono text-[11px] text-[#475569]"
                          translate="no"
                        >
                          {selectedClip.r2ObjectKey}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-[#0F172A]">
                          {formatSeconds(playheadSec)} / {selectedClip.durationLabel}
                        </span>
                      </div>

                      <div className="relative mx-auto flex aspect-[9/13] max-w-[295px] flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-3.5 text-white shadow-md">
                        <img
                          src="/images/creator-clip-sofia.jpg"
                          alt={`${selectedClip.creatorHandle} draft clip preview`}
                          width={768}
                          height={1366}
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#18181B]/65 via-[#18181B]/20 to-[#18181B]/95" />

                        <div className="relative flex items-center justify-between font-mono text-[10px]">
                          <span className="rounded-full bg-[#0F172A]/70 px-2.5 py-1 backdrop-blur-md">
                            {selectedClip.clientName} · R2
                          </span>
                          <span className="rounded-full bg-white/90 px-2 py-0.5 font-semibold text-[#0F172A]">
                            SHA:{selectedClip.videoSha256.slice(0, 6)}
                          </span>
                        </div>

                        <div className="relative mt-auto space-y-2.5">
                          {selectedClip.isDuplicateHash && (
                            <div className="rounded-xl border border-[#FCA5A5]/60 bg-[#7F1D1D]/90 p-2.5 text-[11px] backdrop-blur-md">
                              <div className="font-mono text-[10px] font-semibold uppercase text-[#FECACA]">
                                Duplicate Video Hash
                              </div>
                              <p className="mt-0.5 text-white/95">{selectedClip.duplicateMatchRef}</p>
                            </div>
                          )}

                          <div className="rounded-xl border border-white/15 bg-[#0F172A]/80 p-3 backdrop-blur-md">
                            <div className="flex items-center justify-between font-mono text-[10px]">
                              <span
                                className={
                                  activeCheckNearPlayhead?.status === "flag"
                                    ? "font-semibold text-[#FDBA74]"
                                    : "text-white/75"
                                }
                              >
                                {activeCheckNearPlayhead
                                  ? `${activeCheckNearPlayhead.timestamp} · ${activeCheckNearPlayhead.title}`
                                  : `Frame ${formatSeconds(playheadSec)}`}
                              </span>
                            </div>
                            <p className="mt-1 text-[12px] leading-[1.4] text-white/95">
                              &ldquo;{selectedClip.transcriptSnippet}&rdquo;
                            </p>
                          </div>

                          <div className="rounded-xl bg-[#0F172A]/75 p-2.5 backdrop-blur-md">
                            <input
                              type="range"
                              min={0}
                              max={selectedClip.durationSeconds}
                              value={playheadSec}
                              onChange={(e) => setPlayheadSec(Number(e.target.value))}
                              aria-label="Scrub video timeline"
                              className="h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                            />
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {selectedClip.qaResult.checks.map((chk) => (
                                <button
                                  key={`${chk.timestamp}-${chk.title}`}
                                  type="button"
                                  onClick={() => setPlayheadSec(chk.seconds)}
                                  className={`press-btn inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                                    chk.status === "flag"
                                      ? "bg-[#B45309] text-white"
                                      : Math.abs(playheadSec - chk.seconds) <= 1
                                      ? "bg-[#1D4ED8] text-white"
                                      : "bg-white/15 text-white/90 hover:bg-white/25"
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
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-[12px] text-[#475569]">
                      <span>
                        30d First-Pass:{" "}
                        <strong className="font-mono text-[#0F172A]">
                          {selectedClip.firstPassApprovalRate}%
                        </strong>
                      </span>
                      <span>
                        Tax: <strong className="text-[#15803D]">{selectedClip.w9Label}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Brief Checklist + 60-30-10 Calm Action Buttons */}
                  <div className="flex flex-col justify-between p-5 xl:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                        <div>
                          <div className="font-mono text-[11px] text-[#475569]">
                            {selectedClip.briefRef} · Burner {selectedClip.socialHandle}
                          </div>
                          <h2 className="mt-0.5 text-[17px] font-semibold text-[#0F172A]">
                            {selectedClip.clipTitle}
                          </h2>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                            clipHasIssue
                              ? "bg-[#FFFBEB] text-[#B45309]"
                              : "bg-[#F0FDF4] text-[#15803D]"
                          }`}
                        >
                          {selectedClip.isDuplicateHash
                            ? "Duplicate Hash"
                            : `${selectedClip.qaResult.passedCount}/${selectedClip.qaResult.totalChecks} Pass`}
                        </span>
                      </div>

                      <div className="mt-3.5 divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0]">
                        {selectedClip.qaResult.checks.map((chk) => (
                          <button
                            key={`${selectedClip.id}-${chk.timestamp}-${chk.title}`}
                            type="button"
                            onClick={() => setPlayheadSec(chk.seconds)}
                            className={`flex w-full items-start gap-3 p-3 text-left transition-colors ${
                              chk.status === "flag"
                                ? "bg-[#FFFBEB]/65 hover:bg-[#FFFBEB]"
                                : "bg-white hover:bg-[#F8FAFC]"
                            }`}
                          >
                            <span
                              className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                chk.status === "flag"
                                  ? "bg-[#B45309] text-white"
                                  : "bg-[#F8FAFC] text-[#0F172A]"
                              }`}
                            >
                              {chk.timestamp}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[13px] font-semibold text-[#0F172A]">
                                  {chk.title}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    chk.status === "flag" ? "text-[#B45309]" : "text-[#15803D]"
                                  }`}
                                >
                                  {chk.status === "flag" ? "Flag" : "Pass"}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[12px] text-[#475569]">{chk.detail}</p>
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="qa-discord-msg"
                          className="mb-1.5 block text-[12px] font-semibold text-[#0F172A]"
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
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[12px] leading-[1.5] text-[#0F172A] focus:border-[#1D4ED8] focus:bg-white"
                        />
                      </div>
                    </div>

                    {/* 60-30-10 Buttons: ONE Deep Cobalt Primary + Quiet Neutral Secondary */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-4">
                      <button
                        type="button"
                        disabled={busyQa}
                        onClick={() => handleQaDecision("request_fix")}
                        className={`press-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold ${
                          clipHasIssue
                            ? "bg-[#1D4ED8] text-white shadow-xs hover:bg-[#1E40AF]"
                            : "border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <kbd className="rounded bg-current/15 px-1 font-mono text-[10px]">R</kbd>
                        <span>Send Fix</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyQa}
                        onClick={() => handleQaDecision("approve")}
                        className={`press-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold ${
                          !clipHasIssue
                            ? "bg-[#1D4ED8] text-white shadow-xs hover:bg-[#1E40AF]"
                            : "border border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#15803D] hover:text-[#15803D]"
                        }`}
                      >
                        <kbd className="rounded bg-current/10 px-1 font-mono text-[10px]">A</kbd>
                        <span>Approve &amp; Unlock</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyQa}
                        onClick={() => handleQaDecision("reject_duplicate")}
                        className="press-btn ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12px] font-medium text-[#475569] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                      >
                        <kbd className="rounded bg-black/5 px-1 font-mono text-[10px]">X</kbd>
                        <span>Reject Dup</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab B: Spark Code Expiry Radar */}
              {qaSubTab === "spark" && (
                <div className="editorial-panel overflow-hidden bg-white">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-[12px]">
                    <span className="font-semibold text-[#0F172A]">
                      Active Paid TikTok Spark Ads Codes (Auto-warns at T-7d and T-3d)
                    </span>
                    <span className="text-[#475569]">Prevents silent Error 4025 ad shutdowns</span>
                  </div>
                  <div className="divide-y divide-[#E2E8F0]">
                    {sparkItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#0F172A]">
                              {item.clipTitle}
                            </span>
                            <span className="font-mono text-[11px] text-[#475569]">
                              {item.creatorHandle}
                            </span>
                            <span className="rounded-md bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] text-[#0F172A]">
                              {item.sparkCode}
                            </span>
                          </div>
                          <div className="mt-1 text-[12px] text-[#475569]">
                            {item.activeSpendLabel} · Expires {item.expiresDateLabel}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                              item.status === "expiring_soon"
                                ? "bg-[#FEF2F2] text-[#B91C1C]"
                                : item.status === "renewal_requested"
                                ? "bg-[#EFF6FF] text-[#1D4ED8]"
                                : "bg-[#F0FDF4] text-[#15803D]"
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
                              className="press-btn rounded-full bg-[#1D4ED8] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#1E40AF]"
                            >
                              Request 60d Renewal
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
                <div className="editorial-panel overflow-hidden bg-white">
                  <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-[12px] font-semibold text-[#0F172A]">
                    7 / 14 / 21-Day TikTok Shop Sample Follow-ups &amp; Daily Burner Streak Alerts
                  </div>
                  <div className="divide-y divide-[#E2E8F0]">
                    {watchlist.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[13px] font-semibold text-[#0F172A]">
                              {item.creatorHandle}
                            </span>
                            <span className="text-[12px] text-[#475569]">{item.clientName}</span>
                            <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B45309]">
                              Day {item.daysElapsed}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#475569]">{item.detail}</p>
                        </div>

                        <button
                          type="button"
                          disabled={item.nudged}
                          onClick={() => handleWatchlistNudge(item)}
                          className={`press-btn rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                            item.nudged
                              ? "bg-[#F0FDF4] text-[#15803D]"
                              : "border border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                          }`}
                        >
                          {item.nudged ? "Discord Nudge Sent ✓" : "Send 1-Click Nudge"}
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
              {/* Calm 60-30-10 KPI Row */}
              <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                <div className="editorial-panel p-4">
                  <div className="text-[12px] font-medium text-[#475569]">
                    Bucket 1 · Ready to Pay
                  </div>
                  <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums text-[#15803D]">
                    {formatMoney(audit.verifiedReadyCents)}
                  </div>
                  <div className="mt-1 text-[11px] text-[#475569]">
                    {audit.creatorCount - audit.exceptions.length} legal payees cleared
                  </div>
                </div>

                <div className="editorial-panel p-4">
                  <div className="text-[12px] font-medium text-[#475569]">
                    Bucket 2 · Hold for Audit
                  </div>
                  <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums text-[#B91C1C]">
                    {formatMoney(audit.fraudHeldCents)}
                  </div>
                  <div className="mt-1 text-[11px] text-[#475569]">
                    2+ signals required (zero false holds)
                  </div>
                </div>

                <div className="editorial-panel p-4">
                  <div className="text-[12px] font-medium text-[#475569]">
                    Bucket 3 · Compliance Blocked
                  </div>
                  <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums text-[#B45309]">
                    {formatMoney(audit.taxHeldCents)}
                  </div>
                  <div className="mt-1 text-[11px] text-[#475569]">
                    2026 Fed {formatMoney(rules.federal1099ThresholdCents)} / State{" "}
                    {formatMoney(rules.stateTaxThresholdCents)}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#0F172A] p-4 text-white shadow-sm">
                  <div className="text-[12px] font-medium text-[#CBD5E1]">
                    Cash Protected This Cycle
                  </div>
                  <div className="mt-1.5 font-mono text-[24px] font-semibold tabular-nums">
                    {formatMoney(audit.cashProtectedCents)}
                  </div>
                  <div className="mt-1 text-[11px] text-[#CBD5E1]/80">
                    Gross batch: {formatMoney(audit.totalBatchCents)}
                  </div>
                </div>
              </div>

              {/* Action Strip */}
              <div className="editorial-panel flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] px-5 py-3.5">
                <div className="text-[13px] text-[#475569]">
                  <strong className="text-[#0F172A]">
                    {audit.burnerAccountCount} burner accounts
                  </strong>{" "}
                  rolled up into{" "}
                  <strong className="text-[#0F172A]">{audit.creatorCount} legal payees</strong>.
                  Zero cash moves until you confirm.
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={auditing}
                    onClick={() => runAuditApi({})}
                    className="press-btn rounded-full border border-[#CBD5E1] bg-white px-4 py-1.5 text-[12px] font-semibold text-[#0F172A] hover:border-[#0F172A]"
                  >
                    {auditing ? "Recalculating…" : "Re-Run Audit"}
                  </button>
                  <button
                    type="button"
                    disabled={auditing}
                    onClick={() => setShowConfirmPayout(true)}
                    className="press-btn inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-4 py-1.5 text-[12px] font-semibold text-white shadow-xs hover:bg-[#1E40AF]"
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
                  className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-[13px] text-[#14532D]"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckIcon className="h-4 w-4 text-[#15803D]" />
                      <span>
                        Verified Batch Released: {formatMoney(disbursement.totalRosterVerifiedCents)}{" "}
                        queued via {disbursement.rail}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] uppercase">{disbursement.mode}</span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#166534]">
                    Every cleared creator now sees &ldquo;Arriving Friday&rdquo; on their portal.
                    Quarantined dollars ({formatMoney(audit.cashProtectedCents)}) stayed locked.
                  </p>
                </div>
              )}

              {/* Exception Triage Cards (Quiet White Surface + Subtle Semantic Accent) */}
              {audit.exceptions.length > 0 && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {audit.exceptions.map((ex) => {
                    const isFraud = ex.code === "HOLD_FOR_AUDIT";
                    return (
                      <div key={`${ex.creatorId}-${ex.code}`} className="editorial-panel p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                              isFraud
                                ? "bg-[#FEF2F2] text-[#B91C1C]"
                                : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            <AlertIcon className="h-3 w-3" />
                            <span>{ex.code}</span>
                          </span>
                          <span
                            className={`font-mono text-[15px] font-semibold tabular-nums ${
                              isFraud ? "text-[#B91C1C]" : "text-[#B45309]"
                            }`}
                          >
                            {formatMoney(ex.heldCents)} held
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-[14px] font-semibold text-[#0F172A]">
                          {ex.headline}
                        </h3>
                        <ul className="mt-2 space-y-1 text-[12px] text-[#475569]">
                          {ex.signals.map((sig) => (
                            <li key={sig}>· {sig}</li>
                          ))}
                        </ul>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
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
                              className="press-btn rounded-full bg-[#0F172A] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                            >
                              {proofRequestedFor[ex.creatorId]
                                ? "15s Analytics Request Sent ✓"
                                : "Request 15s Live Analytics Recording"}
                            </button>
                          )}
                          {!isFraud && !devonW9Done && (
                            <button
                              type="button"
                              disabled={auditing}
                              onClick={() => runAuditApi({ devonW9Submitted: true })}
                              className="press-btn rounded-full bg-[#1D4ED8] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#1E40AF]"
                            >
                              Simulate Devon Signs W-9 (Release $640)
                            </button>
                          )}
                          <Link
                            href={`/portal?creator=${ex.creatorId}`}
                            className="text-[12px] font-semibold text-[#1D4ED8] hover:underline"
                          >
                            Inspect Portal →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Legal Payee Rollup Ledger Table */}
              <div className="editorial-panel overflow-x-auto bg-white">
                <table className="w-full min-w-[880px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-medium text-[#475569]">
                      <th className="px-4 py-3">Legal Payee &amp; Burner Fleet</th>
                      <th className="px-3 py-3">Tax Form</th>
                      <th className="px-3 py-3 text-right">Clips</th>
                      <th className="px-3 py-3 text-right">Verified Views</th>
                      <th className="px-3 py-3 text-right">Base + Bonus</th>
                      <th className="px-3 py-3 text-right">Held</th>
                      <th className="px-3 py-3 text-right">Ready to Pay</th>
                      <th className="px-4 py-3">Bucket</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {audit.creators.map((c) => {
                      const isExpanded = expandedPayeeId === c.creatorId;
                      const held = c.fraudHeldCents + c.taxHeldCents;
                      const bucketCls =
                        c.bucket === "READY_TO_PAY"
                          ? "bg-[#F0FDF4] text-[#15803D]"
                          : c.bucket === "HOLD_FOR_AUDIT"
                          ? "bg-[#FEF2F2] text-[#B91C1C]"
                          : "bg-[#FFFBEB] text-[#B45309]";

                      return (
                        <React.Fragment key={c.creatorId}>
                          <tr className={isExpanded ? "bg-[#F8FAFC]" : "hover:bg-[#F8FAFC]/65"}>
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() => setExpandedPayeeId(isExpanded ? null : c.creatorId)}
                                className="flex items-center gap-2.5 text-left"
                              >
                                <ChevronDownIcon
                                  rotated={isExpanded}
                                  className="h-3.5 w-3.5 shrink-0 text-[#475569]"
                                />
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] font-mono text-[10px] font-semibold text-[#1D4ED8]">
                                  {getInitials(c.displayName)}
                                </span>
                                <div>
                                  <div className="font-semibold text-[#0F172A]">
                                    {c.legalEntityName}
                                  </div>
                                  <div className="font-mono text-[11px] text-[#475569]">
                                    {c.socialAccounts.length} account
                                    {c.socialAccounts.length > 1 ? "s" : ""} ·{" "}
                                    {c.payoutRail.toUpperCase()} ···· {c.payoutLast4}
                                  </div>
                                </div>
                              </button>
                            </td>
                            <td className="px-3 py-3.5 font-mono text-[11px]">
                              {c.w9Status === "verified" ? (
                                <span className="font-semibold uppercase text-[#15803D]">
                                  {c.taxFormType} ✓
                                </span>
                              ) : (
                                <span className="font-semibold text-[#B45309]">MISSING</span>
                              )}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                              {c.approvedVideoCount}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                              {c.verifiedViews.toLocaleString("en-US")}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                              {formatMoney(c.grossCalculatedCents)}
                            </td>
                            <td
                              className={`px-3 py-3.5 text-right font-mono tabular-nums ${
                                held > 0 ? "font-semibold text-[#B91C1C]" : "text-[#475569]"
                              }`}
                            >
                              {held > 0 ? `-${formatMoney(held)}` : "$0.00"}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                              {formatMoney(c.readyToPayCents)}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${bucketCls}`}
                              >
                                {c.bucket}
                              </span>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#F8FAFC]">
                              <td colSpan={8} className="px-5 py-3.5">
                                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span>Burner fleet rolled up:</span>
                                    {c.socialAccounts.map((acc) => (
                                      <span
                                        key={acc.handle}
                                        className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[10px] text-[#0F172A]"
                                      >
                                        {acc.handle} ({acc.healthStatus})
                                      </span>
                                    ))}
                                  </div>
                                  <span className="font-mono">
                                    Batch key:{" "}
                                    <strong className="text-[#0F172A]">{c.idempotencyKey}</strong>
                                  </span>
                                </div>
                                <div className="divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                                  {c.videos.map((v) => (
                                    <div
                                      key={v.videoId}
                                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]"
                                    >
                                      <div>
                                        <span className="font-medium text-[#0F172A]">
                                          {v.clipTitle}
                                        </span>
                                        <span className="ml-2 font-mono text-[11px] text-[#475569]">
                                          {v.socialHandle} · {v.views.toLocaleString("en-US")} views
                                          · {v.lockStatus}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-3 font-mono tabular-nums">
                                        {v.heldCents > 0 && (
                                          <span className="font-semibold text-[#B91C1C]">
                                            Held {formatMoney(v.heldCents)}
                                          </span>
                                        )}
                                        <span className="font-semibold text-[#0F172A]">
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
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div className="editorial-panel p-5">
                  <div className="text-[12px] font-medium text-[#475569]">Active Burner Fleet</div>
                  <div className="mt-1.5 font-mono text-[28px] font-semibold tabular-nums text-[#15803D]">
                    {totalBurnersSummary.active}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#475569]">
                    Healthy rolling 5-video avg (&gt;1,000 views)
                  </div>
                </div>
                <div className="editorial-panel p-5">
                  <div className="text-[12px] font-medium text-[#475569]">Warming Fleet</div>
                  <div className="mt-1.5 font-mono text-[28px] font-semibold tabular-nums text-[#1D4ED8]">
                    {totalBurnersSummary.warming}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#475569]">
                    Dedicated devices in 7-day warmup
                  </div>
                </div>
                <div className="editorial-panel border-[#FECACA] bg-[#FEF2F2]/40 p-5">
                  <div className="text-[12px] font-medium text-[#991B1B]">
                    Shadowbanned (&lt;200 views avg)
                  </div>
                  <div className="mt-1.5 font-mono text-[28px] font-semibold tabular-nums text-[#B91C1C]">
                    {totalBurnersSummary.shadowbanned}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#7F1D1D]">
                    Rotate off retainers before SLA slips
                  </div>
                </div>
              </div>

              <div className="editorial-panel overflow-x-auto bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-[12px]">
                  <span className="font-semibold text-[#0F172A]">
                    Weekly Client Margin &amp; SLA Performance (Monday Review)
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[#475569]">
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
                      className="accent-[#1D4ED8]"
                    />
                    <span>Exclude &lt;1,000-view posts from SLA eCPM</span>
                  </label>
                </div>

                <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[11px] font-medium text-[#475569]">
                      <th className="px-5 py-3">Client Account</th>
                      <th className="px-3 py-3 text-right">Monthly Retainer</th>
                      <th className="px-3 py-3 text-right">Weekly Creator Pay</th>
                      <th className="px-3 py-3 text-right">Gross Margin</th>
                      <th className="px-3 py-3 text-right">Verified Views</th>
                      <th className="px-3 py-3 text-right">True eCPM</th>
                      <th className="px-5 py-3 text-right">Fleet (Act / Warm / Ban)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {margins.map((m) => (
                      <tr key={m.clientId} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3.5 font-semibold text-[#0F172A]">{m.clientName}</td>
                        <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                          {formatMoney(m.monthlyRetainerCents)}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                          {formatMoney(m.committedCreatorPayCents)}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-[#15803D]">
                          {m.grossMarginPct.toFixed(1)}%
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                          {formatCompactViews(m.verifiedViews)}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                          {formatMoney(m.trueEcpmCents)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-[12px] tabular-nums">
                          <span className="text-[#15803D]">{m.activeBurners}</span> /{" "}
                          <span className="text-[#1D4ED8]">{m.warmingBurners}</span> /{" "}
                          <span className="text-[#B91C1C]">{m.shadowbannedBurners}</span>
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
              {envStatus && (
                <div className="editorial-panel flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] px-5 py-3 text-[12px]">
                  <span className="font-semibold text-[#0F172A]">
                    Live Pipeline Environment Status
                  </span>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        envStatus.supabaseConfigured
                          ? "bg-[#F0FDF4] text-[#15803D]"
                          : "bg-[#FFFBEB] text-[#B45309]"
                      }`}
                    >
                      Supabase: {envStatus.supabaseConfigured ? `Live (${liveSubmissionCount} subs / ${liveDeliveryCount} logs)` : "Env unset"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        envStatus.discordConfigured
                          ? "bg-[#F0FDF4] text-[#15803D]"
                          : "bg-[#FFFBEB] text-[#B45309]"
                      }`}
                    >
                      Discord: {envStatus.discordConfigured ? "Live Webhook" : "Sandbox"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        envStatus.airtableConfigured
                          ? "bg-[#F0FDF4] text-[#15803D]"
                          : "bg-[#FFFBEB] text-[#B45309]"
                      }`}
                    >
                      Airtable: {envStatus.airtableConfigured ? `Live (${envStatus.airtableTableName})` : "Sandbox"}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {connections.map((conn) => {
                  const isConnected = conn.status === "connected";
                  const isDisconnected = conn.status === "disconnected";
                  return (
                    <div key={conn.id} className="editorial-panel p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isConnected
                                  ? "bg-[#15803D]"
                                  : isDisconnected
                                  ? "bg-[#B91C1C]"
                                  : "bg-[#B45309]"
                              }`}
                            />
                            <h2 className="text-[14px] font-semibold text-[#0F172A]">
                              {conn.name}
                            </h2>
                          </div>
                          <p className="mt-1 text-[12px] text-[#475569]">{conn.role}</p>
                        </div>

                        <span className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#0F172A]">
                          {conn.permissionLevel}
                        </span>
                      </div>

                      <div className="mt-3.5 border-t border-[#E2E8F0] pt-3 text-[11px] text-[#475569]">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[#0F172A]">{conn.scopeLabel}</span>
                          <span>Last event: {conn.lastEventLabel}</span>
                        </div>
                        <div className="mt-1">{conn.healthNote}</div>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={isDisconnected || simulatingProvider !== null}
                          onClick={() => handleSimulateOrReplayWebhook(conn.provider, "simulate")}
                          className="press-btn inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-[12px] font-medium text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40"
                        >
                          <RefreshIcon className="h-3 w-3" />
                          <span>Send Test Event</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDisconnectTarget(conn)}
                          className="text-[12px] font-medium text-[#475569] hover:text-[#B91C1C] hover:underline"
                        >
                          {isConnected ? "Disconnect" : "Reconnect"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Editable Agency Policy Rules */}
              <div className="editorial-panel bg-[#F8FAFC] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                  <div>
                    <h2 className="text-[15px] font-semibold text-[#0F172A]">
                      Deterministic Payout &amp; Compliance Rules
                    </h2>
                    <p className="text-[12px] text-[#475569]">
                      Change any threshold below and watch Friday Payout Close recalculate live.
                    </p>
                  </div>
                  {rulesSavedNotice && (
                    <span className="rounded-full bg-[#F0FDF4] px-3 py-1 text-[12px] font-medium text-[#15803D]">
                      {rulesSavedNotice}
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="block rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                    <span className="block text-[11px] font-medium text-[#475569]">
                      Payout #1 Tax Form Gate
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={rules.gateFirstPayoutOnTaxForm}
                        onChange={(e) =>
                          setRules((r) => ({ ...r, gateFirstPayoutOnTaxForm: e.target.checked }))
                        }
                        className="accent-[#1D4ED8]"
                      />
                      <span className="text-[13px] font-medium text-[#0F172A]">
                        {rules.gateFirstPayoutOnTaxForm ? "Required before $1" : "Threshold only"}
                      </span>
                    </div>
                  </label>

                  <label className="block rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                    <span className="block text-[11px] font-medium text-[#475569]">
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
                      className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[12px] text-[#0F172A]"
                    >
                      <option value={200000}>$2,000 (2026 OBBBA)</option>
                      <option value={210000}>$2,100 (2027 Indexed)</option>
                      <option value={60000}>$600 (Legacy Strict)</option>
                    </select>
                  </label>

                  <label className="block rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                    <span className="block text-[11px] font-medium text-[#475569]">
                      State Tax Reporting Cap
                    </span>
                    <select
                      value={rules.stateTaxThresholdCents}
                      onChange={(e) =>
                        setRules((r) => ({ ...r, stateTaxThresholdCents: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[12px] text-[#0F172A]"
                    >
                      <option value={60000}>$600 (State Rules)</option>
                      <option value={200000}>$2,000 (Federal Only)</option>
                    </select>
                  </label>

                  <label className="block rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                    <span className="block text-[11px] font-medium text-[#475569]">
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
                      className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[12px] text-[#0F172A]"
                    >
                      <option value={7}>7-Day Hard Lock</option>
                      <option value={14}>14-Day Hard Lock</option>
                      <option value={30}>30-Day High-Water Delta</option>
                    </select>
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#475569]">
                    Inbound Endpoint: POST /api/webhooks/discord (HMAC verified · pgmq outbox)
                  </span>
                  <button
                    type="button"
                    disabled={auditing}
                    onClick={async () => {
                      await runAuditApi({ nextRules: rules });
                      setRulesSavedNotice("Rules applied & Friday ledger recalculated.");
                    }}
                    className="press-btn rounded-full bg-[#1D4ED8] px-4 py-2 text-[12px] font-semibold text-white shadow-xs hover:bg-[#1E40AF]"
                  >
                    {auditing ? "Recalculating…" : "Apply Rules & Recalculate Ledger"}
                  </button>
                </div>
              </div>

              {/* Event Delivery Log */}
              <div className="editorial-panel overflow-hidden bg-white">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-[12px]">
                  <span className="font-semibold text-[#0F172A]">
                    Event Delivery Log (15-Day Safe Replay · Idempotent)
                  </span>
                  <span className="font-mono text-[11px] text-[#475569]">
                    {webhookLogs.length} recent events
                  </span>
                </div>

                <div className="divide-y divide-[#E2E8F0]">
                  {webhookLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-[12px]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              log.status === "failed"
                                ? "bg-[#FEF2F2] text-[#B91C1C]"
                                : log.status === "replayed"
                                ? "bg-[#EFF6FF] text-[#1D4ED8]"
                                : "bg-[#F0FDF4] text-[#15803D]"
                            }`}
                          >
                            HTTP {log.httpStatus} · {log.status.toUpperCase()}
                          </span>
                          <span className="font-mono font-semibold text-[#0F172A]">
                            {log.provider}.{log.eventType}
                          </span>
                          {log.source === "supabase" && (
                            <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1D4ED8]">
                              LIVE DB
                            </span>
                          )}
                          <span className="font-mono text-[10px] text-[#475569]">
                            key:{log.idempotencyKey}
                          </span>
                        </div>
                        <p className="mt-1 text-[#475569]">{log.summary}</p>
                        {log.nextRetryLabel && (
                          <div className="mt-0.5 font-mono text-[11px] text-[#B91C1C]">
                            {log.nextRetryLabel}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] tabular-nums text-[#475569]">
                          {log.latencyMs}ms · {log.timestampLabel}
                        </span>
                        <button
                          type="button"
                          disabled={simulatingProvider !== null}
                          onClick={() =>
                            handleSimulateOrReplayWebhook(log.provider, "replay", log.id)
                          }
                          className={`press-btn rounded-full px-3 py-1 text-[11px] font-semibold ${
                            log.status === "failed"
                              ? "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                              : "border border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                          }`}
                        >
                          {log.status === "failed" ? "Retry" : "Replay"}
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

      {/* Mercury-Style Deterministic Confirmation Modal */}
      {showConfirmPayout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-payout-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowConfirmPayout(false);
          }}
        >
          <div className="modal-enter w-full max-w-[480px] rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#1D4ED8]">
              <LockIcon className="h-3.5 w-3.5" />
              <span>DETERMINISTIC MONEY-MOVEMENT CONFIRMATION</span>
            </div>
            <h2
              id="confirm-payout-title"
              className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#0F172A]"
            >
              Release {formatMoney(audit.verifiedReadyCents)} for Friday payout?
            </h2>
            <p className="mt-1.5 text-[13px] text-[#475569]">
              Review exact totals before queuing Dots Payouts + Wise Business draft batch:
            </p>

            <div className="mt-4 divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[13px]">
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#475569]">Verified Ready Payees</span>
                <span className="font-mono font-semibold text-[#15803D]">
                  {formatMoney(audit.verifiedReadyCents)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#475569]">Excluded · Bot Fraud Audit</span>
                <span className="font-mono font-semibold text-[#B91C1C]">
                  {formatMoney(audit.fraudHeldCents)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#475569]">Excluded · Missing W-9 / W-8BEN</span>
                <span className="font-mono font-semibold text-[#B45309]">
                  {formatMoney(audit.taxHeldCents)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmPayout(false)}
                className="press-btn rounded-full border border-[#CBD5E1] px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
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
                className="press-btn rounded-full bg-[#1D4ED8] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#1E40AF]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDisconnectTarget(null);
          }}
        >
          <div className="modal-enter w-full max-w-[440px] rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <h2 className="text-[18px] font-semibold text-[#0F172A]">
              {disconnectTarget.status === "connected" ? "Disconnect" : "Reconnect"}{" "}
              {disconnectTarget.name}?
            </h2>
            <p className="mt-2 text-[13px] leading-[1.55] text-[#475569]">
              {disconnectTarget.status === "connected"
                ? disconnectTarget.disconnectWarning
                : "Resuming this integration restores live webhook delivery immediately."}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDisconnectTarget(null)}
                className="press-btn rounded-full border border-[#CBD5E1] px-4 py-2 text-[13px] font-medium text-[#0F172A]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDisconnect}
                className={`press-btn rounded-full px-4 py-2 text-[13px] font-semibold text-white ${
                  disconnectTarget.status === "connected" ? "bg-[#B91C1C]" : "bg-[#1D4ED8]"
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
