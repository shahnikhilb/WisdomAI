"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/button";
import { FileText, UploadCloud } from "lucide-react";
import posthog from "posthog-js";

const allowed = [".pdf", ".txt", ".md", ".docx"];

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("Unknown");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setStatus("Uploaded. Extracting text and creating knowledge index...");
    posthog.capture("document_upload_submitted", {
      file_type: file.type || "unknown",
      file_size_kb: Math.round(file.size / 1024),
      source_language: sourceLanguage,
    });
    const form = new FormData();
    form.set("file", file);
    form.set("title", title || file.name.replace(/\.[^.]+$/, ""));
    form.set("description", description);
    form.set("sourceLanguage", sourceLanguage);
    const response = await fetch("/api/documents/upload", { method: "POST", body: form });
    const data = await response.json();
    setBusy(false);
    setStatus(
      response.ok
        ? data.document?.status === "quarantined"
          ? data.document.statusMessage || "Quarantined by WisdomAI Trust Layer."
          : `Ready to ask questions in any selected answer language. Indexed ${data.document?.chunkCount ?? 0} chunks.`
        : data.error || "Upload failed."
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-6 py-8 lg:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">Upload</p>
        <h1 className="mt-2 text-4xl font-black">Create a private knowledge index</h1>
        <p className="mt-3 max-w-2xl text-ink/65">Upload PDF, TXT, Markdown, or DOCX. Scanned OCR is designed for a future adapter; text-based PDFs work now.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.85fr]">
          <section
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              setFile(event.dataTransfer.files?.[0] ?? null);
            }}
            className="glass grid min-h-80 place-items-center rounded-xl p-8 text-center"
          >
            <div>
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-lg bg-saffron/18 text-ink"><UploadCloud size={30} /></div>
              <h2 className="mt-5 text-2xl font-black">Drag and drop your wisdom text</h2>
              <p className="mt-2 text-ink/60">Supported: {allowed.join(", ")} · Max 20 MB</p>
              <label className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white shadow-glow">
                Choose file
                <input
                  className="hidden"
                  type="file"
                  accept={allowed.join(",")}
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
              </label>
              {file && <p className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/75 px-4 py-2 font-bold"><FileText size={18} /> {file.name}</p>}
            </div>
          </section>

          <section className="glass rounded-xl p-6">
            <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-bold">Document title
                <input value={title} onChange={(event) => setTitle(event.target.value)} className="rounded-lg border border-ink/10 bg-white/80 px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-saffron" placeholder="The Dhammapada, Gita notes, Stoic letters..." />
              </label>
              <label className="grid gap-2 text-sm font-bold">Description
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-24 rounded-lg border border-ink/10 bg-white/80 px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-saffron" placeholder="Optional context for your library" />
              </label>
              <label className="grid gap-2 text-sm font-bold">Source language
                <input value={sourceLanguage} onChange={(event) => setSourceLanguage(event.target.value)} className="rounded-lg border border-ink/10 bg-white/80 px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-saffron" placeholder="English, Sanskrit, Gujarati..." />
              </label>
              <Button disabled={!file || busy} onClick={upload}>{busy ? "Processing..." : "Submit and index"}</Button>
              {status && <p className="rounded-lg bg-white/70 p-4 text-sm font-semibold text-ink/70">{status}</p>}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
