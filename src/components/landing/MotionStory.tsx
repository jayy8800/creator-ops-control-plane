"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Check, Copy, FileVideo, Link2, Users } from "lucide-react";
import { hookHash } from "./clipHashes";
import { sampleClips } from "./sampleDesk";
import s from "./MotionStory.module.css";

const beats = [
  ["Roster", "Creators start with one handle. Link their other TikTok, Instagram and YouTube accounts to the same profile. An exact file match flags a repeat upload for review."],
  ["Daily QA", "Use J and K to move between clips, Space to pause and F to focus a note. Approve a draft or ask for changes. You get eight seconds to undo a decision."],
  ["Posts & Views", "View tracking needs a linked post and a configured provider. When you save a draft, eligible view counts lock against the campaign’s performance rules."],
  ["Payout Close", "Missing W-9 or W-8BEN paperwork can put a creator on hold. Approve the batch and export only cleared recipients. Your agency sends the transfers."],
] as const;

function Roster() {
  return <div className={s.data}>
    <h3><Users size={18} aria-hidden />@devon.ugc</h3>
    {["TikTok", "Instagram", "YouTube"].map((name, i) => (
      <div key={name}><span>{name}</span><b>{["@devon.ugc", "@devon.studio", "@devonshorts"][i]}</b><Check size={16} aria-label="Linked" /></div>
    ))}
    <h3><FileVideo size={18} aria-hidden />Upload check</h3>
    {sampleClips.map(row => <div key={row.file}><span>{row.file}</span><code>fp:{hookHash}</code></div>)}
    <p className={s.flag}><Copy size={15} aria-hidden />Exact file match flagged for review</p>
  </div>;
}

function Posts() {
  return <div className={s.data}>
    <h3><Link2 size={18} aria-hidden />@devon.ugc · TikTok</h3>
    <div><span>Post views</span><code>48,200</code></div>
    <div><span>Milestone reached</span><code>40,000 views</code></div>
    <h3>Campaign payout rule</h3>
    <div><span>Approved clip</span><code>$150.00</code></div>
    <div><span>View milestone</span><code>+ $100.00</code></div>
    <div className={s.total}><b>Eligible on approval</b><code>$250.00</code></div>
    <p>Sample counts with a provider connected.</p>
  </div>;
}

const ease = [0.23, 1, 0.32, 1] as const;

export default function MotionStory({ review, ledger }: { review: ReactNode; ledger: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const [pinned, setPinned] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 64px", "end end"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const step = useTransform(scrollYProgress, n => Math.max(0, Math.min(3, Math.floor(n * 4))));
  useMotionValueEvent(step, "change", n => { if (pinned) setCurrent(n); });

  useEffect(() => {
    const media = matchMedia("(min-width: 960px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)");
    function sync() {
      setPinned(media.matches);
      if (media.matches) setCurrent(step.get());
    }
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [step]);

  function choose(index: number) {
    if (!pinned) return setCurrent(index);
    const { top, height } = track.current!.getBoundingClientRect();
    scrollTo({ top: scrollY + top - 64 + (height - innerHeight + 64) * (index + 0.25) / 4, behavior: "instant" });
  }

  return (
    <section id="workflow" ref={track} className={s.story} aria-labelledby="flow-title">
      <div className={s.pin}>
        <div className={s.copy}>
          <h2 id="flow-title">From first upload to payout close.</h2>
          <div className={s.steps} role="group" aria-label="Workflow steps">
            {pinned && <span className={s.track}><motion.span style={{ scaleY }} /></span>}
            {beats.map(([name], i) => (
              <button key={name} aria-pressed={current === i} onClick={() => choose(i)} aria-controls="flow-frame">
                {current === i && <motion.span layoutId="active-step" transition={{ duration: reduced ? 0 : .22, ease }} />}
                <b>{name}</b>
              </button>
            ))}
          </div>
          <p>{beats[current][1]}</p>
        </div>
        <div id="flow-frame" className={s.frame}>
          <div className={s.bar}><b>{beats[current][0]}</b>Sample data</div>
          <div className={s.body}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={current} data-step={current}
                initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -8, pointerEvents: "none" }}
                transition={{ duration: reduced ? 0 : .22, ease }}>
                {[<Roster key="roster" />, review, <Posts key="posts" />, ledger][current]}
              </motion.div>
            </AnimatePresence>
          </div>
          {current === 3 && <p>0% payout fee from Cadence Ops. Provider fees may apply.</p>}
        </div>
      </div>
    </section>
  );
}
