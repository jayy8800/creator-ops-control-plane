"use client";

import React, { useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";

interface LedgerPreviewRow {
  who: string;
  sub: string;
  clips: string;
  amount: string;
  status: string;
  tone: "success" | "warn" | "error";
}

const BEFORE_ROWS: LedgerPreviewRow[] = [
  {
    who: "@sofia.ugc",
    sub: "Discord link expired after 24h",
    clips: "148,200 views",
    amount: "$510.00?",
    status: "Unchecked claim @0:14",
    tone: "warn",
  },
  {
    who: "@sofia.macros",
    sub: "Same creator · burner account #2",
    clips: "112,400 views",
    amount: "#REF!",
    status: "Double-pay risk",
    tone: "error",
  },
  {
    who: "@maya.wellness",
    sub: "Looks normal inside Google Sheets",
    clips: "142,000 views",
    amount: "$850.00",
    status: "About to pay bot views",
    tone: "error",
  },
  {
    who: "@devon.ugc",
    sub: "14 clips · DM'd 3x asking payout date",
    clips: "96,800 views",
    amount: "$640.00",
    status: "Missing W-9 (IRS risk)",
    tone: "warn",
  },
];

const AFTER_ROWS: LedgerPreviewRow[] = [
  {
    who: "Sofia Alvarez LLC",
    sub: "3 burner accounts rolled into 1 payee · R2 archived",
    clips: "361,000 verified views",
    amount: "$1,420.00",
    status: "Ready · Dots Friday",
    tone: "success",
  },
  {
    who: "Maya Brooks",
    sub: "+138k views in 4h, 0 shares · 15s video requested",
    clips: "Base $120 kept",
    amount: "-$850.00 held",
    status: "Bot Audit Hold",
    tone: "error",
  },
  {
    who: "Devon Morales",
    sub: "Self-serve W-9 link sent · auto-releases on sign",
    clips: "14 approved clips",
    amount: "-$640.00 held",
    status: "W-9 Gate Active",
    tone: "warn",
  },
];

export default function BeforeAfterMorphLedger() {
  const [mode, setMode] = useState<"before" | "after">("before");
  const isAfter = mode === "after";
  const rows = isAfter ? AFTER_ROWS : BEFORE_ROWS;

  return (
    <div className="editorial-card mt-8 overflow-hidden bg-white">
      {/* Top 60-30-10 Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 sm:px-6">
        <div className="inline-flex rounded-xl bg-[#E2E8F0]/75 p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isAfter}
            onClick={() => setMode("before")}
            className={`press-btn rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${
              !isAfter
                ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#CBD5E1]"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            Traditional Friday (Sheets)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAfter}
            onClick={() => setMode("after")}
            className={`press-btn rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${
              isAfter
                ? "bg-[#1D4ED8] text-white shadow-xs"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            With Cadence Ops
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMode(isAfter ? "before" : "after")}
          className={`press-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold ${
            isAfter
              ? "border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
              : "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
          }`}
        >
          <span>{isAfter ? "← Compare Broken Sheet" : "Run Cadence Ops on This Sheet"}</span>
          {!isAfter && <ArrowRightIcon className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* File / Ledger Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-2.5 text-[13px]">
        <span className="font-mono font-semibold text-[#0F172A]">
          {isAfter
            ? "Cadence Ops · Week 49 Verified Ledger"
            : "Payouts_FINAL_v9.xlsx · Manual Copy-Paste"}
        </span>
        <span
          className={`font-mono font-semibold ${isAfter ? "text-[#15803D]" : "text-[#B91C1C]"}`}
        >
          {isAfter ? "15-min Friday close" : "4.5 hrs manual work"}
        </span>
      </div>

      {/* Table Body */}
      <div className="min-h-[272px] overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-semibold text-[#475569]">
              <th className="px-5 py-2.5">Creator / Payee</th>
              <th className="px-3 py-2.5">Clips &amp; Views</th>
              <th className="px-3 py-2.5 text-right">Amount</th>
              <th className="px-5 py-2.5 text-right">Friday Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {rows.map((r) => {
              const badgeCls =
                r.tone === "success"
                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                  : r.tone === "error"
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                  : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";
              const amountCls =
                r.tone === "success"
                  ? "text-[#15803D]"
                  : r.tone === "error"
                  ? "text-[#B91C1C]"
                  : "text-[#B45309]";

              return (
                <tr key={`${mode}-${r.who}`} className="transition-colors hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#0F172A]">{r.who}</div>
                    <div className="text-[13px] text-[#475569]">{r.sub}</div>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[13px] tabular-nums text-[#334155]">
                    {r.clips}
                  </td>
                  <td
                    className={`px-3 py-3.5 text-right font-mono font-semibold tabular-nums ${amountCls}`}
                  >
                    {r.amount}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${badgeCls}`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom Outcome Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5 text-[14px] font-medium ${
          isAfter
            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D]"
            : "border-[#FECACA] bg-[#FEF2F2] text-[#7F1D1D]"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          {isAfter && <CheckIcon className="h-4 w-4 text-[#15803D]" />}
          <span>
            {isAfter
              ? "0 spreadsheets · 3 burner accounts merged · 0 payout DMs"
              : "47 unread Discord clips · 19 creator DMs · fake views slipping into Friday's batch"}
          </span>
        </span>
        <span className="font-mono font-semibold tabular-nums">
          {isAfter ? "$1,490.00 protected" : "$1,490.00 leaking out"}
        </span>
      </div>
    </div>
  );
}
