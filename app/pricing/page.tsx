import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PricingCard } from "@/components/pricing-card";

export default function PricingPage() {
  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg bg-white/70 px-4 py-2 text-sm font-bold text-ink">
          <ArrowLeft size={16} /> Back to WisdomAI
        </Link>
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[0.9fr_1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">Pricing</p>
            <h1 className="mt-3 text-5xl font-black leading-tight">Simple pricing for grounded wisdom research</h1>
            <p className="mt-5 text-lg leading-8 text-ink/68">
              Start with one affordable monthly plan. Upload up to 10 PDFs, ask questions in any language, and keep answers grounded only in your selected texts.
            </p>
          </div>
          <PricingCard />
        </div>
      </div>
    </main>
  );
}
