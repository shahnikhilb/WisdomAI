import { AlertTriangle, FileWarning, ShieldCheck, Siren } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/server/session";
import { listDocuments, listSecurityEvents } from "@/lib/server/storage";
import { formatDate } from "@/lib/utils";

const riskStyles: Record<string, string> = {
  low: "bg-sage/12 text-sage",
  medium: "bg-saffron/18 text-ink",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800"
};

export default async function SecurityPage() {
  const user = await getCurrentUser();
  const events = user ? await listSecurityEvents(user.id) : [];
  const documents = user ? await listDocuments(user.id) : [];
  const quarantined = documents.filter((document) => document.status === "quarantined").length;
  const highRisk = events.filter((event) => event.riskLevel === "high" || event.riskLevel === "critical").length;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">WisdomAI Trust Layer</p>
        <h1 className="mt-2 text-4xl font-black">Quarantine Mode for Poisoned Books</h1>
        <p className="mt-3 max-w-3xl text-ink/65">
          A Lobster Trap-inspired inspection layer scans extracted document text before chunking or embedding. High-risk prompt injection, exfiltration, and credential-leak attempts are quarantined before they can enter RAG.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Stat icon={<ShieldCheck size={20} />} label="Total scans" value={events.length} />
          <Stat icon={<FileWarning size={20} />} label="Quarantined documents" value={quarantined} />
          <Stat icon={<Siren size={20} />} label="High-risk findings" value={highRisk} />
        </div>

        <section className="glass mt-8 rounded-xl p-5">
          <div className="mb-5 flex items-center gap-2">
            <AlertTriangle size={20} />
            <h2 className="text-xl font-black">Recent audit events</h2>
          </div>
          <div className="grid gap-4">
            {events.map((event) => (
              <article key={event.id} className="rounded-xl border border-ink/8 bg-white/75 p-5">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                  <div>
                    <h3 className="text-lg font-black">{event.documentTitle}</h3>
                    <p className="mt-1 text-sm font-semibold text-ink/55">{formatDate(event.timestamp)} · Detected intent: {event.detectedIntent}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-black uppercase ${riskStyles[event.riskLevel] ?? riskStyles.low}`}>
                      {event.riskLevel} · {event.riskScore}/100
                    </span>
                    <span className="rounded-full bg-ink px-3 py-1 text-xs font-black uppercase text-white">{event.finalActionTaken}</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {event.triggeredRules.length ? event.triggeredRules.map((rule) => (
                    <span key={rule} className="rounded-full bg-saffron/15 px-3 py-1 text-xs font-bold text-ink">{rule}</span>
                  )) : <span className="rounded-full bg-sage/12 px-3 py-1 text-xs font-bold text-sage">No risky rules triggered</span>}
                </div>
                {event.findings.length > 0 && (
                  <div className="mt-4 grid gap-3">
                    {event.findings.map((finding) => (
                      <div key={`${event.id}-${finding.ruleId}`} className="rounded-lg bg-ivory p-4">
                        <p className="text-sm font-black">{finding.label}</p>
                        <p className="mt-2 text-sm leading-6 text-ink/65">{finding.evidence}</p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
            {!events.length && (
              <div className="rounded-xl border border-dashed border-ink/15 bg-white/55 p-10 text-center">
                <h2 className="text-2xl font-black">No scans yet</h2>
                <p className="mt-2 text-ink/60">Upload a normal or poisoned demo text to populate the regulator-readable audit trail.</p>
              </div>
            )}
          </div>
        </section>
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
