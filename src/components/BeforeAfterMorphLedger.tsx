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
    sub: "Discord video link expired (24h)",
    clips: "148,200 views",
    amount: "$510.00?",
    status: "Unchecked claim @0:14",
    tone: "warn",
  },
  {
    who: "@sofia.macros",
    sub: "Same person? Burner account #2",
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
    sub: "3 burner accounts rolled into 1 legal payee · R2 archived",
    clips: "361,000 verified views",
    amount: "$1,420.00",
    status: "Ready · Dots Friday",
    tone: "success",
  },
  {
    who: "Maya Brooks",
    sub: "+138k views in 4h, 0 shares · 15s live video requested",
    clips: "Base $120 kept",
    amount: "-$850.00 held",
    status: "Bot Audit Hold",
    tone: "error",
  },
  {
    who: "Devon Morales",
    sub: "Self-serve W-9 link sent · auto-releases once signed",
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
    <div className="editorial-card mt-10 overflow-hidden bg-white">
      {/* Top Interactive Switch Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE8DF] bg-[#FAF9F5] px-4 py-3.5 sm:px-6">
        <div className="inline-flex rounded-xl bg-[#EDE9E0] p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isAfter}
            onClick={() => setMode("before")}
            className={`press-btn rounded-lg px-3.5 py-1.5 text-[12px] font-semibold ${
              !isAfter
                ? "bg-white text-[#991B1B] shadow-xs ring-1 ring-[#FECACA]"
                : "text-[#57534E] hover:text-[#18181B]"
            }`}
          >
            Traditional Friday (Sheets)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAfter}
            onClick={() => setMode("after")}
            className={`press-btn rounded-lg px-3.5 py-1.5 text-[12px] font-semibold ${
              isAfter
                ? "bg-[#3730A3] text-white shadow-xs"
                : "text-[#57534E] hover:text-[#18181B]"
            }`}
          >
            With Cadence Ops
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMode(isAfter ? "before" : "after")}
          className={`press-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-semibold ${
            isAfter
              ? "border border-[#D8D1C4] bg-white text-[#18181B] hover:bg-[#F5F3EE]"
              : "bg-[#3730A3] text-white shadow-xs hover:bg-[#312E81]"
          }`}
        >
          <span>{isAfter ? "← Compare Broken Sheet" : "Run Cadence Ops on This Sheet"}</span>
          {!isAfter && <ArrowRightIcon className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* File / Ledger Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE8DF] px-5 py-2.5 text-[12px]">
        <span className="font-mono font-semibold text-[#18181B]">
          {isAfter
            ? "Cadence Ops · Week 49 Verified Ledger (1-click Dots / Wise)"
            : "Payouts_FINAL_v9.xlsx · Manual Friday Copy-Paste"}
        </span>
        <span
          className={`font-mono font-semibold ${isAfter ? "text-[#15803D]" : "text-[#B91C1C]"}`}
        >
          {isAfter ? "15-min Friday close" : "4.5 hrs manual work"}
        </span>
      </div>

      {/* Morphing Table Body */}
      <div className="min-h-[272px] overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#ECE8DF] bg-[#FAF9F5]/60 text-[11px] font-medium text-[#57534E]">
              <th className="px-5 py-2.5">Creator / Payee</th>
              <th className="px-3 py-2.5">Clips &amp; Views</th>
              <th className="px-3 py-2.5 text-right">Amount</th>
              <th className="px-5 py-2.5 text-right">Friday Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE8DF]">
            {rows.map((r) => {
              const badgeCls =
                r.tone === "success"
                  ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                  : r.tone === "error"
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                  : "border-[#FED7AA] bg-[#FFF4ED] text-[#C2410C]";
              const amountCls =
                r.tone === "success"
                  ? "text-[#15803D]"
                  : r.tone === "error"
                  ? "text-[#B91C1C]"
                  : "text-[#C2410C]";

              return (
                <tr key={`${mode}-${r.who}`} className="transition-colors hover:bg-[#FAF9F5]">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#18181B]">{r.who}</div>
                    <div className="text-[12px] text-[#57534E]">{r.sub}</div>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[12px] tabular-nums text-[#57534E]">
                    {r.clips}
                  </td>
                  <td
                    className={`px-3 py-3.5 text-right font-mono font-semibold tabular-nums ${amountCls}`}
                  >
                    {r.amount}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeCls}`}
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

      {/* Bottom Outcome Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5 text-[13px] font-medium transition-colors ${
          isAfter
            ? "border-[#BBF7D0] bg-[#ECFDF3]/75 text-[#14532D]"
            : "border-[#FECACA] bg-[#FEF2F2]/75 text-[#7F1D1D]"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          {isAfter && <CheckIcon className="h-4 w-4 text-[#15803D]" />}
          <span>
            {isAfter
              ? "0 spreadsheets · 3 burner accounts merged · 0 'where is my pay?' DMs"
              : "47 unread Discord clips · 19 creator DMs · fake views slipping into Friday's batch"}
          </span>
        </span>
        <span className="font-mono font-semibold tabular-nums">
          {isAfter ? "$1,490.00 cash protected" : "$1,490.00 leaking out"}
        </span>
      </div>
    </div>
  );
}
