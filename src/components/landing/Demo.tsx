"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Check, CircleCheck, Copy, Download, FileLock2, Film, Pause, Play, RotateCcw, Wallet } from "lucide-react";
import { MotionConfig, motion, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { queueShortcut } from "@/lib/qa-queue";
import { dollars, held, sampleBatch, sampleClips, sampleCsv } from "./sampleDesk";
import MotionStory from "./MotionStory";
import s from "./Demo.module.css";

export function LandingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

function useApproval() {
  const [state, setState] = useState<"review" | "undo" | "ready">("review");
  useEffect(() => {
    if (state !== "undo") return;
    const timeout = window.setTimeout(() => setState("ready"), 8000);
    return () => clearTimeout(timeout);
  }, [state]);
  return { approved: state !== "review", undoable: state === "undo",
    approve: () => setState("undo"), reset: () => setState("review") };
}

type Approval = ReturnType<typeof useApproval>;

function ReadyAmount({ total }: { total: number }) {
  const reduced = useReducedMotion();
  const amount = useSpring(total, { stiffness: 320, damping: 36, restDelta: 0.5 });
  const [shown, setShown] = useState(total);
  useMotionValueEvent(amount, "change", value => setShown(Math.round(value)));
  useEffect(() => {
    if (reduced) amount.jump(total);
    else amount.set(total);
  }, [amount, reduced, total]);
  return <strong className={s.amount}>{dollars(reduced ? total : shown)}</strong>;
}

const clock = (n: number) => "0:" + String(Math.floor(n)).padStart(2, "0");

function Review({ approval, story = false }: { approval: Approval; story?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const note = useRef<HTMLInputElement>(null);
  const [index, select] = useState(0);
  const [notes, setNotes] = useState(["", ""]);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const clip = sampleClips[index];
  const source = story && !index ? "/demo/clips/packing" : clip.src;
  const { approved, undoable, approve, reset } = approval;

  function toggle() {
    const player = video.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => {});
    else player.pause();
  }

  useEffect(() => {
    const player = video.current!;
    // Cached metadata and media errors can arrive before hydration.
    setTime(player.currentTime);
    setLength(Number.isFinite(player.duration) ? player.duration : 0);
    setPlaying(!player.paused);
    setFailed(Boolean(player.error));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
      else if (!preference.matches) player.play().catch(() => {});
    });
    const pause = () => { if (preference.matches) player.pause(); };
    observer.observe(player);
    preference.addEventListener("change", pause);
    return () => {
      preference.removeEventListener("change", pause);
      observer.disconnect();
      player.pause();
    };
  }, [source, retry]);

  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      const el = event.target as HTMLElement;
      if (!root.current || !video.current) return;
      const rect = root.current.getBoundingClientRect();
      if (rect.bottom < 120 || rect.top > window.innerHeight - 80 ||
          event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey ||
          el.isContentEditable || el.closest("input,textarea,select,dialog")) return;
      const key = queueShortcut(event, el);
      if (key === "j" || key === "k") {
        select(i => (i + (key === "j" ? 1 : -1) + sampleClips.length) % sampleClips.length);
      } else if (story && key === "f") {
        note.current?.focus();
      } else if (event.key === " " && !el.closest("a,summary,button:not([data-clip])")) {
        toggle();
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const v = video.current;
        v.currentTime = Math.max(0, v.currentTime + (event.key === "ArrowRight" ? 1 : -1));
      } else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [story]);

  return (
    <div className={s.review} ref={root}>
      <div className={s.monitor}>
        <video key={source + retry} ref={video} src={source + ".mp4"} poster={source + ".jpg"}
          muted playsInline loop aria-label={"Sample clip by " + clip.handle}
          onLoadedMetadata={e => setLength(e.currentTarget.duration)}
          onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onError={() => setFailed(true)} onClick={toggle} />
        {failed ? <button className={s.retry} onClick={() => setRetry(n => n + 1)}>Retry video</button> :
          <div className={s.transport}>
            <button aria-label={playing ? "Pause clip" : "Play clip"} onClick={toggle}>
              {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </button>
            <input aria-label="Seek clip" type="range" value={time} min={0} max={length || 1}
              disabled={!length} step="any" onChange={e => { video.current!.currentTime = Number(e.target.value); }} />
            <span>{clock(time)}</span>
          </div>}
      </div>
      <div className={s.queue}>
        <div className={s.keys}><kbd>J</kbd><kbd>K</kbd> Navigate <kbd>Space</kbd> Play / pause</div>
        <div className={s.choices} role="group" aria-label="Review queue">
          {sampleClips.map((row, i) => (
            <button key={row.handle} data-clip aria-pressed={index === i} onClick={() => select(i)}>
              {index === i && <motion.span className={s.selected} layoutId={story ? "stage-row" : "desk-row"}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }} />}
              <Image unoptimized width={36} height={48} src={(story && !i ? "/demo/clips/packing" : row.src) + ".jpg"} alt="" />
              <span>{row.handle}
                <small className={i ? s.flag : undefined}>
                  {i ? <><Copy size={13} aria-hidden /> Duplicate file flag</> : approved ? <><Check size={14} aria-hidden /> Approved</> : "48.2K views"}
                </small>
              </span>
              {!i && <Play size={14} aria-hidden />}
            </button>
          ))}
        </div>
        {story ? <label className={s.note}>Review note <kbd>F</kbd>
          <input ref={note} placeholder="Add feedback" value={notes[index]}
            onFocus={() => {
              video.current?.pause();
              const stamp = clock(video.current?.currentTime ?? 0);
              setNotes(old => old.map((text, i) => i === index && !text ? stamp + " " : text));
            }}
            onChange={e => {
              const value = e.target.value;
              setNotes(old => old.map((text, i) => index === i ? value : text));
            }} />
        </label> :
          <div className={s.breakdown}>
            {index ? <><p>Exact file match</p><span className={s.flag}>$150 excluded</span></> :
              <><p>Base pay <span>$150</span></p><p>View milestone <span>+ $100</span></p></>}
          </div>}
        {index ? <button className={s.back} onClick={() => select(0)}>Back to Devon</button> :
          approved ? <button className={s.back} onClick={reset}>
            <RotateCcw size={16} aria-hidden />{undoable ? "Undo approval" : "Reset sample"}
          </button> :
            <button className={s.approve} onClick={approve}><Check size={18} aria-hidden />Approve clip</button>}
      </div>
    </div>
  );
}

function Exports({ approved }: { approved: boolean }) {
  return <div className={s.exports}>
    {(["Wise", "Dots"] as const).map(rail =>
      <a key={rail} download={"cadence-sample-" + rail.toLowerCase() + ".csv"}
        href={"data:text/csv;charset=utf-8," + encodeURIComponent(sampleCsv(rail, approved))}>
        <Download size={16} aria-hidden />{rail} CSV
      </a>
    )}
  </div>;
}

export function Ledger({ approval, closing = false }: { approval: Approval; closing?: boolean }) {
  const { approved, undoable, reset } = approval;
  const toast = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = toast.current;
    if (el && !closing && matchMedia("(max-width: 920px)").matches) {
      const bounds = el.closest("section")?.getBoundingClientRect();
      if (bounds && bounds.bottom > 0 && bounds.top < innerHeight) el.scrollIntoView({ block: "nearest" });
    }
  }, [undoable, closing]);
  const batch = sampleBatch(approved);
  return <div className={s.ledger}>
    <div className={s.money}>
      <p>Ready for CSV</p>
      <div><ReadyAmount total={batch.total} />{approved && <span>+$250.00</span>}</div>
    </div>
    <dl className={s.holds}>
      <div><dt><FileLock2 size={16} aria-hidden />Tax Hold</dt><dd>{dollars(held.cents)}</dd></div>
      <div><dt><Copy size={16} aria-hidden />Duplicate Flagged</dt><dd>1</dd></div>
    </dl>
    <div className={s.entries} aria-live="polite">
      {closing && batch.ready.map(line => (
        <div key={line.handle}><b>{line.handle}</b><small>{line.rail}</small><span>{dollars(line.cents)}</span></div>
      ))}
      {!closing && <motion.div animate={{ y: approved ? [6, 0] : 0, opacity: approved ? [0.6, 1] : 1 }}
        transition={{ duration: 0.22 }}>
        <b>@devon.ugc</b><small data-ready={approved}>{approved ? "Ready" : "In review"}</small><span>$250.00</span>
      </motion.div>}
      <div><b>{held.handle}</b><small data-hold>Tax Hold</small><span>{dollars(held.cents)}</span></div>
    </div>
    {undoable ? <div ref={toast} className={s.toast} role="status">
      <CircleCheck aria-hidden size={17} />Clip approved
      <button onClick={reset}>Undo</button>
    </div> : <Exports approved={approved} />}
  </div>;
}

export function Demo() {
  const approval = useApproval();
  return <>
    <section id="hero-desk" tabIndex={-1} aria-label="QA and payout desk" className={s.desk}>
      <div>
        <h2><Film size={19} aria-hidden />Daily QA <span>Sample data</span></h2>
        <Review approval={approval} />
      </div>
      <div>
        <h2><Wallet size={19} aria-hidden />Payout Close <span>Sample batch</span></h2>
        <Ledger approval={approval} />
      </div>
    </section>
    <MotionStory review={<Review story approval={approval} />} ledger={<Ledger approval={approval} closing />} />
  </>;
}
