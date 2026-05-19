import type { SourceReference } from "@/lib/types";
import { preview } from "@/lib/utils";
import { generateAnswer } from "@/lib/server/gemini";
import { retrieveRelevantChunks } from "@/lib/server/retrieval";

const refusal = "I could not find a reliable answer in the selected book.";

export async function answerFromDocument(input: {
  documentId: string;
  question: string;
  answerLanguage: string;
  answerStyle: string;
}) {
  const matches = await retrieveRelevantChunks(input.documentId, input.question, 7);
  const topScore = matches[0]?.score ?? 0;
  const threshold = isBroadBookQuestion(input.question) ? 0.02 : process.env.GEMINI_API_KEY ? 0.12 : 0.05;

  const sources: SourceReference[] = matches.map(({ chunk, score }) => ({
    chunkId: chunk.id,
    pageNumber: chunk.pageNumber,
    textPreview: preview(chunk.chunkText),
    score: Number(score.toFixed(3))
  }));

  if (!matches.length || topScore < threshold) {
    return {
      answer: refusal,
      sources,
      confidence: "low" as const,
      foundInBook: false
    };
  }

  const context = matches
    .map(({ chunk }, index) => `Passage ${index + 1} [Chunk ${chunk.chunkIndex + 1}${chunk.pageNumber ? `, Page ${chunk.pageNumber}` : ""}]\n${chunk.chunkText}`)
    .join("\n\n");

  const answer = await generateAnswer({ ...input, context });
  const foundInBook = !answer.toLowerCase().includes("could not find a reliable answer");

  return {
    answer,
    sources,
    confidence: topScore > 0.32 ? ("high" as const) : topScore > 0.08 ? ("medium" as const) : ("low" as const),
    foundInBook
  };
}

function isBroadBookQuestion(question: string) {
  return /\b(what|tell|summari[sz]e|overview|main|teach|says|about|explain)\b/i.test(question);
}
