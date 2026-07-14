"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DocumentStatusPill } from "@/components/document-status";
import type { WisdomDocument } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import posthog from "posthog-js";

export default function LibraryPage() {
  const [documents, setDocuments] = useState<WisdomDocument[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const response = await fetch("/api/wisdom/documents", { cache: "no-store" });
    const data = await response.json();
    setDocuments(data.documents ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    posthog.capture("document_deleted", { document_id: id });
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    await load();
  }

  async function reprocess(id: string) {
    posthog.capture("document_reprocessed", { document_id: id });
    await fetch(`/api/documents/${id}/reprocess`, { method: "POST" });
    await load();
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">Library</p>
        <h1 className="mt-2 text-4xl font-black">Your uploaded wisdom books</h1>
        <p className="mt-3 max-w-2xl text-ink/65">Every document is isolated to your account and queried only when selected.</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {documents.map((document) => (
            <article key={document.id} className="glass rounded-xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">{document.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-ink/60">{document.description || "No description provided."}</p>
                </div>
                <DocumentStatusPill status={document.status} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <Info label="Uploaded" value={formatDate(document.createdAt)} />
                <Info label="Language" value={document.sourceLanguage || "Unknown"} />
                <Info label="Chunks indexed" value={String(document.chunkCount)} />
                <Info label="File type" value={document.fileType.split("/").pop() || document.fileType} />
              </div>
              {document.statusMessage && <p className="mt-4 rounded-lg bg-white/65 p-3 text-sm font-semibold text-ink/60">{document.statusMessage}</p>}
              <div className="mt-5 flex gap-2">
                {document.status === "quarantined" ? (
                  <span className="flex-1 rounded-lg bg-red-100 px-4 py-3 text-center text-sm font-bold text-red-800">Blocked</span>
                ) : (
                  <Link href={`/ask?documentId=${document.id}`} className="flex-1 rounded-lg bg-ink px-4 py-3 text-center text-sm font-bold text-white">Ask</Link>
                )}
                <button onClick={() => reprocess(document.id)} className="rounded-lg border border-ink/10 bg-white/75 px-3 text-ink" title="Reprocess"><RefreshCw size={18} /></button>
                <button onClick={() => remove(document.id)} className="rounded-lg border border-red-200 bg-red-50 px-3 text-red-700" title="Delete"><Trash2 size={18} /></button>
              </div>
            </article>
          ))}
        </div>
        {!loading && !documents.length && (
          <div className="glass mt-8 rounded-xl p-10 text-center">
            <h2 className="text-2xl font-black">No books yet</h2>
            <p className="mt-2 text-ink/60">Upload a text to create your first private wisdom companion.</p>
            <Link href="/upload" className="mt-5 inline-flex rounded-lg bg-ink px-5 py-3 font-bold text-white">Upload a book</Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-white/65 p-3"><p className="text-xs font-bold uppercase text-ink/42">{label}</p><p className="mt-1 font-bold">{value}</p></div>;
}
