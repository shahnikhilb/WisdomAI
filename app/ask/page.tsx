"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Copy, MessageCircle, Send } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/button";
import { answerLanguages, answerStyles } from "@/lib/constants";
import type { ChatMessage, SourceReference, WisdomDocument } from "@/lib/types";
import posthog from "posthog-js";

type AnswerState = {
  answer: string;
  sources: SourceReference[];
  confidence: "high" | "medium" | "low";
  foundInBook: boolean;
} | null;

export default function AskPage() {
  return (
    <Suspense fallback={<AppShell><div className="px-6 py-10 text-lg font-bold">Loading WisdomAI...</div></AppShell>}>
      <AskPageInner />
    </Suspense>
  );
}

function AskPageInner() {
  const params = useSearchParams();
  const [documents, setDocuments] = useState<WisdomDocument[]>([]);
  const [documentId, setDocumentId] = useState(params.get("documentId") ?? "");
  const [question, setQuestion] = useState("");
  const [answerLanguage, setAnswerLanguage] = useState("English");
  const [customLanguage, setCustomLanguage] = useState("");
  const [answerStyle, setAnswerStyle] = useState("Detailed explanation");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AnswerState>(null);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const selectedDocument = useMemo(() => documents.find((document) => document.id === documentId), [documents, documentId]);

  function chooseDocument(nextDocumentId: string) {
    setDocumentId(nextDocumentId);
    setResult(null);
  }

  useEffect(() => {
    fetch("/api/wisdom/documents").then((response) => response.json()).then((data) => {
      const ready = (data.documents ?? []).filter((document: WisdomDocument) => document.status === "ready");
      setDocuments(ready);
      if (!documentId && ready[0]) setDocumentId(ready[0].id);
    });
  }, [documentId]);

  useEffect(() => {
    fetch(`/api/chat/history${documentId ? `?documentId=${documentId}` : ""}`).then((response) => response.json()).then((data) => setHistory(data.messages ?? []));
  }, [documentId, result]);

  async function ask() {
    if (!documentId || !question.trim()) return;
    setBusy(true);
    setResult(null);
    posthog.capture("question_submitted", {
      document_id: documentId,
      answer_language: answerLanguage === "Custom" ? customLanguage || "English" : answerLanguage,
      answer_style: answerStyle,
    });
    const response = await fetch("/api/chat/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId,
        question,
        answerLanguage: answerLanguage === "Custom" ? customLanguage || "English" : answerLanguage,
        answerStyle
      })
    });
    const data = await response.json();
    setBusy(false);
    setResult(response.ok ? data : { answer: data.error || "Something went wrong.", sources: [], confidence: "low", foundInBook: false });
  }

  return (
    <AppShell>
      <div className="grid min-h-screen gap-0 lg:grid-cols-[1fr_360px]">
        <section className="px-6 py-8 lg:px-10 lg:py-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-saffron">Ask Wisdom</p>
          <h1 className="mt-2 text-4xl font-black">Question the selected book only</h1>
          <p className="mt-3 max-w-3xl rounded-lg bg-white/65 p-4 text-sm font-bold text-ink/68">Answers are generated only from the selected book. If the selected text does not support an answer, WisdomAI will say it could not find a reliable answer.</p>

          {result && <AnswerPanel result={result} displayLanguage={answerLanguage === "Custom" ? customLanguage : answerLanguage} documentTitle={selectedDocument?.title ?? "selected book"} />}

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold">Selected book
              <select value={documentId} onChange={(event) => chooseDocument(event.target.value)} className="rounded-lg border border-ink/10 bg-white/80 px-4 py-3 outline-none focus:ring-2 focus:ring-saffron">
                <option value="">Choose a ready book</option>
                {documents.map((document) => <option key={document.id} value={document.id}>{document.title}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold">Answer language
              <select value={answerLanguage} onChange={(event) => setAnswerLanguage(event.target.value)} className="rounded-lg border border-ink/10 bg-white/80 px-4 py-3 outline-none focus:ring-2 focus:ring-saffron">
                {answerLanguages.map((language) => <option key={language}>{language}</option>)}
              </select>
            </label>
            {answerLanguage === "Custom" && (
              <label className="grid gap-2 text-sm font-bold lg:col-span-2">Custom answer language
                <input value={customLanguage} onChange={(event) => setCustomLanguage(event.target.value)} className="rounded-lg border border-ink/10 bg-white/80 px-4 py-3 outline-none focus:ring-2 focus:ring-saffron" placeholder="Pali, Kannada, Arabic..." />
              </label>
            )}
            <label className="grid gap-2 text-sm font-bold lg:col-span-2">Answer style
              <select value={answerStyle} onChange={(event) => setAnswerStyle(event.target.value)} className="rounded-lg border border-ink/10 bg-white/80 px-4 py-3 outline-none focus:ring-2 focus:ring-saffron">
                {answerStyles.map((style) => <option key={style}>{style}</option>)}
              </select>
            </label>
          </div>

          <div className="glass mt-6 rounded-xl p-5">
            <textarea value={question} onChange={(event) => setQuestion(event.target.value)} className="min-h-36 w-full resize-y rounded-lg border border-ink/10 bg-white/80 px-4 py-3 text-base font-medium outline-none focus:ring-2 focus:ring-saffron" placeholder="Ask in English, Hindi, Gujarati, Sanskrit, Sinhala, or any language..." />
            <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-sm font-semibold text-ink/55">{selectedDocument ? `Grounding answers in ${selectedDocument.title}` : "Choose a ready book to begin."}</p>
              <Button onClick={ask} disabled={busy || !documentId || !question.trim()}>{busy ? "Searching selected book..." : "Ask"} <Send size={18} /></Button>
            </div>
          </div>
        </section>

        <aside className="border-t border-ink/10 bg-white/55 px-6 py-8 lg:border-l lg:border-t-0">
          <div className="flex items-center gap-2">
            <MessageCircle size={20} />
            <h2 className="text-xl font-black">Chat history</h2>
          </div>
          <div className="mt-5 grid gap-3">
            {history.slice(0, 12).map((message) => (
              <button key={message.id} onClick={() => setQuestion(message.question)} className="rounded-lg bg-white/80 p-4 text-left shadow-sm">
                <p className="line-clamp-2 text-sm font-bold">{message.question}</p>
                <p className="mt-2 text-xs font-black uppercase text-ink/42">{message.answerLanguage} - {message.confidence}</p>
              </button>
            ))}
            {!history.length && <p className="rounded-lg border border-dashed border-ink/15 p-5 text-sm font-semibold text-ink/55">Ask a question and your grounded answers will appear here.</p>}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function AnswerPanel({ result, displayLanguage, documentTitle }: { result: NonNullable<AnswerState>; displayLanguage: string; documentTitle: string }) {
  return (
    <section className="glass mt-6 rounded-xl border-2 border-saffron/25 p-6 shadow-glow">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-sage/12 px-3 py-1 text-xs font-black uppercase text-sage">RAG answer from {documentTitle}</span>
        <span className="rounded-full bg-sage/12 px-3 py-1 text-xs font-black uppercase text-sage">Confidence: {result.confidence}</span>
        <span className="rounded-full bg-saffron/15 px-3 py-1 text-xs font-black uppercase text-ink">{displayLanguage}</span>
        {!result.foundInBook && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-black uppercase text-red-700">Not found in selected book</span>}
        <button onClick={() => { navigator.clipboard.writeText(result.answer); posthog.capture("answer_copied", { confidence: result.confidence, found_in_book: result.foundInBook }); }} className="ml-auto inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-white/75 px-3 py-2 text-sm font-bold"><Copy size={16} /> Copy</button>
      </div>
      <div className="whitespace-pre-wrap text-lg leading-8 text-ink/82">{result.answer}</div>
      <h2 className="mt-6 text-lg font-black">Source references</h2>
      <div className="mt-3 grid gap-3">
        {result.sources.map((source, index) => (
          <div key={source.chunkId} className="rounded-lg bg-white/70 p-4">
            <p className="text-xs font-black uppercase text-ink/45">Reference {index + 1}{source.pageNumber ? ` - Page ${source.pageNumber}` : ""} - Score {source.score}</p>
            <p className="mt-2 text-sm leading-6 text-ink/68">{source.textPreview}</p>
          </div>
        ))}
        {!result.sources.length && <p className="rounded-lg bg-white/70 p-4 text-sm font-semibold text-ink/55">No reliable source passages were retrieved.</p>}
      </div>
    </section>
  );
}
