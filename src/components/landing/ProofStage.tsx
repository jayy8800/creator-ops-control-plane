"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BarChart3, Building2, Check, CircleCheck, FileCheck2, Maximize, Minimize,
  Pause, Play, ShieldCheck, SquarePlay, Undo2, Users, Video, Wallet } from "lucide-react";
import IntegrationMark from "../IntegrationMark";
import { campaign, creator, hook, packing, portal, status } from "./samplePayouts";
import { DemoLedger, type Review } from "./DemoLedger";
import { Clients, Posts, Roster } from "./PreviewRows";
import { usePlayback } from "./Reveal";
import s from "./ProofStage.module.css";

const sections = [
  ["Daily QA", SquarePlay, "2"],
  ["Roster", Users, "3"],
  ["Posts & Views", BarChart3, null],
  ["Clients", Building2, "1"],
  ["Payouts", Wallet, null],
] as const;
type Tab = typeof sections[number][0];

const timecode = (seconds: number) => "0:" + String(Math.floor(seconds)).padStart(2, "0");

export function Player({ compact = false }: { compact?: boolean }) {
  const src = "/demo/clips/packing";
  const paused = usePlayback();
  const ref = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const manuallyPaused = useRef(false);
  const [full, setFull] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!paused && !manuallyPaused.current) video.play().catch(() => {});
    });
    if (paused) video.pause();
    observer.observe(video);
    if (Number.isFinite(video.duration)) setDuration(video.duration);
    const sync = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", sync);
    };
  }, [paused]);
  function toggle() {
    const video = ref.current;
    if (!video) return;
    manuallyPaused.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }
  return (
    <div className={s.player} ref={frame} data-compact={compact}>
      <div className={s.frame}>
        <video ref={ref} poster={src + ".jpg"} aria-label={packing.title}
          src={src + ".mp4"} muted playsInline loop preload="metadata" onClick={toggle}
          onError={() => setFailed(true)}
          onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onDurationChange={e => setDuration(e.currentTarget.duration)}
          onTimeUpdate={e => setTime(e.currentTarget.currentTime)} />
        {failed ? <p role="status">Video unavailable. Reload to retry.</p> : (
          <div className={s.transport}>
            <button type="button" aria-label={playing ? "Pause video" : "Play video"} onClick={toggle}>
              {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </button>
            <input name="sample-time" aria-label="Seek sample video" type="range" min={0} max={duration} step="any" value={time}
              aria-valuetext={timecode(time)} disabled={!duration}
              style={{ backgroundSize: (duration ? time / duration * 100 : 0) + "% var(--scrubber-h), 100% var(--scrubber-h)" }}
              onChange={e => { if (ref.current) ref.current.currentTime = e.target.valueAsNumber; setTime(e.target.valueAsNumber); }} />
            <span>{timecode(time)}<span> / {timecode(duration)}</span></span>
            <button type="button" aria-label={full ? "Exit fullscreen" : "Fullscreen"} onClick={() => {
              if (full) document.exitFullscreen().catch(() => {});
              else if (frame.current?.requestFullscreen) frame.current.requestFullscreen().catch(() => {});
              else (ref.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.();
            }}>
              {full ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ClipPreviewCard() {
  return (
    <div className={s.clipCard}>
      <div className={s.clipMedia}>
        <Image
          src="/images/creator-clip-sofia.jpg"
          alt="Creator reviewing product hook clip in natural daylight"
          fill
          sizes="(max-width: 767px) 100vw, 440px"
          className={s.clipImage}
          priority
        />
        <span className={s.clipTag}>9:16 Draft · 0:18</span>
      </div>
      <div className={s.clipMeta}>
        <div>
          <b>{hook.file}</b>
          <span>Uploaded 12m ago · No duplicate match</span>
        </div>
        <span className={s.badgeSuccess}><CircleCheck size={14} aria-hidden />Original</span>
      </div>
    </div>
  );
}

export function ReviewControls({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState<Review>(status.review);
  const [remaining, setRemaining] = useState(0);
  const clip = compact ? packing : hook;
  const pending = value === status.review;
  const approved = value === status.approved;
  const delivery = pending ? "Waiting" : !approved ? "Held" : remaining ? "Queued" : "Synced";

  useEffect(() => {
    if (!remaining) return;
    const tick = setTimeout(() => setRemaining(remaining - 1), 1000);
    return () => clearTimeout(tick);
  }, [remaining]);

  function decide(next: Review) {
    setRemaining(next === status.review ? 0 : 8);
    setValue(next);
  }

  return (
    <div className={s.inspector} data-compact={compact}>
      <div className={s.heading}>
        <b>Daily QA</b>
        <span data-status={value}>{value}</span>
      </div>
      <div>
        <p className={s.title}>{clip.title}</p>
        <p>{clip.handle} · {campaign}</p>
      </div>
      {!compact && <div className={s.badges}>
        <span className={s.badgeSuccess}><ShieldCheck size={14} aria-hidden />Original upload</span>
        <span className={s.badgeSuccess}><FileCheck2 size={14} aria-hidden />W-9 Verified</span>
      </div>}
      <div className={s.decisions}>
        {pending ? <>
          <button type="button" className={s.approveBtn} onClick={() => decide(status.approved)}><Check size={16} aria-hidden />Approve</button>
          <button type="button" className={s.holdBtn} onClick={() => decide(status.held)}>Hold</button>
        </> : <button type="button" className={s.holdBtn} onClick={() => decide(status.review)}><Undo2 size={15} aria-hidden />{remaining ? "Undo · " + remaining + "s" : "Review again"}</button>}
      </div>
      {!compact && <div className={s.heading}>
        <span>Payout</span>
        <b data-status={value}>{portal.pending} · {approved ? status.ready : pending ? "Pending" : status.held}</b>
      </div>}
      <div className={s.deliveries} aria-live="polite">
        {(["slack", "discord", "airtable"] as const).map(provider => (
          <div key={provider}>
            <IntegrationMark name={provider} />{provider[0].toUpperCase() + provider.slice(1)}
            <span data-status={delivery}>{delivery}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProofStage() {
  const [tab, setTab] = useState<Tab>("Daily QA");
  return (
    <div className={s.window} role="region" aria-label="Interactive workspace preview">
      <div className={s.rail}>
        <div className={s.agency}>
          <span className={s.agencyIcon}><Video size={15} aria-hidden /></span>
          <div>
            <b>Sample Agency</b>
            <span>Sample data</span>
          </div>
        </div>
        <nav aria-label="Sample workspace">
          {sections.map(([name, Icon, count]) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
              <Icon size={16} aria-hidden />
              <span>{name}</span>
              {count && <em className={s.count}>{count}</em>}
            </button>
          ))}
        </nav>
      </div>
      <div className={s.mainPane}>
        <div className={s.topBar}>
          <div className={s.topBarLeft}>
            <b>{tab === "Payouts" ? "Payout Close" : tab}</b>
            {tab === "Daily QA" && <span className={s.badgeWarning}>Needs review (2)</span>}
          </div>
          <div className={s.topBarChips}>
            <span className={s.badgeSuccess}>$1,240 Ready</span>
            <span className={s.badgeWarning}>$220 W-9 Hold</span>
          </div>
        </div>
        <div className={s.qa} hidden={tab !== "Daily QA"}>
          <ClipPreviewCard />
          <ReviewControls />
        </div>
        {tab === "Daily QA" && (
          <div className={s.payoutStrip} aria-label="Payout close summary">
            <div className={s.payoutRow}>
              <span><b>{creator.kai}</b> · Wise CSV</span>
              <span className={s.badgeSuccess}>$1,240 Ready</span>
            </div>
            <div className={s.payoutRow}>
              <span><b>{creator.maya}</b> · Missing tax form</span>
              <span className={s.badgeWarning}>$220 W-9 Hold</span>
            </div>
          </div>
        )}
        {tab !== "Daily QA" && (
          <div className={s.panel}>
            {tab === "Roster" && <Roster />}
            {tab === "Posts & Views" && <Posts />}
            {tab === "Clients" && <Clients />}
            {tab === "Payouts" && <DemoLedger />}
          </div>
        )}
      </div>
    </div>
  );
}
