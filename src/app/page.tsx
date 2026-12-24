import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Plus } from "lucide-react";
import { Demo, LandingMotion } from "@/components/landing/Demo";
import { description, headline, title } from "@/components/landing/metadata";
import s from "./landing.module.css";

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Cadence Ops", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const questions = [
  ["Can I manage several handles for one creator?",
    "Yes. A creator enters a primary handle and platform on the onboarding form. Your agency can link more TikTok, Instagram and YouTube accounts to the same creator in Roster."],
  ["What counts as a duplicate?",
    "Cadence Ops flags exact file matches, even when the filename changes. You review the match in Daily QA and decide whether to reject it. Re-edited clips can have different fingerprints."],
  ["How does view tracking work?",
    "Posts & Views needs a linked post and a configured provider for its platform. Scheduled refreshes also require a sync job. For campaigns with performance rules, saving a payout draft locks the eligible view counts used to calculate pay."],
  ["Who checks the tax forms?",
    "Your agency verifies the paperwork and records W-9, W-8BEN or W-8BEN-E status. Choosing a form during onboarding does not verify it. Creators on tax hold stay out of the CSV."],
  ["Does Cadence Ops send payments?",
    "Your agency approves the batch, downloads a Wise or Dots CSV and sends the transfers through that provider. Cadence Ops charges a 0% payout fee. Your payment provider may charge its own fees."],
  ["Can I send review updates to my team?",
    "Connect Slack, Discord or Airtable to share review decisions after the eight-second undo window. You can retry failed deliveries in Connections."],
];

const faq = {
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: questions.map(([name, text]) => ({
    "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
  })),
};

function Brand() {
  return <Link href="/" className={s.brand} translate="no">
    <Image src="/cadence.svg" alt="" width={26} height={26} />Cadence Ops
  </Link>;
}

function Signup() {
  return <Link href="/signup" className={s.primary}>Create agency workspace <ArrowRight size={17} aria-hidden /></Link>;
}

export default function LandingPage() {
  return (
    <LandingMotion>
      <div className={s.page}>
        <a className={s.skip} href="#main">Skip to content</a>
        <header className={s.header}>
          <div className={s.wrap}>
            <Brand />
            <nav aria-label="Main">
              <a href="#workflow">How it works</a>
              <Link href="/guides">Guides</Link>
              <a href="#faq">FAQ</a>
            </nav>
            <div className={s.account}><Link href="/login">Sign in</Link><Signup /></div>
          </div>
        </header>
        <main id="main" className={s.wrap}>
          <div className={s.hero}>
            <h1>{headline}</h1>
            <p>{description}</p>
            <div className={s.actions}>
              <Signup />
              <a href="#hero-desk">Try live payout desk <ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>
          <Demo />
          <section id="faq" className={s.faq} aria-labelledby="questions">
            <h2 id="questions">Frequently asked questions</h2>
            <div>{questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<Plus size={19} aria-hidden /></summary>
                <p>{answer}</p>
              </details>
            ))}</div>
          </section>
          <section className={s.end}>
            <h2>Take your first batch from review to payout.</h2>
            <p>Load sample data or bring your own roster. Your agency stays in control of the transfers.</p>
            <Signup />
          </section>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
        </main>
        <footer className={s.wrap}>
          <div><Brand /><p>Operated by Jasmeet (Jay) Singh in Ontario, Canada.</p></div>
          <nav aria-label="Product">
            <a href="#workflow">How it works</a><Link href="/guides">Guides</Link><Link href="/changelog">Changelog</Link>
          </nav>
          <nav aria-label="Creators"><Link href="/submit">Submit a clip</Link><Link prefetch={false} href="/portal">Creator portal</Link></nav>
          <nav aria-label="Legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
        </footer>
      </div>
    </LandingMotion>
  );
}
