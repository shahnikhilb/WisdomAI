import Link from "next/link";
import { MessageCircle, Plus, ShieldAlert, Sparkles, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DocumentStatusPill } from "@/components/document-status";
import { getCurrentUser } from "@/lib/server/session";
import { listDocuments, listMessages } from "@/lib/server/storage";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const documents = user ? await listDocuments(user.id) : [];
  const messages = user ? await listMessages(user.id) : [];
  const ready = documents.filter((document) => document.status === "ready").length;
  const quarantined = documents.filter((document) => document.status === "quarantined").length;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">Dashboard</p>
            <h1 className="mt-2 text-4xl font-black">Welcome back, {user?.name?.split(" ")[0] ?? "Seeker"}</h1>
            <p className="mt-3 max-w-2xl text-ink/65">Your private library turns uploaded wisdom texts into source-grounded multilingual companions.</p>
          </div>
          <Link href="/upload" className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white shadow-glow">
            <Plus size={18} /> Upload new book
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <Stat label="Total uploaded books" value={documents.length} icon={<UploadCloud size={20} />} />
          <Stat label="Books ready for Q&A" value={ready} icon={<Sparkles size={20} />} />
          <Stat label="Recent questions" value={messages.length} icon={<MessageCircle size={20} />} />
          <Stat label="Quarantined books" value={quarantined} icon={<ShieldAlert size={20} />} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="glass rounded-xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">Recent books</h2>
              <Link href="/library" className="text-sm font-bold text-sage">View library</Link>
            </div>
            <div className="grid gap-3">
              {documents.slice(0, 4).map((document) => (
                <div key={document.id} className="flex items-center justify-between gap-4 rounded-lg bg-white/70 p-4">
                  <div>
                    <p className="font-bold">{document.title}</p>
                    <p className="mt-1 text-sm text-ink/55">{formatDate(document.createdAt)} · {document.chunkCount} chunks</p>
                  </div>
                  <DocumentStatusPill status={document.status} />
                </div>
              ))}
              {!documents.length && <Empty text="Upload your first public-domain wisdom text to start the demo." />}
            </div>
          </section>

          <section className="glass rounded-xl p-5">
            <h2 className="text-xl font-black">Recent questions</h2>
            <div className="mt-4 grid gap-3">
              {messages.slice(0, 5).map((message) => (
                <div key={message.id} className="rounded-lg bg-white/70 p-4">
                  <p className="line-clamp-2 font-semibold">{message.question}</p>
                  <p className="mt-2 text-xs font-bold uppercase text-ink/45">{message.answerLanguage} · {message.confidence} confidence</p>
                </div>
              ))}
              {!messages.length && <Empty text="Your grounded Q&A history will appear here." />}
            </div>
            <Link href="/ask" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-saffron px-5 py-3 font-bold text-ink">
              Continue asking <MessageCircle size={18} />
            </Link>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="glass rounded-xl p-5">
      <div className="mb-5 grid h-10 w-10 place-items-center rounded-lg bg-ink text-white">{icon}</div>
      <p className="text-4xl font-black">{value}</p>
      <p className="mt-1 text-sm font-semibold text-ink/60">{label}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-lg border border-dashed border-ink/15 bg-white/45 p-6 text-center text-sm font-semibold text-ink/55">{text}</div>;
}
