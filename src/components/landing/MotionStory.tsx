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
    "Creators submit their profile, primary handle, and tax form details in one link, with extra handles linked on Creator Detail. Repeat video files get flagged automatically at intake before anyone reviews or pays twice."],
  ["Clip Review", "Review vertical clips without digging through DMs.",
    "Watch portrait drafts in one queue, request fixes with a clear note, or approve to queue Slack, Discord, and Airtable updates after an 8-second undo window."],
  ["Posts & Views", "Keep approved posts ready for view tracking.",
    "Log approved post URLs by campaign and handle in one table, flag missing or privated links early, and connect your view sync provider when you are ready to track performance alongside payouts."],
  ["Payout Close", "Verify tax forms and export one clean payout file.",
    "Before each payout run, lock counts and calculate base pay, milestones, and CPM caps in exact cents. Creators missing a W-9 or W-8BEN stay held out of the Wise or Dots CSV automatically, and cleared creators check their own portal."],
] as const;

function Intake() {
  return (
    <>
      <div className={s.intake}>
        <b><Link2 size={16} aria-hidden />Creator onboarding</b>
        <span>Primary handle · TikTok · {creator.kai}</span>
        <span>W-9 status · Verified</span>
      </div>
      <Roster compact />
      <div className={s.proof}>
        <p><Fingerprint size={16} aria-hidden />Verified file fingerprint</p>
        <strong>Duplicate clip flagged · $150 double-pay prevented</strong>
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
                <span className={s.eyebrow}>{name}</span>
                <h2>{title}</h2>
                <p>{body}</p>
                {index === 3 && <p className={s.note}>Cadence Ops builds and checks the payout file. Your agency sends the transfers through Wise or Dots.</p>}
              </div>
              {pinned && <nav aria-label="Payout workflow">
                {beats.map(([label], i) => (
                  <button type="button" aria-current={index === i ? "step" : undefined} key={label}
                    onClick={() => jump(i)}>{label}</button>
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
