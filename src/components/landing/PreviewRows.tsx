"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { creator, money, preview, profiles } from "./samplePayouts";
import s from "./PreviewRows.module.css";

export function Metrics({ items }: { items: [string, string][] }) {
  return <dl className={s.metrics}>
    {items.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}

export function Roster({ compact = false }: { compact?: boolean }) {
  return (
    <div className={s.table}>
      {!compact && <Metrics items={[[money(preview.ready), "Ready"], [money(preview.held), "Auto-held"],
        [money(preview.blocked), "Duplicate flagged"]]} />}
      {profiles.slice(0, compact ? 2 : profiles.length).map(({ handle, email, activity, amount }) => {
        const missing = handle === creator.devon;
        const flagged = handle === creator.lena;
        return (
          <div key={handle} className={s.row}>
            <div>
              <b>{handle}</b>
              <small className={s.email} title={email}>{email}</small>
            </div>
            <div>
              {activity}
              {missing ? <details>
                <summary>Request tax form</summary>
                <small>Draft for {handle}: Please send your W-9 for verification.</small>
              </details> :
                <small className={flagged ? s.blocked : s.ready}>{flagged ? "Flagged at upload" : "Tax form verified · Ready"}</small>}
            </div>
            <strong className={missing ? s.held : flagged ? s.blocked : undefined}>
              {money(amount)}{missing ? " held" : flagged ? " flagged" : ""}
            </strong>
          </div>
        );
      })}
    </div>
  );
}

export function Posts() {
  const [fresh, setFresh] = useState(false);
  return (
    <div className={s.table}>
      <Metrics items={[["42", "Logged posts"], ["1.24M", "Sample views"], ["2", "Stalled (0-200)"]]} />
      <div className={s.toolbar}>
        <span role="status">{fresh ? "Sample refreshed" : "View sync ready (connect API keys)"}</span>
        <button type="button" onClick={() => setFresh(!fresh)}>
          <RefreshCw size={15} aria-hidden />{fresh ? "Reset sample" : "Preview refresh"}
        </button>
      </div>
      {preview.posts.map(({ platform, handle, views }) => (
        <div className={s.row} key={platform}>
          <div><b>{handle}</b><small className={s.platform}>{platform}</small></div>
          <span className={views <= 200 ? s.held : s.ready}>{views <= 200 ? "Stalled" : "Logged"}</span>
          <strong>{(fresh && views <= 200 ? 200 : views).toLocaleString("en-US")} views</strong>
        </div>
      ))}
    </div>
  );
}

export function Clients() {
  const margin = preview.retainer - preview.costs;
  return (
    <div className={s.table}>
      <Metrics items={[[money(preview.retainer), "Monthly retainer"], [money(preview.costs), "Creator costs"],
        [money(margin) + " (" + Math.round(margin / preview.retainer * 100) + "%)", "Margin"]]} />
      <div className={s.toolbar}><span>Q4 Launch</span><span>Cost per clip</span></div>
      {preview.posts.map(({ clip, handle, views, cost }) => (
        <div key={clip} className={s.row}>
          <div><b>{clip}</b><small>{handle}</small></div>
          <span>{views.toLocaleString("en-US")} views</span>
          <strong>{money(cost)}</strong>
        </div>
      ))}
    </div>
  );
}
