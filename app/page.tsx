import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Globe2, Languages, Lock, Sparkles } from "lucide-react";
import { SecondaryLink } from "@/components/button";
import { PricingCard } from "@/components/pricing-card";

const steps = ["Upload a wisdom text", "WisdomAI creates a private knowledge index", "Ask questions in any language", "Get detailed answers from the selected book only"];
const values = ["Makes ancient knowledge accessible", "Supports multilingual learning", "Reduces dependency on difficult original language", "Preserves authenticity through source-grounded answers", "Helps young people explore ethics, purpose, non-violence, stress, decision-making, and life questions"];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3 font-bold">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-white"><BookOpen size={20} /></span>
          WisdomAI
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/pricing" className="hidden text-sm font-bold text-ink/70 hover:text-ink sm:inline">Pricing</Link>
          <Link href="/login" className="rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white">Sign in</Link>
        </div>
      </nav>

      <section className="soft-grid relative px-6 pb-20 pt-12">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-4 py-2 text-sm font-bold text-ink/70">
              <Sparkles size={16} className="text-saffron" /> Gemini-ready multilingual RAG
            </div>
            <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-normal text-ink md:text-7xl">
              Reviving Ancient Wisdom with AI
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-8 text-ink/70">
              Upload wisdom texts, ask questions in any language, and receive answers grounded only in the selected book.
            </p>
            <p className="mt-5 max-w-2xl text-base leading-7 text-ink/62">
              WisdomAI revives ancient wisdom with AI by transforming uploaded books into multilingual question-answering companions. Ask modern questions in any language and receive detailed answers grounded only in the selected text.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-6 py-4 font-bold text-white shadow-glow">
                Sign in with Google <ArrowRight size={18} />
              </Link>
              <SecondaryLink href="/dashboard">View Demo</SecondaryLink>
              <SecondaryLink href="/pricing">See Pricing</SecondaryLink>
            </div>
          </div>
          <div className="glass rounded-xl p-5 shadow-glow">
            <div className="rounded-lg bg-ink p-5 text-white">
              <div className="mb-8 flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">Selected book only</span>
                <Lock size={18} />
              </div>
              <p className="text-sm text-white/60">Question</p>
              <p className="mt-2 text-2xl font-bold">What does this text teach about anger?</p>
              <div className="mt-6 rounded-lg bg-white/10 p-4">
                <p className="mb-2 text-sm font-bold text-saffron">Answer in Gujarati</p>
                <p className="font-[var(--font-devanagari)] leading-7 text-white/90">આ ગ્રંથના ઉલ્લેખિત ભાગોમાં ક્રોધને આત્મ-નિયંત્રણ અને કરુણા દ્વારા શાંત કરવાની દિશા દર્શાવવામાં આવી છે.</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-white/10 p-3"><Languages size={18} /> 13 languages</div>
                <div className="rounded-lg bg-white/10 p-3"><Globe2 size={18} /> Source citations</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-16 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <h2 className="text-3xl font-black">How it works</h2>
          <p className="mt-3 text-ink/65">A private path from manuscript to multilingual guidance.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {steps.map((step, index) => (
            <div className="glass rounded-xl p-5" key={step}>
              <span className="text-sm font-black text-saffron">0{index + 1}</span>
              <p className="mt-3 text-lg font-bold">{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-ink/8 bg-white/55 px-6 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-black">Why WisdomAI</h2>
            <div className="mt-6 grid gap-3">
              {values.map((value) => (
                <p key={value} className="flex gap-3 rounded-lg bg-white/75 p-4 font-semibold text-ink/75"><CheckCircle2 className="shrink-0 text-sage" size={20} /> {value}</p>
              ))}
            </div>
          </div>
          <div className="glass rounded-xl p-7">
            <h2 className="text-3xl font-black">Trust and accuracy</h2>
            <p className="mt-4 text-lg leading-8 text-ink/70">Answers are grounded in uploaded documents, use no outside knowledge by default, and show references from the selected book. The core product rule is simple: if the selected text does not support the answer, WisdomAI refuses gracefully.</p>
          </div>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_0.85fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">Pricing</p>
            <h2 className="mt-3 text-4xl font-black">One calm plan for serious research</h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-ink/68">
              WisdomAI starts at $5/month and covers research across up to 10 PDFs, with multilingual answers, citations, and the trust-layer protections built into the demo.
            </p>
          </div>
          <PricingCard />
        </div>
      </section>
    </main>
  );
}
