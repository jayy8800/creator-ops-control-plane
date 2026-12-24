import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import IntegrationMark from "@/components/IntegrationMark";
import BeforeAfter from "@/components/landing/BeforeAfter";
import Faq, { questions } from "@/components/landing/Faq";
import Reveal from "@/components/landing/Reveal";
import { description, headline, title } from "@/components/landing/metadata";
import MotionStory from "@/components/landing/MotionStory";
import ProofStage from "@/components/landing/ProofStage";
import LandingNav from "@/components/landing/LandingNav";
import LandingMenu from "@/components/LandingMenu";
import s from "./landing.module.css";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Cadence Ops", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: questions.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export const viewport = { themeColor: "#ffffff", colorScheme: "light" };

const integrations = [
  ["slack", "Slack", "14 review alerts sent"],
  ["discord", "Discord", "Creator status updates live"],
  ["airtable", "Airtable", "28 approved clips synced"],
  ["wise", "Wise & Dots", "Last batch CSV: 12 creators ready"],
] as const;

function Brand() {
  return (
    <Link href="/" className={s.brand} translate="no">
      <span className={s.brandMark} aria-hidden="true">
        <Image src="/cadence.svg" alt="" width={16} height={16} />
      </span>
      Cadence Ops
    </Link>
  );
}

function SectionLinks() {
  return (
    <>
      <a href="#how">How it works</a>
      <a href="#before-after">Before &amp; after</a>
      <a href="#faq">FAQ</a>
    </>
  );
}

function Actions() {
  return (
    <div className={s.actions}>
      <Link href="/signup" className={s.primary}>Create agency workspace <ArrowRight size={18} aria-hidden /></Link>
      <a href="#how" className={s.secondary}>See a payout close</a>
    </div>
  );
}

export default function LandingPage() {
  return (
    <Reveal className={s.page}>
      <a className={s.skip} href="#main">Skip to content</a>
      <LandingNav>
        <div className={s.wrap}>
          <Brand />
          <nav aria-label="Main" className={s.desktopLinks}>
            <SectionLinks />
          </nav>
          <div className={s.account}>
            <Link href="/login">Sign in</Link>
            <div className={s.workspace}><Link href="/signup" className={s.primary}>Create agency workspace</Link></div>
            <LandingMenu><SectionLinks /></LandingMenu>
          </div>
        </div>
      </LandingNav>
      <main id="main">
        <div className={`${s.wrap} ${s.hero}`}>
          <h1>Stop chasing duplicate clips, <span className={s.nowrap}>W-9s,</span> and payout spreadsheets.</h1>
          <p className={s.intro}>
            One workspace for UGC and creator agencies to onboard creators, flag duplicate uploads, run daily clip QA, hold missing W-9s, and export clean Wise or Dots payout files.
          </p>
          <Actions />
        </div>
        <div id="proof-stage-slot"><ProofStage /></div>
        <section id="stack" className={`${s.wrap} ${s.integrations}`} aria-labelledby="stack-title">
          <div><h2 id="stack-title">Works with your existing stack</h2><span>Sample data</span></div>
          <ul>
            {integrations.map(([mark, name, activity]) => (
              <li key={mark}>
                <strong><IntegrationMark name={mark} />{mark === "wise" && <IntegrationMark name="dots" />}{name}</strong>
                {activity}
              </li>
            ))}
          </ul>
        </section>
        <MotionStory />
        <BeforeAfter className={s.wrap} />
        <Faq className={s.wrap} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
        <section id="get-started" className={`${s.wrap} ${s.end}`} aria-labelledby="closing-title">
          <h2 id="closing-title">Close every payout run with nothing to double check.</h2>
          <p className={s.intro}>Keep Slack, Discord, and Airtable. Load sample agency data in one click and walk a clip from upload to payout CSV.</p>
          <Link href="/signup" className={s.primary} data-skip-reveal>
            Create agency workspace <ArrowRight size={18} aria-hidden />
          </Link>
        </section>
      </main>
      <footer className={s.wrap}>
        <div className={s.footerBrand}>
          <Brand />
          <p>Operated by Jasmeet (Jay) Singh in Ontario, Canada. Cadence Ops exports payout files for Wise and Dots; your agency sends the transfers.</p>
          <p>© 2026 Cadence Ops</p>
        </div>
        <nav aria-label="Product">
          <strong>Product</strong>
          <SectionLinks />
          <Link href="/guides">Guides</Link>
          <Link href="/changelog">Changelog</Link>
        </nav>
        <nav aria-label="Creators">
          <strong>Creators</strong>
          <Link href="/submit">Submit a clip</Link>
          <Link href="/portal" prefetch={false}>Creator portal</Link>
        </nav>
        <nav aria-label="Account">
          <strong>Account</strong>
          <Link href="/login">Sign in</Link>
          <Link href="/signup">Create agency workspace</Link>
        </nav>
        <nav aria-label="Legal">
          <strong>Legal</strong>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </footer>
    </Reveal>
  );
}
