import Link from "next/link";
import { BookOpenCheck, CheckCircle2, ShieldCheck } from "lucide-react";

const features = [
  "Research across up to 10 uploaded PDFs",
  "Multilingual questions and answers",
  "Answers grounded only in selected books",
  "Source references and chat history",
  "Poisoned-book quarantine scanning"
];

export function PricingCard() {
  return (
    <div className="glass overflow-hidden rounded-xl shadow-glow">
      <div className="border-b border-ink/8 bg-ink p-6 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-saffron">Starter Research</p>
            <h2 className="mt-2 text-3xl font-black">WisdomAI Monthly</h2>
          </div>
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-white/10">
            <BookOpenCheck size={24} />
          </div>
        </div>
        <div className="mt-6 flex items-end gap-2">
          <span className="text-6xl font-black">$5</span>
          <span className="pb-2 text-lg font-bold text-white/70">/ month</span>
        </div>
        <p className="mt-3 text-sm font-semibold text-white/68">Built for students, seekers, and small research groups exploring wisdom texts.</p>
      </div>
      <div className="p-6">
        <div className="mb-5 rounded-lg bg-saffron/15 p-4">
          <p className="flex items-center gap-2 text-sm font-black text-ink">
            <ShieldCheck size={18} /> Includes research for up to 10 PDFs
          </p>
        </div>
        <div className="grid gap-3">
          {features.map((feature) => (
            <p key={feature} className="flex gap-3 text-sm font-semibold text-ink/72">
              <CheckCircle2 className="shrink-0 text-sage" size={18} />
              {feature}
            </p>
          ))}
        </div>
        <Link href="/login" className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white">
          Start with demo
        </Link>
        <p className="mt-3 text-center text-xs font-semibold text-ink/45">Payment checkout is ready to connect after hackathon demo.</p>
      </div>
    </div>
  );
}
