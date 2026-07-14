import { NextResponse } from "next/server";
import { z } from "zod";
import { answerFromDocument } from "@/lib/server/rag";
import { getCurrentUser } from "@/lib/server/session";
import { addMessage, getDocument } from "@/lib/server/storage";
import { getPostHogClient } from "@/lib/posthog-server";

const schema = z.object({
  documentId: z.string().min(1),
  question: z.string().min(2),
  answerLanguage: z.string().min(2),
  answerStyle: z.string().default("Detailed explanation")
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const input = schema.parse(await request.json());
  const document = await getDocument(user.id, input.documentId);
  if (!document) return NextResponse.json({ error: "Document not found." }, { status: 404 });
  if (document.status === "quarantined") {
    return NextResponse.json({ error: "This document is quarantined by the WisdomAI Trust Layer and cannot be used for Q&A." }, { status: 409 });
  }
  if (document.status !== "ready") return NextResponse.json({ error: "This document is not ready for Q&A yet." }, { status: 409 });

  const result = await answerFromDocument(input);
  await addMessage({
    userId: user.id,
    documentId: input.documentId,
    role: "assistant",
    question: input.question,
    answer: result.answer,
    answerLanguage: input.answerLanguage,
    sources: result.sources,
    confidence: result.confidence,
    foundInBook: result.foundInBook
  });

  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: user.id,
    event: "question_answered",
    properties: {
      document_id: input.documentId,
      answer_language: input.answerLanguage,
      answer_style: input.answerStyle,
      confidence: result.confidence,
      found_in_book: result.foundInBook,
      source_count: result.sources.length,
    },
  });
  await posthog.flush();

  return NextResponse.json(result);
}
