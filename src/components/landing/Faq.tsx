import { ChevronDown } from "lucide-react";
import { workspaceTrust } from "./metadata";
import s from "./Faq.module.css";

export const questions = [
  {
    question: "Can I track multiple handles for one creator?",
    answer: "Yes. Creators submit their primary handle through the onboarding link, and your team can link additional TikTok, Instagram, and YouTube handles on Creator Detail. Posts & Views shows the platform, handle, and status for each logged post.",
  },
  {
    question: "How does Posts & Views tracking work?",
    answer: "Log approved post URLs by campaign and creator in one table so nothing gets lost in DMs. When your agency connects view sync provider API keys, you can run scheduled or manual refreshes and lock counts before exporting a payout batch.",
  },
  {
    question: "What happens if a creator's tax form is missing?",
    answer: "The creator stays on hold until your agency verifies the required form. That includes W-9 for US creators and W-8BEN for international individuals. Held creators stay out of the CSV.",
  },
  {
    question: "Who sends the money?",
    answer: "Your agency does. Review the batch, approve it, and download a Wise or Dots CSV. Your team sends the transfers through that provider and marks the batch paid in Cadence Ops.",
  },
  {
    question: "Do I have to stop using Discord and Airtable?",
    answer: "No. When you approve a clip or request a fix, Cadence posts the result to your Discord channel and updates your Airtable table. If a send fails, you can retry it from Connections.",
  },
  {
    question: "Where are creator videos stored, and who can see them?",
    answer: `Videos upload from the creator's browser straight to a private Cloudflare R2 bucket. ${workspaceTrust}`,
  },
  {
    question: "How does Cadence catch duplicate clips?",
    answer: "Every upload gets a unique file fingerprint. If the same file comes in again, even under a new name, Cadence flags it as a duplicate upload so your team spots it before approving or paying twice.",
  },
];

export default function Faq({ className }: { className: string }) {
  return (
    <section id="faq" className={`${className} ${s.section}`} aria-labelledby="faq-heading">
      <h2 id="faq-heading">Questions agency founders ask</h2>
      <div className={s.list} data-faq-list="">
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}<ChevronDown aria-hidden size={18} /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
