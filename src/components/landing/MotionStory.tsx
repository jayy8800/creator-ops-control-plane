"use client";

import { useEffect, useRef, useState } from "react";
import { Fingerprint, Link2 } from "lucide-react";
import { storyStops } from "./motion";
import { DemoLedger } from "./DemoLedger";
import { Player, ReviewControls } from "./ProofStage";
import { Roster, Posts } from "./PreviewRows";
import { creator } from "./samplePayouts";
import s from "./MotionStory.module.css";

const beats = [
  ["Intake to Roster", "One intake link fills your roster cleanly.",
    "Creators submit their profile, tax form type, and multiple TikTok, Instagram, or YouTube handles once. Repeat video uploads get flagged at intake before anyone wastes time reviewing or paying twice."],
  ["Clip Review", "Review vertical clips without digging through DMs.",
    "Watch portrait drafts in one queue, request fixes with a clear note, or approve to queue Slack, Discord, and Airtable updates after an 8-second undo window."],
  ["Live Posts & Views", "Track live views across every creator handle.",
    "Scheduled syncs and manual refreshes keep YouTube, TikTok, and Instagram view counts in one table, flagging stalled 0 to 200 view posts early instead of discovering them in a broken spreadsheet."],
  ["One-click Payout Lock", "Lock views once and export one clean payout file.",
    "Before each payout run, lock live view counts and calculate base pay, milestones, and CPM caps in exact cents. Creators missing a W-9 or W-8BEN stay held out of the Wise or Dots CSV automatically, and cleared creators check their own portal."],
] as const;

function Intake() {
  return (
    <>
      <div className={s.intake}>
        <b><Link2 size={16} aria-hidden />Creator onboarding</b>
        <span>TikTok · {creator.kai}</span><span>Instagram · {creator.kai}</span>
      </div>
      <Roster compact />
      <div className={s.proof}>
        <p><Fingerprint size={16} aria-hidden />Verified file fingerprint</p>
        <strong>Duplicate clip caught · $150 double-pay blocked</strong>
      </div>
    </>
  );
}

function Stage({ index }: { index: number }) {
  return (
    <div className={s.stage} data-beat={index + 1}>
      <div className={s.label}><b>{beats[index][0]}</b>Sample data</div>
      {index === 0 && <Intake />}
      {index === 1 && <div className={s.review}><Player compact /><ReviewControls compact /></div>}
      {index === 2 && <Posts />}
      {index === 3 && <DemoLedger portal />}
    </div>
  );
}

const desktop = "(min-width: 960px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";
const header = 64;
const number = (index: number) => String(index + 1).padStart(2, "0");

export default function MotionStory() {
  const track = useRef<HTMLElement>(null);
  const [pinned, setPinned] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const media = matchMedia(desktop);
    const section = track.current!;
    function update() {
      if (!media.matches) return;
      const { top, height } = section.getBoundingClientRect();
      const progress = (header - top) / Math.max(1, height - innerHeight + header);
      setBeat(storyStops.reduce((current, stop, i) => progress >= stop ? i : current, 0));
    }
    function sync() {
      setPinned(media.matches);
      update();
    }
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  function jump(index: number) {
    const { top, height } = track.current!.getBoundingClientRect();
    scrollTo({ top: scrollY + top - header + Math.max(1, height - innerHeight + header) * (storyStops[index] + 0.01), behavior: "instant" });
  }

  return (
    <section ref={track} id="how" className={s.story} data-current={beat + 1} aria-label="From intake to payout close">
      <div className={s.pin}>
        {beats.map(([name, title, body], index) => pinned && index !== beat ? null : (
          <article className={s.beat} key={pinned ? "active" : name}>
            <div>
              <div className={s.copySlot} key={index}>
                <h2>{title}</h2>
                <p>{body}</p>
                {index === 3 && <p className={s.note}>Cadence Ops builds and checks the payout file. Your agency sends the transfers through Wise or Dots.</p>}
              </div>
              {pinned && <nav aria-label="Payout workflow">
                {beats.map(([label], i) => (
                  <button type="button" aria-current={index === i ? "step" : undefined} key={label}
                    aria-label={number(i) + " " + label} onClick={() => jump(i)}>{number(i)}</button>
                ))}
              </nav>}
            </div>
            <Stage key={index} index={index} />
          </article>
        ))}
      </div>
    </section>
  );
}
