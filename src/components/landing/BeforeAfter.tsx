"use client";

import { useState } from "react";
import { Undo2 } from "lucide-react";
import type { Review } from "./DemoLedger";
import { creator, demoLines, money, status } from "./samplePayouts";
import s from "./BeforeAfter.module.css";

type Decision = { current: Review; previous?: Review };

const comparison = [
  ["Intake & handles", "Google Forms and DM screenshots miss backup accounts",
    "One onboarding link saves all TikTok, Instagram, and YouTube handles to the Roster"],
  ["Duplicate clips", "Renamed re-uploads slip into shared Drive folders",
    "File fingerprints block duplicate clips at intake before review"],
  ["Live views", "Broken spreadsheets spark disputes over view counts",
    "Scheduled and manual view syncs log counts and flag 0 to 200 view stalls"],
  ["Payout day", "Hand-checking tax forms and CSV totals under deadline pressure",
    "Lock views once, hold missing W-9 or W-8BEN rows, and export one Wise or Dots CSV"],
] as const;

export default function BeforeAfter({ className }: { className: string }) {
  const [after, setAfter] = useState(true);
  const [verified, setVerified] = useState(false);
  const [reviews, setReviews] = useState<Decision[]>(() => demoLines.map(line => ({
    current: line.clip === "hook" ? status.review : status.approved,
  })));

  function decide(index: number, action: Review | "Undo") {
    setReviews(items => items.map((item, i) => {
      if (i !== index) return item;
      if (action === "Undo") return { current: item.previous ?? item.current };
      return { current: action, previous: item.current };
    }));
  }

  const rows = demoLines.map((line, index) => {
    const review = reviews[index];
    const missing = line.handle === creator.devon && !verified;
    const cleared = review.current === status.approved && !missing;
    return { ...line, review, missing, cleared };
  });
  const total = rows.reduce((sum, row) => sum + (row.cleared ? row.amount : 0), 0);

  return (
    <section id="before-after" aria-labelledby="comparison-title" className={className}>
      <h2 id="comparison-title">Close every payout run without chasing anyone.</h2>
      <div className={s.split}>
        <div>
          <div className={s.toggle} role="group" aria-label="Compare workflows">
            {["4-tool week today", "With Cadence Ops"].map((choice, i) => (
              <button type="button" key={choice} aria-pressed={after === (i === 1)}
                onClick={() => setAfter(i === 1)}>{choice}</button>
            ))}
          </div>
          <dl aria-live="polite">
            {comparison.map(([label, before, withCadence]) => (
              <div key={label}><dt>{label}</dt><dd>{after ? withCadence : before}</dd></div>
            ))}
          </dl>
        </div>
        <div className={s.demo}>
          <div className={s.summary}>
            <span>Ready to pay <small>Sample data</small></span>
            <output aria-label="Ready to pay">{money(total)}</output>
          </div>
          {rows.map(({ clip, handle, title, amount, review, missing, cleared }, index) => (
            <div className={s.row} key={clip} role="group" aria-label={title}>
              <p><b>{title}</b><span>{money(amount)}</span></p>
              <p>{handle}<span data-status={cleared ? status.ready : missing ? status.held : review.current}>
                {missing && review.current === status.approved ? "Tax form needed" : review.current}
              </span></p>
              <div className={s.actions}>
                <button type="button" disabled={review.current === status.approved}
                  onClick={() => decide(index, status.approved)}>Approve</button>
                <button type="button" disabled={review.current === status.held}
                  onClick={() => decide(index, status.held)}>Hold</button>
                <button type="button" disabled={!review.previous} onClick={() => decide(index, "Undo")}>
                  <Undo2 size={14} aria-hidden />Undo
                </button>
              </div>
            </div>
          ))}
          <button type="button" className={s.gate} role="switch" aria-checked={verified} onClick={() => setVerified(!verified)}>
            <span>{creator.devon}<small>W-9 / W-8BEN verified</small></span>
          </button>
        </div>
      </div>
      <p className={s.note}>Cadence Ops builds and exports the payout file. Your agency sends the money through Wise or Dots.</p>
    </section>
  );
}
