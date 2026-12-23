"use client";

import { useState } from "react";
import { Download, LockKeyhole } from "lucide-react";
import { creator, demoLines, money, preview } from "./samplePayouts";
import { Metrics } from "./PreviewRows";
import s from "./DemoLedger.module.css";

export type Review = "Needs review" | "Approved" | "Held";

const [kai, ari] = demoLines;
const lines = [
  { ...kai, form: "W-9" },
  { ...ari, form: "W-8BEN" },
  { name: "Maya", handle: creator.maya, amount: preview.ready - kai.amount - ari.amount, rail: "Wise", form: "W-9" },
  { name: "Devon", handle: creator.devon, amount: preview.missingForm, rail: "Wise", form: "W-9" },
  { name: "Tessa", handle: creator.tessa, amount: preview.held - preview.missingForm, rail: "Dots", form: "W-8BEN" },
] as const;

function DemoExports({ ready, locked }: { ready: (typeof lines)[number][]; locked: boolean }) {
  return (
    <div className={s.exports}>
      {(["Wise", "Dots"] as const).map(rail => {
        if (!locked) return <button key={rail} disabled><Download size={16} aria-hidden />{rail} CSV</button>;
        const csv = [rail === "Wise"
          ? "name,recipientEmail,paymentReference,amountCurrency,amount,sourceCurrency,targetCurrency"
          : "email,amount,currency,idempotency_key"];
        for (const row of ready.filter(line => line.rail === rail)) {
          const email = row.name.toLowerCase() + "@example.test";
          csv.push(rail === "Wise"
            ? [row.name, email, "Sample data", "target", row.amount.toFixed(2), "USD", "USD"].join(",")
            : [email, row.amount.toFixed(2), "USD", "sample-" + row.name].join(","));
        }
        return (
          <a key={rail} href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv.join("\r\n"))}
            download={"sample-" + rail.toLowerCase() + ".csv"}>
            <Download size={16} aria-hidden />{rail} CSV
          </a>
        );
      })}
    </div>
  );
}

export function DemoLedger({ portal = false }: { portal?: boolean }) {
  const [locked, setLocked] = useState(false);
  const [verified, setVerified] = useState(false);
  const ready = lines.filter(line => line.handle !== creator.tessa && (verified || line.handle !== creator.devon));
  const released = verified ? preview.missingForm : 0;
  return (
    <div className={s.ledger}>
      <div aria-live="polite">
        <Metrics items={[[money(preview.ready + released), "Ready"], [money(preview.held - released), "Held"],
          [String(ready.length), "Cleared creators"]]} />
      </div>
      {lines.map(line => (
        <div className={s.line} key={line.handle}>
          <span>{line.handle}</span>
          <span className={ready.includes(line) ? s.ready : s.held}>
            {ready.includes(line) ? line.form + " verified" : "Missing " + line.form}
          </span>
          <b>{money(line.amount)}</b>
        </div>
      ))}
      <div className={s.gate}>
        <label><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} />Verify Devon’s W-9</label>
        <button onClick={() => setLocked(!locked)}><LockKeyhole size={16} aria-hidden />{locked ? "Reset sample" : "Lock views"}</button>
      </div>
      <p role="status">{locked ? `142,400 views locked · ${creator.kai} · ${money(kai.amount)}.00` :
        "Lock views to export. Held creators stay out of the file."}</p>
      <DemoExports ready={ready} locked={locked} />
      {portal && <div className={s.portal}>
        <b>Creator portal</b><span>{creator.kai}</span><span>{money(kai.amount)} pending</span>
      </div>}
    </div>
  );
}
